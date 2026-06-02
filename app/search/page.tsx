"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

// Helper: format ISO date string to readable local time
function formatDateTime(isoString: string, tz: string) {
  if (!isoString) return "—";
  return new Date(isoString).toLocaleString("en-NZ", {
    timeZone: tz,
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDuration(depISO: string, arrISO: string) {
  if (!depISO || !arrISO) return "";
  const mins = Math.round(
    (new Date(arrISO).getTime() - new Date(depISO).getTime()) / 60000
  );
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

const AIRPORTS: Record<string, { name: string; tz: string }> = {
  NZNE: { name: "Dairy Flat", tz: "Pacific/Auckland" },
  YSSY: { name: "Sydney", tz: "Australia/Sydney" },
  NZRO: { name: "Rotorua", tz: "Pacific/Auckland" },
  NZGB: { name: "Great Barrier Island", tz: "Pacific/Auckland" },
  NZCI: { name: "Chatham Islands", tz: "Pacific/Chatham" },
  NZTL: { name: "Lake Tekapo", tz: "Pacific/Auckland" },
};

export default function SearchPage() {
  const [flights, setFlights] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [origin, setOrigin] = useState("NZNE");
  const [dest, setDest] = useState("");
  const [date1, setDate1] = useState("");
  const [date2, setDate2] = useState("");
  const [searched, setSearched] = useState(false);

  const searchFlights = () => {
    setLoading(true);
    setSearched(true);
    const params = new URLSearchParams();
    if (origin) params.set("orig", origin);
    if (dest) params.set("dest", dest);
    if (date1) params.set("date1", date1);
    if (date2) params.set("date2", date2);

    fetch(`/api/schedules?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setFlights(data.schedules || data.flights || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  // Load all on mount
  useEffect(() => {
    setLoading(true);
    fetch("/api/schedules")
      .then((r) => r.json())
      .then((data) => {
        setFlights(data.schedules || data.flights || []);
        setLoading(false);
        setSearched(true);
      })
      .catch(() => setLoading(false));
  }, []);

  const getSeatsLabel = (flight: any) => {
    const total = flight.totalSeats ?? flight.capacity ?? 6;
    const booked = flight.bookedCount ?? (flight.bookings?.length ?? 0);
    const left = total - booked;
    if (left <= 0) return { label: "Full", cls: "seats-full" };
    if (left <= 2) return { label: `${left} seat${left > 1 ? "s" : ""} left`, cls: "seats-low" };
    return { label: `${left} seats available`, cls: "seats-ok" };
  };

  return (
    <>
      {/* Nav */}
      <nav className="nav">
        <a href="/" className="nav-brand">
          DairyFlat<span> Air</span>
        </a>
        <ul className="nav-links">
          <li><a href="/search">Search Flights</a></li>
          <li><a href="/my-bookings">My Bookings</a></li>
        </ul>
      </nav>

      <main className="page-wrap">
        {/* Hero / Search */}
        <div className="hero">
          <div className="hero-eyebrow">Dairy Flat Airport</div>
          <h1>Find Your <em>Perfect</em> Flight</h1>
          <p>Search our exclusive routes departing from NZNE across New Zealand and beyond.</p>

          <div className="search-panel">
            <div className="search-grid">
              <div className="field-group">
                <label className="field-label">From</label>
                <select
                  className="field-input"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                >
                  <option value="">Any origin</option>
                  {Object.entries(AIRPORTS).map(([code, { name }]) => (
                    <option key={code} value={code}>{code} — {name}</option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label className="field-label">To</label>
                <select
                  className="field-input"
                  value={dest}
                  onChange={(e) => setDest(e.target.value)}
                >
                  <option value="">Any destination</option>
                  {Object.entries(AIRPORTS).map(([code, { name }]) => (
                    <option key={code} value={code}>{code} — {name}</option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label className="field-label">Date Range</label>
                <div style={{ display: "flex", gap: 8 }}>
                  <input
                    type="date"
                    className="field-input"
                    value={date1}
                    onChange={(e) => setDate1(e.target.value)}
                    style={{ flex: 1 }}
                  />
                  <input
                    type="date"
                    className="field-input"
                    value={date2}
                    onChange={(e) => setDate2(e.target.value)}
                    style={{ flex: 1 }}
                  />
                </div>
              </div>

              <button className="btn btn-primary" onClick={searchFlights} disabled={loading}>
                {loading ? <span className="spinner" style={{ borderTopColor: "#0a0e17" }} /> : "✈ Search"}
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="section">
          <div className="section-title">
            {searched ? `${flights.length} Flight${flights.length !== 1 ? "s" : ""} Found` : "Available Flights"}
          </div>
          <p className="section-sub">Select a flight to book your seat</p>

          {loading ? (
            <div style={{ textAlign: "center", padding: "60px", color: "var(--muted)" }}>
              <div className="spinner" style={{ width: 32, height: 32, borderWidth: 3, borderTopColor: "var(--gold)", margin: "0 auto 16px" }} />
              <p>Searching flights…</p>
            </div>
          ) : flights.length === 0 ? (
            <div className="empty-state">
              <div className="icon">✈️</div>
              <h3>No flights found</h3>
              <p>Try adjusting your search criteria or date range.</p>
            </div>
          ) : (
            <div className="flights-grid">
              {flights.map((flight, i) => {
                const origTz = AIRPORTS[flight.origin]?.tz ?? "Pacific/Auckland";
                const destTz = AIRPORTS[flight.destination]?.tz ?? "Pacific/Auckland";
                const seats = getSeatsLabel(flight);
                return (
                  <div className="flight-card" key={flight._id} style={{ animationDelay: `${i * 60}ms` }}>
                    {/* Departure */}
                    <div className="flight-airport">
                      <div className="airport-code">{flight.origin}</div>
                      <div className="airport-time">
                        {flight.departureTime
                          ? new Date(flight.departureTime).toLocaleTimeString("en-NZ", { timeZone: origTz, hour: "2-digit", minute: "2-digit" })
                          : "—"}
                      </div>
                      <div className="airport-name">{AIRPORTS[flight.origin]?.name}</div>
                      <div className="airport-date">
                        {flight.departureTime
                          ? new Date(flight.departureTime).toLocaleDateString("en-NZ", { timeZone: origTz, weekday: "short", day: "numeric", month: "short" })
                          : ""}
                      </div>
                    </div>

                    {/* Route line */}
                    <div className="flight-route-line">
                      <div className="route-num">{flight.flightNumber}</div>
                      <div className="route-bar">
                        <div className="route-dot" />
                        <div className="route-line" style={{ position: "relative" }}>
                          <span className="route-plane">✈</span>
                        </div>
                        <div className="route-dot" />
                      </div>
                      <div className="route-duration">
                        {formatDuration(flight.departureTime, flight.arrivalTime)}
                      </div>
                    </div>

                    {/* Arrival */}
                    <div className="flight-airport">
                      <div className="airport-code">{flight.destination}</div>
                      <div className="airport-time">
                        {flight.arrivalTime
                          ? new Date(flight.arrivalTime).toLocaleTimeString("en-NZ", { timeZone: destTz, hour: "2-digit", minute: "2-digit" })
                          : "—"}
                      </div>
                      <div className="airport-name">{AIRPORTS[flight.destination]?.name}</div>
                      <div className="airport-date">
                        {flight.arrivalTime
                          ? new Date(flight.arrivalTime).toLocaleDateString("en-NZ", { timeZone: destTz, weekday: "short", day: "numeric", month: "short" })
                          : ""}
                      </div>
                    </div>

                    {/* Meta */}
                    <div className="flight-meta">
                      <div className="meta-item"><strong>Aircraft</strong><br />{flight.aircraft ?? flight.aircraftType ?? "—"}</div>
                      <div className="meta-item" style={{ marginTop: 4 }}>
                        <span className={`seats-badge ${seats.cls}`}>{seats.label}</span>
                      </div>
                    </div>

                    {/* Price + Book */}
                    <div className="flight-price">
                      <div className="price-amount">${flight.price}</div>
                      <div className="price-label">PER PERSON</div>
                      <br />
                      {seats.cls === "seats-full" ? (
                        <button className="btn btn-secondary" disabled>Sold Out</button>
                      ) : (
                        <Link href={`/booking/${flight._id}`}>
                          <button className="btn btn-primary">Book →</button>
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </>
  );
}