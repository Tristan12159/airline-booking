"use client";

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
    weekday: "short", day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [searched, setSearched] = useState(false);
  const [cancelling, setCancelling] = useState<string | null>(null);

  const fetchBookings = () => {
    if (!email.trim()) return;
    setLoading(true);
    setSearched(true);
    fetch(`/api/bookings?email=${encodeURIComponent(email)}`)
      .then((r) => r.json())
      .then((data) => {
        setBookings(data.bookings || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const cancelBooking = async (bookingId: string) => {
    if (!confirm("Are you sure you want to cancel this booking? This cannot be undone.")) return;
    setCancelling(bookingId);
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setBookings((prev) =>
          prev.map((b) =>
            b._id === bookingId ? { ...b, status: "cancelled" } : b
          )
        );
      } else {
        alert("Failed to cancel booking. Please try again.");
      }
    } catch {
      alert("Something went wrong.");
    } finally {
      setCancelling(null);
    }
  };

  return (
    <>
      {/* Nav */}
      <nav className="nav">
        <a href="/" className="nav-brand">DairyFlat<span> Air</span></a>
        <ul className="nav-links">
          <li><a href="/search">Search Flights</a></li>
          <li><a href="/my-bookings">My Bookings</a></li>
        </ul>
      </nav>

      <main className="page-wrap">
        <div className="section">
          <div className="section-title">My Bookings</div>
          <p className="section-sub">Enter your email address to retrieve your bookings.</p>

          {/* Lookup panel */}
          <div className="lookup-panel">
            <div className="field-group">
              <label className="field-label">Email Address</label>
              <input
                className="field-input"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && fetchBookings()}
              />
            </div>
            <button className="btn btn-primary" onClick={fetchBookings} disabled={loading || !email.trim()}>
              {loading
                ? <><span className="spinner" style={{ borderTopColor: "#0a0e17" }} /> Searching…</>
                : "Find Bookings"}
            </button>
          </div>

          {/* Results */}
          {loading ? (
            <div style={{ textAlign: "center", padding: "60px", color: "var(--muted)" }}>
              <div className="spinner" style={{ width: 32, height: 32, borderWidth: 3, borderTopColor: "var(--gold)", margin: "0 auto 16px" }} />
              <p>Loading your bookings…</p>
            </div>
          ) : searched && bookings.length === 0 ? (
            <div className="empty-state">
              <div className="icon">🗂️</div>
              <h3>No bookings found</h3>
              <p>No bookings were found for <strong style={{ color: "var(--text)" }}>{email}</strong>.</p>
              <br />
              <Link href="/search">
                <button className="btn btn-primary">Search Flights</button>
              </Link>
            </div>
          ) : bookings.length > 0 ? (
            <div className="bookings-grid">
              {bookings.map((booking: any, i: number) => {
                const flight = booking.scheduleId;
                const passenger = booking.passengerId;
                const origCode = flight?.origin ?? "";
                const destCode = flight?.destination ?? "";
                const origTz = AIRPORTS[origCode]?.tz ?? "Pacific/Auckland";
                const destTz = AIRPORTS[destCode]?.tz ?? "Pacific/Auckland";
                const isCancelled = booking.status === "cancelled";

                return (
                  <div
                    className="booking-item"
                    key={booking._id}
                    style={{
                      animationDelay: `${i * 70}ms`,
                      opacity: isCancelled ? 0.6 : 1,
                    }}
                  >
                    {/* Reference */}
                    <div className="booking-ref">
                      <div className="ref-label">Booking Ref</div>
                      <div className="ref-code">{booking.bookingReference}</div>
                      <span className={`status-badge ${isCancelled ? "status-cancelled" : "status-confirmed"}`}>
                        {isCancelled ? "✕ Cancelled" : "✓ Confirmed"}
                      </span>
                    </div>

                    {/* Details */}
                    <div className="booking-details">
                      <div className="booking-route-large">
                        {origCode || "—"} → {destCode || "—"}
                      </div>

                      <div className="booking-meta-row">
                        {flight && (
                          <>
                            <div className="booking-meta-item">
                              <strong>Flight</strong> {flight.flightNumber}
                            </div>
                            <div className="booking-meta-item">
                              <strong>Departs</strong>{" "}
                              {fmtDateTime(flight.departureTime, origTz)}
                            </div>
                            <div className="booking-meta-item">
                              <strong>Arrives</strong>{" "}
                              {fmtDateTime(flight.arrivalTime, destTz)}
                            </div>
                            <div className="booking-meta-item">
                              <strong>Aircraft</strong>{" "}
                              {flight.aircraft ?? flight.aircraftType ?? "—"}
                            </div>
                          </>
                        )}
                      </div>

                      {passenger && (
                        <div className="booking-meta-row" style={{ marginTop: 4 }}>
                          <div className="booking-meta-item">
                            <strong>Passenger</strong>{" "}
                            {passenger.firstName} {passenger.lastName}
                          </div>
                          <div className="booking-meta-item">
                            <strong>Passport</strong> {passenger.passportNumber}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="booking-actions">
                      {flight && (
                        <div className="price-tag">${flight.price}</div>
                      )}
                      {!isCancelled && (
                        <button
                          className="btn btn-danger"
                          onClick={() => cancelBooking(booking._id)}
                          disabled={cancelling === booking._id}
                        >
                          {cancelling === booking._id
                            ? <><span className="spinner" style={{ borderTopColor: "var(--danger)" }} /> Cancelling…</>
                            : "Cancel Booking"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>
      </main>
    </>
  );
}