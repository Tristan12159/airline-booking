import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Booking from "@/models/Booking";
import Passenger from "@/models/Passenger";
import Schedule from "@/models/Schedule";

// POST /api/bookings — create a booking (with capacity check)
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    const passenger = await Passenger.findById(body.passengerId);
    if (!passenger) {
      return NextResponse.json(
        { success: false, message: "Passenger not found" },
        { status: 404 }
      );
    }

    const schedule = await Schedule.findById(body.scheduleId);
    if (!schedule) {
      return NextResponse.json(
        { success: false, message: "Schedule not found" },
        { status: 404 }
      );
    }

    // Count confirmed bookings for this flight
    const confirmedCount = await Booking.countDocuments({
      scheduleId: body.scheduleId,
      status: "confirmed",
    });

    if (confirmedCount >= schedule.capacity) {
      return NextResponse.json(
        { success: false, message: "Sorry, this flight is fully booked." },
        { status: 400 }
      );
    }

    // Generate a short, readable booking reference
    const bookingReference =
      "DF" +
      Math.random().toString(36).substring(2, 6).toUpperCase() +
      Date.now().toString().slice(-4);

    const booking = await Booking.create({
      bookingReference,
      passengerId: body.passengerId,
      scheduleId: body.scheduleId,
      status: "confirmed",
    });

    const populated = await booking.populate(["passengerId", "scheduleId"]);

    return NextResponse.json({ success: true, booking: populated });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { success: false, message: "Booking failed" },
      { status: 500 }
    );
  }
}

// GET /api/bookings?email=xxx — fetch bookings for a passenger by email
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");

    let bookings;

    if (email) {
      // Find passenger by email first
      const passenger = await Passenger.findOne({
        email: { $regex: new RegExp(`^${email}$`, "i") },
      });

      if (!passenger) {
        return NextResponse.json({ success: true, bookings: [] });
      }

      bookings = await Booking.find({ passengerId: passenger._id })
        .populate("passengerId")
        .populate("scheduleId")
        .sort({ bookingDate: -1 });
    } else {
      bookings = await Booking.find()
        .populate("passengerId")
        .populate("scheduleId")
        .sort({ bookingDate: -1 });
    }

    return NextResponse.json({ success: true, bookings });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch bookings" },
      { status: 500 }
    );
  }
}