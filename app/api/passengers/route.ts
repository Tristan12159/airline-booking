import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Passenger from "@/models/Passenger";

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    // Check if email already exists
    const existingPassenger = await Passenger.findOne({
      email: body.email,
    });

    if (existingPassenger) {
      return NextResponse.json(
        {
          success: false,
          message: "This email has already been used.",
        },
        { status: 400 }
      );
    }

    const passenger = await Passenger.create({
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email,
      phone: body.phone,
      passportNumber: body.passportNumber,
    });

    return NextResponse.json(
      {
        success: true,
        passenger,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create passenger",
      },
      { status: 500 }
    );
  }
}