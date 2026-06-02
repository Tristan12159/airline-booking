import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Schedule from "@/models/Schedule";
import Booking from "@/models/Booking";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;

    const schedule = await Schedule.findById(id);

    if (!schedule) {
      return NextResponse.json(
        { success: false, message: "Schedule not found" },
        { status: 404 }
      );
    }

    const bookedCount = await Booking.countDocuments({
      scheduleId: id,
      status: "confirmed",
    });

    return NextResponse.json({
      success: true,
      schedule: {
        ...schedule.toObject(),
        bookedCount,
      },
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch schedule",
      },
      { status: 500 }
    );
  }
}