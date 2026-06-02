import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Airport from "@/models/Airport";

export async function GET() {
  await connectDB();

  await Airport.deleteMany({});

  await Airport.insertMany([
    {
      code: "NZNE",
      name: "Dairy Flat Airport",
      city: "Auckland",
      country: "New Zealand",
    },
    {
      code: "YSSY",
      name: "Sydney Airport",
      city: "Sydney",
      country: "Australia",
    },
    {
      code: "NZRO",
      name: "Rotorua Airport",
      city: "Rotorua",
      country: "New Zealand",
    },
    {
      code: "NZGB",
      name: "Claris Airport",
      city: "Great Barrier Island",
      country: "New Zealand",
    },
    {
      code: "NZCI",
      name: "Tuuta Airport",
      city: "Chatham Islands",
      country: "New Zealand",
    },
    {
      code: "NZTL",
      name: "Lake Tekapo Airport",
      city: "Lake Tekapo",
      country: "New Zealand",
    },
  ]);

  return NextResponse.json({
    success: true,
    message: "Airports Seeded Successfully",
  });
}