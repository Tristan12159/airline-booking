"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

const AIRPORTS: Record<string, { name: string; tz: string }> = {
  NZNE: { name: "Dairy Flat", tz: "Pacific/Auckland" },
  YSSY: { name: "Sydney", tz: "Australia/Sydney" },
  NZRO: { name: "Rotorua", tz: "Pacific/Auckland" },
  NZGB: { name: "Great Barrier Island", tz: "Pacific/Auckland" },
  NZCI: { name: "Chatham Islands", tz: "Pacific/Chatham" },
  NZTL: { name: "Lake Tekapo", tz: "Pacific/Auckland" },
};

function fmtDateTime(iso: string, tz: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-NZ", {
    timeZone: tz,
    weekday: "short", day: "numeric", month: "long", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

function fmtDuration(dep: string, arr: string) {
  if (!dep || !arr) return "—";
  const mins = Math.round((new Date(arr).getTime() - new Date(dep).getTime()) / 60000);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export default function BookingPage() {
  const params = useParams();
  const flightId = params.id as string;

  const [loading, setLoading] = useState(false);
  const [flightInfo, setFlightInfo] = useState<any>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [bookingRef, setBookingRef] = useState("");
  const [bookingDetails, setBookingDetails] = useState<any>(null);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    passportNumber: "",
  });

  useEffect(() => {
    if (flightId) {
      fetch(`/api/schedules/${flightId}`)
        .then((r) => r.json())
        .then((data) => setFlightInfo(data.schedule ?? data.flight ?? null))
        .catch(() => {});
    }
  }, [flightId]);

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const submitBooking = async () => {
    if (!form.firstName || !form.lastName || !form.email || !form.phone || !form.passportNumber) {
      alert("Please complete all fields before submitting.");
      return;
    }

    setLoading(true);
    try {
      const passengerRes = await fetch("/api/passengers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const passengerData = await passengerRes.json();
      if (!passengerData.success) throw new Error("Failed to create passenger");

      const bookingRes = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          passengerId: passengerData.passenger._id,
          scheduleId: flightId,
        }),
      });
      const bookingData = await bookingRes.json();
      if (!bookingData.success) throw new Error("Failed to create booking");

      setBookingRef(bookingData.booking.bookingReference);
      setBookingDetails(bookingData.booking);
      setConfirmed(true);
    } catch (err: any) {
      alert(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const origCode = flightInfo?.origin ?? "";
  const destCode = flightInfo?.destination ?? "";
  const origTz = AIRPORTS[origCode]?.tz ?? "Pacific/Auckland";
  const destTz = AIRPORTS[destCode]?.tz ?? "Pacific/Auckland";

  // ── Confirmation / Invoice page ──
  if (confirmed) {
    return (
      <>
        <nav className="nav">
          <a href="/" className="nav-brand">DairyFlat<span> Air</span></a>
          <ul className="nav-links">
            <li><a href="/search">Search Flights</a></li>
            <li><a href="/my-bookings">My Bookings</a></li>
          </ul>
        </nav>

        <main className="page-wrap">
          <div className="booking-wrap" style={{ maxWidth: 640 }}>
            <div className="invoice-card">
              <div className="invoice-hero">
                <div className="invoice-check">✅</div>
                <h2>Booking Confirmed!</h2>
                <p style={{ color: "var(--text-dim)", fontSize: 14 }}>Your booking reference number is</p>
                <div className="ref-badge">{bookingRef}</div>
              </div>

              <div className="invoice-table">
                <div className="invoice-row">
                  <span className="label">Passenger</span>
                  <span className="value">{form.firstName} {form.lastName}</span>
                </div>
                <div className="invoice-row">
                  <span className="label">Email</span>
                  <span className="value">{form.email}</span>
                </div>
                <div className="invoice-row">
                  <span className="label">Passport</span>
                  <span className="value">{form.passportNumber}</span>
                </div>

                <div className="divider" />

                {flightInfo && (
                  <>
                    <div className="invoice-row">
                      <span className="label">Flight</span>
                      <span className="value">{flightInfo.flightNumber}</span>
                    </div>
                    <div className="invoice-row">
                      <span className="label">Route</span>
                      <span className="value">{origCode} → {destCode}</span>
                    </div>
                    <div className="invoice-row">
                      <span className="label">Departure</span>
                      <span className="value">{fmtDateTime(flightInfo.departureTime, origTz)}</span>
                    </div>
                    <div className="invoice-row">
                      <span className="label">Arrival</span>
                      <span className="value">{fmtDateTime(flightInfo.arrivalTime, destTz)}</span>
                    </div>
                    <div className="invoice-row">
                      <span className="label">Duration</span>
                      <span className="value">{fmtDuration(flightInfo.departureTime, flightInfo.arrivalTime)}</span>
                    </div>
                    <div className="invoice-row">
                      <span className="label">Aircraft</span>
                      <span className="value">{flightInfo.aircraft ?? flightInfo.aircraftType ?? "—"}</span>
                    </div>

                    <div className="divider" />

                    <div className="invoice-row total">
                      <span className="label">Total Paid</span>
                      <span className="value">${flightInfo.price}</span>
                    </div>
                  </>
                )}
              </div>

              <div style={{ padding: "0 32px 32px", display: "flex", gap: 12 }}>
                <Link href="/my-bookings" style={{ flex: 1 }}>
                  <button className="btn btn-secondary btn-full">View All Bookings</button>
                </Link>
                <Link href="/search" style={{ flex: 1 }}>
                  <button className="btn btn-primary btn-full">Book Another Flight</button>
                </Link>
              </div>
            </div>
          </div>
        </main>
      </>
    );
  }

  // ── Booking form ──
  return (
    <>
      <nav className="nav">
        <a href="/" className="nav-brand">DairyFlat<span> Air</span></a>
        <ul className="nav-links">
          <li><a href="/search">Search Flights</a></li>
          <li><a href="/my-bookings">My Bookings</a></li>
        </ul>
      </nav>

      <main className="page-wrap">
        <div className="booking-wrap">
          <div className="booking-card">
            <div className="booking-header">
              <h2>Complete Your Booking</h2>
              <p style={{ color: "var(--text-dim)", fontSize: 14, marginTop: 4 }}>
                Enter your details exactly as they appear on your passport.
              </p>

              {flightInfo && (
                <div className="booking-flight-info">
                  <div>
                    <div className="booking-route">
                      {origCode} → {destCode}
                    </div>
                    <div style={{ fontSize: 13, color: "var(--text-dim)", marginTop: 4 }}>
                      {flightInfo.flightNumber} &nbsp;·&nbsp; {fmtDateTime(flightInfo.departureTime, origTz)}
                    </div>
                  </div>
                  <div style={{ marginLeft: "auto", textAlign: "right" }}>
                    <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 600, color: "var(--gold)" }}>
                      ${flightInfo.price}
                    </div>
                    <div style={{ fontSize: 11, color: "var(--muted)", letterSpacing: "0.06em" }}>PER PERSON</div>
                  </div>
                </div>
              )}
            </div>

            <div className="booking-body">
              <div className="form-row">
                <div className="field-group">
                  <label className="field-label">First Name</label>
                  <input className="field-input" type="text" placeholder="e.g. Jane" value={form.firstName} onChange={set("firstName")} />
                </div>
                <div className="field-group">
                  <label className="field-label">Last Name</label>
                  <input className="field-input" type="text" placeholder="e.g. Smith" value={form.lastName} onChange={set("lastName")} />
                </div>
              </div>

              <div className="field-group">
                <label className="field-label">Email Address</label>
                <input className="field-input" type="email" placeholder="you@example.com" value={form.email} onChange={set("email")} />
              </div>

              <div className="form-row">
                <div className="field-group">
                  <label className="field-label">Phone Number</label>
                  <input className="field-input" type="tel" placeholder="+64 21 000 0000" value={form.phone} onChange={set("phone")} />
                </div>
                <div className="field-group">
                  <label className="field-label">Passport Number</label>
                  <input className="field-input" type="text" placeholder="AB123456" value={form.passportNumber} onChange={set("passportNumber")} />
                </div>
              </div>

              <div className="divider" />

              {flightInfo && (
                <div style={{
                  background: "rgba(201,168,76,0.06)",
                  border: "1px solid rgba(201,168,76,0.15)",
                  borderRadius: 10,
                  padding: "16px 20px",
                  fontSize: 13,
                  color: "var(--text-dim)",
                  lineHeight: 1.7
                }}>
                  <strong style={{ color: "var(--text)" }}>Flight Summary</strong><br />
                  Departure: {fmtDateTime(flightInfo.departureTime, origTz)} ({origCode})<br />
                  Arrival:&nbsp;&nbsp; {fmtDateTime(flightInfo.arrivalTime, destTz)} ({destCode})<br />
                  Duration: {fmtDuration(flightInfo.departureTime, flightInfo.arrivalTime)} &nbsp;·&nbsp;
                  Aircraft: {flightInfo.aircraft ?? flightInfo.aircraftType ?? "—"}
                </div>
              )}

              <button className="btn btn-primary btn-full" onClick={submitBooking} disabled={loading}>
                {loading
                  ? <><span className="spinner" style={{ borderTopColor: "#0a0e17" }} /> Processing…</>
                  : <>Confirm Booking — ${flightInfo?.price ?? "—"}</>}
              </button>

              <p style={{ fontSize: 12, color: "var(--muted)", textAlign: "center" }}>
                By confirming, you agree to our terms and conditions.
              </p>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}