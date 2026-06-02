import Link from "next/link";

export default function Home() {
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
        {/* Hero */}
        <div className="hero" style={{ paddingBottom: 100 }}>
          <div className="hero-eyebrow">NZNE · Dairy Flat Airport</div>
          <h1>
            Fly <em>Further,</em><br />Arrive in Style
          </h1>
          <p>
            Exclusive light jet services connecting Dairy Flat to New Zealand's
            most scenic destinations — and beyond.
          </p>

          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/search">
              <button className="btn btn-primary" style={{ padding: "14px 36px", fontSize: 15 }}>
                ✈ Search Flights
              </button>
            </Link>
            <Link href="/my-bookings">
              <button className="btn btn-secondary" style={{ padding: "14px 36px", fontSize: 15 }}>
                My Bookings
              </button>
            </Link>
          </div>
        </div>

        {/* Routes section */}
        <div className="section" style={{ paddingTop: 0 }}>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <div className="hero-eyebrow" style={{ justifyContent: "center" }}>Our Network</div>
            <div className="section-title" style={{ textAlign: "center", fontSize: 36 }}>Where We Fly</div>
            <p className="section-sub" style={{ textAlign: "center" }}>
              Five unique routes departing from Dairy Flat, operated by our exclusive light jet fleet.
            </p>
          </div>

          <div className="routes-grid">
            {[
              {
                orig: "NZNE", origName: "Dairy Flat",
                dest: "YSSY", destName: "Sydney",
                freq: "Weekly · Friday",
                aircraft: "SyberJet SJ30i",
                seats: "6 seats",
                note: "The Prestige Service",
              },
              {
                orig: "NZNE", origName: "Dairy Flat",
                dest: "NZRO", destName: "Rotorua",
                freq: "Twice daily · Mon–Fri",
                aircraft: "Cirrus SF50",
                seats: "4 seats",
                note: "The Rotorua Shuttle",
              },
              {
                orig: "NZNE", origName: "Dairy Flat",
                dest: "NZGB", destName: "Great Barrier Island",
                freq: "3× weekly · Mon/Wed/Fri",
                aircraft: "Cirrus SF50",
                seats: "4 seats",
                note: "The Island Express",
              },
              {
                orig: "NZNE", origName: "Dairy Flat",
                dest: "NZCI", destName: "Chatham Islands",
                freq: "Twice weekly · Tue/Fri",
                aircraft: "HondaJet Elite",
                seats: "5 seats",
                note: "The Chatham Connection",
              },
              {
                orig: "NZNE", origName: "Dairy Flat",
                dest: "NZTL", destName: "Lake Tekapo",
                freq: "Weekly · Monday",
                aircraft: "HondaJet Elite",
                seats: "5 seats",
                note: "The Alpine Run",
              },
            ].map((route, i) => (
              <div className="route-card" key={i} style={{ animationDelay: `${i * 80}ms` }}>
                <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.15em", textTransform: "uppercase", color: "var(--gold)", marginBottom: 10 }}>
                  {route.note}
                </div>
                <div className="route-card-airports">
                  <span>{route.orig}</span>
                  <span className="arrow">→</span>
                  <span>{route.dest}</span>
                </div>
                <div className="route-card-name">{route.origName} to {route.destName}</div>
                <div className="route-card-meta">
                  <span className="route-card-freq">{route.freq}</span>
                  <span>·</span>
                  <span>{route.aircraft}</span>
                  <span>·</span>
                  <span>{route.seats}</span>
                </div>
                <div style={{ marginTop: 20 }}>
                  <Link href={`/search?orig=NZNE&dest=${route.dest}`}>
                    <button className="btn btn-secondary" style={{ padding: "9px 20px", fontSize: 13 }}>
                      View Flights →
                    </button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Fleet section */}
        <div style={{ borderTop: "1px solid var(--border)", padding: "60px 40px" }}>
          <div className="section" style={{ padding: 0 }}>
            <div style={{ textAlign: "center", marginBottom: 40 }}>
              <div className="hero-eyebrow" style={{ justifyContent: "center" }}>The Fleet</div>
              <div className="section-title" style={{ textAlign: "center", fontSize: 36 }}>Our Aircraft</div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 20 }}>
              {[
                { name: "SyberJet SJ30i", seats: 6, role: "Prestige long-haul", icon: "🛩" },
                { name: "Cirrus SF50", seats: 4, role: "Regional shuttle", icon: "✈" },
                { name: "HondaJet Elite", seats: 5, role: "Island & alpine routes", icon: "🛫" },
              ].map((a, i) => (
                <div
                  key={i}
                  style={{
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: "var(--radius)",
                    padding: "28px",
                    textAlign: "center",
                    animation: "fadeUp 0.5s ease both",
                    animationDelay: `${i * 100}ms`,
                  }}
                >
                  <div style={{ fontSize: 40, marginBottom: 12 }}>{a.icon}</div>
                  <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, fontWeight: 600, color: "var(--text)", marginBottom: 4 }}>
                    {a.name}
                  </div>
                  <div style={{ fontSize: 13, color: "var(--text-dim)", marginBottom: 8 }}>{a.role}</div>
                  <div style={{
                    display: "inline-block",
                    background: "rgba(201,168,76,0.1)",
                    border: "1px solid rgba(201,168,76,0.2)",
                    color: "var(--gold)",
                    borderRadius: 20,
                    padding: "3px 14px",
                    fontSize: 12,
                    fontWeight: 600,
                  }}>
                    {a.seats} passengers
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div style={{
          textAlign: "center",
          padding: "80px 40px",
          background: "radial-gradient(ellipse 70% 60% at 50% 50%, rgba(201,168,76,0.06) 0%, transparent 70%)",
        }}>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 40, fontWeight: 300, color: "var(--text)", marginBottom: 16 }}>
            Ready to <em style={{ color: "var(--gold-light)" }}>take off?</em>
          </div>
          <p style={{ color: "var(--text-dim)", marginBottom: 32, fontSize: 15 }}>
            Book your seat on one of our exclusive routes today.
          </p>
          <Link href="/search">
            <button className="btn btn-primary" style={{ padding: "16px 48px", fontSize: 16 }}>
              Search Available Flights
            </button>
          </Link>
        </div>
      </main>
    </>
  );
}