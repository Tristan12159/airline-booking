import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Schedule from "@/models/Schedule";

/*
  FLEET & CAPACITIES (from assignment brief):
  - SyberJet SJ30i     → 6 passengers  (Sydney prestige service)
  - Cirrus SF50 (×2)   → 4 passengers  (Rotorua shuttle + Great Barrier Island)
  - HondaJet Elite (×2)→ 5 passengers  (Chatham Islands + Lake Tekapo)

  TIMEZONES:
  - NZ mainland (NZNE, NZRO, NZGB, NZTL) → UTC+12
  - Chatham Islands (NZCI)                → UTC+12:45
  - Sydney (YSSY)                         → UTC+10

  All departure/arrival times stored as UTC in the DB.
  Local times shown on UI via toLocaleString with correct tz.

  ROUTES (weekly pattern, rolled out for 4 weeks from 2026-06-01):

  1. NZNE→YSSY  Friday    08:00 NZST (20:00 Thu UTC) → arrive 12:00 AEST (02:00 Fri UTC)  ~3h flight
     YSSY→NZNE  Sunday    14:00 AEST (04:00 Sun UTC) → arrive 21:00 NZST (09:00 Sun UTC)  ~5h (westbound longer)

  2. NZNE→NZRO  Mon–Fri   06:00 NZST (18:00 prev UTC) → 07:00 NZST (19:00 UTC)  ~1h
     NZRO→NZNE  Mon–Fri   07:30 NZST (19:30 UTC)     → 08:30 NZST (20:30 UTC)  ~1h
     NZNE→NZRO  Mon–Fri   16:00 NZST (04:00 UTC)     → 17:00 NZST (05:00 UTC)  ~1h
     NZRO→NZNE  Mon–Fri   17:30 NZST (05:30 UTC)     → 18:30 NZST (06:30 UTC)  ~1h

  3. NZNE→NZGB  Mon/Wed/Fri  08:00 NZST (20:00 prev UTC) → 08:45 NZST (20:45 UTC)  ~45min
     NZGB→NZNE  Tue/Thu/Sat  08:00 NZST (20:00 prev UTC) → 08:45 NZST (20:45 UTC)  ~45min

  4. NZNE→NZCI  Tue/Fri   07:00 NZST (19:00 prev UTC) → 10:00 NZCI (21:15 UTC) ~2h15m
     NZCI→NZNE  Wed/Sat   09:00 NZCI (20:15 UTC)      → 11:30 NZST (23:30 UTC) ~2h15m

  5. NZNE→NZTL  Monday    07:00 NZST (19:00 prev UTC) → 08:30 NZST (20:30 UTC) ~1.5h
     NZTL→NZNE  Tuesday   08:00 NZST (20:00 prev UTC) → 09:30 NZST (21:30 UTC) ~1.5h
*/

function utc(dateStr: string, hour: number, min = 0) {
  // dateStr = "YYYY-MM-DD", hour/min in UTC
  const d = new Date(`${dateStr}T${String(hour).padStart(2, "0")}:${String(min).padStart(2, "0")}:00Z`);
  return d;
}

// Add days to a UTC date string
function addDays(dateStr: string, days: number) {
  const d = new Date(dateStr + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export async function GET() {
  await connectDB();
  await Schedule.deleteMany({});

  const flights: any[] = [];

  // Seed 4 weeks starting from 2026-06-01
  // Find the first Monday on or after 2026-06-01
  // 2026-06-01 is a Monday ✓
  const START = "2026-06-01";
  const WEEKS = 4;

  for (let w = 0; w < WEEKS; w++) {
    const monday = addDays(START, w * 7);
    const tuesday = addDays(monday, 1);
    const wednesday = addDays(monday, 2);
    const thursday = addDays(monday, 3);
    const friday = addDays(monday, 4);
    const saturday = addDays(monday, 5);
    const sunday = addDays(monday, 6);

    // ── 1. SYDNEY PRESTIGE ── SyberJet SJ30i, 6 seats
    // NZNE→YSSY Friday 08:00 NZST = Thursday UTC+12 so stored as Friday 20:00 prev UTC
    // i.e. departure UTC = Thursday 20:00  → arrival Friday 02:00 UTC (AEST 12:00)
    flights.push({
      flightNumber: "DF101",
      origin: "NZNE", destination: "YSSY",
      departureTime: utc(addDays(friday, -1), 20),   // Thu UTC = Fri 08:00 NZST
      arrivalTime:   utc(friday, 2),                  // Fri 12:00 AEST
      price: 850, capacity: 6, aircraft: "SyberJet SJ30i",
    });
    // YSSY→NZNE Sunday 14:00 AEST = 04:00 UTC, arrive 21:00 NZST = 09:00 UTC
    flights.push({
      flightNumber: "DF102",
      origin: "YSSY", destination: "NZNE",
      departureTime: utc(sunday, 4),
      arrivalTime:   utc(sunday, 9),
      price: 850, capacity: 6, aircraft: "SyberJet SJ30i",
    });

    // ── 2. ROTORUA SHUTTLE ── Cirrus SF50, 4 seats, Mon–Fri
    const weekdays = [monday, tuesday, wednesday, thursday, friday];
    for (const day of weekdays) {
      // Morning outbound: 06:00 NZST = prev day 18:00 UTC
      flights.push({
        flightNumber: "DF201",
        origin: "NZNE", destination: "NZRO",
        departureTime: utc(addDays(day, -1), 18),
        arrivalTime:   utc(addDays(day, -1), 19),
        price: 140, capacity: 4, aircraft: "Cirrus SF50",
      });
      // Morning return: 07:30 NZST = prev day 19:30 UTC
      flights.push({
        flightNumber: "DF202",
        origin: "NZRO", destination: "NZNE",
        departureTime: utc(addDays(day, -1), 19, 30),
        arrivalTime:   utc(addDays(day, -1), 20, 30),
        price: 140, capacity: 4, aircraft: "Cirrus SF50",
      });
      // Afternoon outbound: 16:00 NZST = 04:00 UTC same day
      flights.push({
        flightNumber: "DF203",
        origin: "NZNE", destination: "NZRO",
        departureTime: utc(day, 4),
        arrivalTime:   utc(day, 5),
        price: 140, capacity: 4, aircraft: "Cirrus SF50",
      });
      // Afternoon return: 17:30 NZST = 05:30 UTC same day
      flights.push({
        flightNumber: "DF204",
        origin: "NZRO", destination: "NZNE",
        departureTime: utc(day, 5, 30),
        arrivalTime:   utc(day, 6, 30),
        price: 140, capacity: 4, aircraft: "Cirrus SF50",
      });
    }

    // ── 3. GREAT BARRIER ISLAND ── Cirrus SF50, 4 seats
    // Outbound Mon/Wed/Fri  08:00 NZST = prev day 20:00 UTC
    // Return   Tue/Thu/Sat  08:00 NZST = prev day 20:00 UTC
    const gbOutbound = [monday, wednesday, friday];
    const gbReturn   = [tuesday, thursday, saturday];

    for (const day of gbOutbound) {
      flights.push({
        flightNumber: "DF301",
        origin: "NZNE", destination: "NZGB",
        departureTime: utc(addDays(day, -1), 20),
        arrivalTime:   utc(addDays(day, -1), 20, 45),
        price: 180, capacity: 4, aircraft: "Cirrus SF50",
      });
    }
    for (const day of gbReturn) {
      flights.push({
        flightNumber: "DF302",
        origin: "NZGB", destination: "NZNE",
        departureTime: utc(addDays(day, -1), 20),
        arrivalTime:   utc(addDays(day, -1), 20, 45),
        price: 180, capacity: 4, aircraft: "Cirrus SF50",
      });
    }

    // ── 4. CHATHAM ISLANDS ── HondaJet Elite, 5 seats
    // NZNE→NZCI Tue/Fri  07:00 NZST = prev 19:00 UTC → 10:00 NZCI = 21:15 UTC
    // NZCI→NZNE Wed/Sat  09:00 NZCI = 20:15 UTC      → 11:30 NZST = 23:30 UTC
    for (const day of [tuesday, friday]) {
      flights.push({
        flightNumber: "DF401",
        origin: "NZNE", destination: "NZCI",
        departureTime: utc(addDays(day, -1), 19),
        arrivalTime:   utc(addDays(day, -1), 21, 15),
        price: 320, capacity: 5, aircraft: "HondaJet Elite",
      });
    }
    for (const day of [wednesday, saturday]) {
      flights.push({
        flightNumber: "DF402",
        origin: "NZCI", destination: "NZNE",
        departureTime: utc(addDays(day, -1), 20, 15),
        arrivalTime:   utc(addDays(day, -1), 23, 30),
        price: 320, capacity: 5, aircraft: "HondaJet Elite",
      });
    }

    // ── 5. LAKE TEKAPO ── HondaJet Elite, 5 seats
    // NZNE→NZTL Monday 07:00 NZST = Sunday 19:00 UTC → 08:30 NZST = Sunday 20:30 UTC
    flights.push({
      flightNumber: "DF501",
      origin: "NZNE", destination: "NZTL",
      departureTime: utc(addDays(monday, -1), 19),
      arrivalTime:   utc(addDays(monday, -1), 20, 30),
      price: 260, capacity: 5, aircraft: "HondaJet Elite",
    });
    // NZTL→NZNE Tuesday 08:00 NZST = Monday 20:00 UTC → 09:30 NZST = Monday 21:30 UTC
    flights.push({
      flightNumber: "DF502",
      origin: "NZTL", destination: "NZNE",
      departureTime: utc(monday, 20),
      arrivalTime:   utc(monday, 21, 30),
      price: 260, capacity: 5, aircraft: "HondaJet Elite",
    });
  }

  await Schedule.insertMany(flights);

  return NextResponse.json({
    success: true,
    message: `Seeded ${flights.length} flights across ${WEEKS} weeks`,
    count: flights.length,
  });
}