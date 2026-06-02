import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Schedule from "@/models/Schedule";
import Booking from "@/models/Booking";

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);

    const origin =
      searchParams.get("orig") ||
      searchParams.get("origin");

    const destination =
      searchParams.get("dest") ||
      searchParams.get("destination");

    const date1 = searchParams.get("date1");
    const date2 = searchParams.get("date2");

    const query: any = {};

    if (origin) {
      query.origin = origin;
    }

    if (destination) {
      query.destination = destination;
    }

    if (date1 || date2) {
      query.departureTime = {};

      if (date1) {
        query.departureTime.$gte = new Date(date1);
      }

      if (date2) {
        const end = new Date(date2);
        end.setHours(23, 59, 59, 999);
        query.departureTime.$lte = end;
      }
    }

    const schedules = await Schedule.find(query)
      .sort({ departureTime: 1 });

    const schedulesWithSeats = await Promise.all(
      schedules.map(async (schedule) => {
        const bookedCount =
          await Booking.countDocuments({
            scheduleId: schedule._id,
            status: "confirmed",
          });

        return {
          ...schedule.toObject(),
          bookedCount,
        };
      })
    );

    return NextResponse.json({
      success: true,
      count: schedulesWithSeats.length,
      schedules: schedulesWithSeats,
      flights: schedulesWithSeats,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch schedules",
      },
      {
        status: 500,
      }
    );
  }
}