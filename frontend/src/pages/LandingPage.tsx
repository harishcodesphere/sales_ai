/* ═══════════════════════════════════════════════════
   LandingPage — Spline nexbot robot background
   Cursor movement → robot reacts (via pointer-events: all on iframe)
   ═══════════════════════════════════════════════════ */

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const features = [
    { icon: "🤖", title: "AI Text-to-SQL", desc: "Ask in plain English, get instant SQL. No SQL knowledge needed." },
    { icon: "📊", title: "Dynamic Visualizations", desc: "Auto-rendered bar, line, pie, area charts based on your data shape." },
    { icon: "🔐", title: "Role-Based Access", desc: "Admin, Developer, and User roles with granular permissions." },
    { icon: "⚡", title: "Real-time Analytics", desc: "Live PostgreSQL connection. Sub-second query execution." },
    { icon: "🔭", title: "Full Observability", desc: "Logfire tracing on every query. Complete audit trail." },
    { icon: "🛠️", title: "Dev Control Panel", desc: "Theme editor, schema explorer, query lab, feature flags." },
];

const stats = [
    { value: "9", label: "Tables" },
    { value: "37K+", label: "Records" },
    { value: "< 200ms", label: "Avg Query" },
    { value: "99.9%", label: "Uptime" },
];

export default function LandingPage() {
    const navigate = useNavigate();
    const [scrollY, setScrollY] = useState(0);

    // Parallax on scroll
    useEffect(() => {
        const onScroll = () => setScrollY(window.scrollY);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <div style={{
            minHeight: "100vh",
            background: "#050508",
            fontFamily: "'Inter', system-ui, sans-serif",
            color: "#f0f0ff",
        }}>
            {/* ── HEADER ── */}
            <header style={{
                position: "fixed",
                top: 0, left: 0, right: 0,
                zIndex: 100,
                height: 62,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 48px",
                background: "rgba(5,5,8,0.7)",
                backdropFilter: "blur(20px)",
                borderBottom: "1px solid rgba(255,255,255,0.06)",
            }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <img src="/taochi.svg" alt="TAI Logo" style={{ height: "48px", objectFit: "contain" }} />
                </div>
                <div style={{ display: "flex", gap: 12 }}>
                    <button
                        onClick={() => navigate("/login")}
                        style={{
                            background: "transparent", border: "1px solid rgba(0,131,201,0.4)",
                            borderRadius: 8, padding: "8px 20px",
                            color: "#0083C9", fontWeight: 600, fontSize: "0.88rem",
                            cursor: "pointer", fontFamily: "'Inter', sans-serif",
                            transition: "all 0.2s ease",
                        }}
                        onMouseEnter={e => {
                            (e.currentTarget as HTMLButtonElement).style.background = "rgba(0,131,201,0.1)";
                            (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 0 20px rgba(0,131,201,0.3)";
                        }}
                        onMouseLeave={e => {
                            (e.currentTarget as HTMLButtonElement).style.background = "transparent";
                            (e.currentTarget as HTMLButtonElement).style.boxShadow = "none";
                        }}
                    >
                        Sign In
                    </button>
                    <button
                        onClick={() => navigate("/login")}
                        style={{
                            background: "#0083C9", border: "none",
                            borderRadius: 8, padding: "8px 22px",
                            color: "#000", fontWeight: 700, fontSize: "0.88rem",
                            cursor: "pointer", fontFamily: "'Inter', sans-serif",
                            boxShadow: "0 0 20px rgba(0,131,201,0.4)",
                            transition: "all 0.2s ease",
                        }}
                        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 0 30px rgba(0,131,201,0.7)"; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 0 20px rgba(0,131,201,0.4)"; }}
                    >
                        Get Started →
                    </button>
                </div>
            </header>

            {/* ── HERO — Full-screen Spline robot ── */}
            <section style={{
                position: "relative",
                height: "100vh",
                overflow: "hidden",
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-start",
            }}>
                {/* Spline nexbot — full canvas, pointer-events:all so cursor moves the robot */}
                <div style={{ position: "absolute", inset: 0, zIndex: 0, pointerEvents: "auto" }}>
                    <iframe
                        src="https://my.spline.design/nexbotrobotcharacterconcept-RNxHOh9whKpp6f7DAZ80wkdH/"
                        frameBorder="0"
                        style={{ width: "100%", height: "100%", border: "none", display: "block" }}
                        title="TAI Sales_AI 3D Robot"
                        allow="autoplay"
                    />

                    {/* Cover for 'Built with Spline' watermark — styled like the user's provided box */}
                    <div style={{
                        position: "absolute",
                        bottom: 12,
                        right: 12,
                        width: "140px",
                        height: "40px",
                        background: "#e5e7eb", // Light gray like the provided image
                        borderRadius: "6px",
                        border: "1px solid #9ca3af",
                        zIndex: 20,
                        pointerEvents: "none",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "0.7rem",
                        color: "#4b5563",
                        fontWeight: 600,
                        boxShadow: "0 4px 12px rgba(0,0,0,0.5)"
                    }}>
                        PRO VERSION
                    </div>
                </div>

                {/* Gradient overlay to make text readable */}
                <div style={{
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(105deg, rgba(5,5,8,0.88) 0%, rgba(5,5,8,0.55) 40%, transparent 70%)",
                    zIndex: 1,
                    pointerEvents: "none",
                }} />

                {/* Hero text — left aligned */}
                <div style={{
                    position: "relative",
                    zIndex: 2,
                    padding: "0 64px",
                    maxWidth: 720,
                    pointerEvents: "none",
                    transform: `translateY(${-scrollY * 0.15}px)`,
                }}>
                    <div style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                        background: "rgba(0,131,201,0.08)",
                        border: "1px solid rgba(0,131,201,0.25)",
                        borderRadius: 999,
                        padding: "5px 16px",
                        marginBottom: 28,
                        fontSize: "0.74rem",
                        color: "#0083C9",
                        fontWeight: 700,
                        letterSpacing: "0.06em",
                        textTransform: "uppercase",
                    }}>
                        <span style={{
                            width: 7, height: 7, borderRadius: "50%", background: "#0083C9",
                            display: "inline-block", boxShadow: "0 0 8px #0083C9"
                        }} />
                        Enterprise SAP Intelligence • v2.0
                    </div>

                    <h1 style={{
                        fontFamily: "'Space Grotesk', sans-serif",
                        fontSize: "clamp(2.8rem, 5vw, 4.2rem)",
                        fontWeight: 800,
                        lineHeight: 1.05,
                        marginBottom: 20,
                        letterSpacing: "-0.03em",
                    }}>
                        Intelligent SAP
                        <br />
                        <span style={{
                            background: "linear-gradient(135deg, #0083C9, #06b6d4)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                        }}>
                            Analytics AI
                        </span>
                    </h1>

                    <p style={{
                        fontSize: "1.1rem",
                        color: "rgba(240,240,255,0.7)",
                        lineHeight: 1.75,
                        marginBottom: 36,
                        maxWidth: 480,
                    }}>
                        Ask your SAP data anything in plain English.
                        Get instant SQL, beautiful charts, and AI-driven insights — all in one platform.
                    </p>

                    <div style={{ display: "flex", gap: 14, flexWrap: "wrap", pointerEvents: "all" }}>
                        <button
                            onClick={() => navigate("/login")}
                            style={{
                                background: "#0083C9", border: "none",
                                borderRadius: 10, padding: "14px 32px",
                                color: "#000", fontWeight: 700, fontSize: "1rem",
                                cursor: "pointer", fontFamily: "'Inter', sans-serif",
                                boxShadow: "0 0 30px rgba(0,131,201,0.5)",
                                transition: "all 0.2s ease",
                                display: "flex", alignItems: "center", gap: 8,
                            }}
                            onMouseEnter={e => {
                                (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-2px)";
                                (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 0 50px rgba(0,131,201,0.8)";
                            }}
                            onMouseLeave={e => {
                                (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
                                (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 0 30px rgba(0,131,201,0.5)";
                            }}
                        >
                            Launch Dashboard →
                        </button>
                        <button
                            onClick={() => { const el = document.getElementById("features"); el?.scrollIntoView({ behavior: "smooth" }); }}
                            style={{
                                background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.15)",
                                borderRadius: 10, padding: "14px 28px",
                                color: "#f0f0ff", fontWeight: 600, fontSize: "1rem",
                                cursor: "pointer", fontFamily: "'Inter', sans-serif",
                                backdropFilter: "blur(10px)",
                                transition: "all 0.2s ease",
                            }}
                            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(0,131,201,0.4)"; }}
                            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(255,255,255,0.15)"; }}
                        >
                            See Features ↓
                        </button>
                    </div>
                </div>

                {/* Scroll prompt */}
                <div style={{
                    position: "absolute",
                    bottom: 32,
                    left: "50%",
                    transform: "translateX(-50%)",
                    zIndex: 2,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 8,
                    color: "rgba(240,240,255,0.35)",
                    pointerEvents: "none",
                }}>
                    <span style={{ fontSize: "0.7rem", letterSpacing: "0.1em", textTransform: "uppercase" }}>Scroll</span>
                    <div style={{
                        width: 20, height: 32, border: "1.5px solid rgba(240,240,255,0.2)", borderRadius: 10,
                        display: "flex", justifyContent: "center", paddingTop: 6,
                    }}>
                        <div style={{
                            width: 4, height: 8, borderRadius: 4, background: "#0083C9",
                            animation: "float 1.6s ease-in-out infinite",
                        }} />
                    </div>
                </div>
            </section>

            {/* ── STATS BAR ── */}
            <section style={{
                background: "#0d0d14",
                borderTop: "1px solid rgba(0,131,201,0.1)",
                borderBottom: "1px solid rgba(0,131,201,0.1)",
                padding: "32px 48px",
            }}>
                <div style={{
                    maxWidth: 900, margin: "0 auto",
                    display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 20,
                }}>
                    {stats.map(s => (
                        <div key={s.label} style={{ textAlign: "center" }}>
                            <div style={{
                                fontFamily: "'Space Grotesk', sans-serif",
                                fontSize: "2.2rem", fontWeight: 800,
                                background: "linear-gradient(135deg, #0083C9, #06b6d4)",
                                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                                marginBottom: 4,
                            }}>
                                {s.value}
                            </div>
                            <div style={{ fontSize: "0.78rem", color: "rgba(240,240,255,0.4)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                                {s.label}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── FEATURES GRID ── */}
            <section id="features" style={{ padding: "90px 48px", maxWidth: 1100, margin: "0 auto" }}>
                <div style={{ textAlign: "center", marginBottom: 56 }}>
                    <p style={{
                        fontSize: "0.74rem", fontWeight: 700, color: "#0083C9", letterSpacing: "0.1em",
                        textTransform: "uppercase", marginBottom: 12
                    }}>
                        WHY TAI SALES_AI
                    </p>
                    <h2 style={{
                        fontFamily: "'Space Grotesk', sans-serif",
                        fontSize: "2.4rem", fontWeight: 800, letterSpacing: "-0.02em",
                        marginBottom: 14, lineHeight: 1.1,
                    }}>
                        Everything for SAP intelligence
                    </h2>
                    <p style={{ color: "rgba(240,240,255,0.5)", fontSize: "1rem", maxWidth: 520, margin: "0 auto" }}>
                        Built for enterprise analytics teams who need power and speed
                    </p>
                </div>

                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(308px, 1fr))",
                    gap: 18,
                }}>
                    {features.map((f) => (
                        <div
                            key={f.title}
                            style={{
                                background: "#0d0d14",
                                border: "1px solid #1e1e32",
                                borderRadius: 16,
                                padding: "28px 24px",
                                position: "relative",
                                overflow: "hidden",
                                transition: "all 0.25s ease",
                                cursor: "default",
                            }}
                            onMouseEnter={e => {
                                const el = e.currentTarget as HTMLDivElement;
                                el.style.borderColor = "rgba(0,131,201,0.4)";
                                el.style.transform = "translateY(-4px)";
                                el.style.boxShadow = "0 12px 40px rgba(0,0,0,0.5), 0 0 40px rgba(0,131,201,0.08)";
                            }}
                            onMouseLeave={e => {
                                const el = e.currentTarget as HTMLDivElement;
                                el.style.borderColor = "#1e1e32";
                                el.style.transform = "translateY(0)";
                                el.style.boxShadow = "none";
                            }}
                        >
                            {/* Top neon line */}
                            <div style={{
                                position: "absolute", top: 0, left: "20%", right: "20%", height: 1,
                                background: "linear-gradient(90deg, transparent, rgba(0,131,201,0.4), transparent)",
                            }} />
                            <div style={{ fontSize: "2rem", marginBottom: 16 }}>{f.icon}</div>
                            <h3 style={{
                                fontFamily: "'Space Grotesk', sans-serif",
                                fontSize: "1rem", fontWeight: 700, marginBottom: 8,
                            }}>
                                {f.title}
                            </h3>
                            <p style={{ fontSize: "0.84rem", color: "rgba(240,240,255,0.45)", lineHeight: 1.65 }}>
                                {f.desc}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── CTA ── */}
            <section style={{
                borderTop: "1px solid #1e1e32",
                background: "#0d0d14",
                padding: "80px 48px",
                textAlign: "center",
            }}>
                <h2 style={{
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontSize: "2.2rem", fontWeight: 800, marginBottom: 16, letterSpacing: "-0.02em",
                }}>
                    Ready to transform your SAP analytics?
                </h2>
                <p style={{ color: "rgba(240,240,255,0.45)", marginBottom: 36, fontSize: "1rem" }}>
                    Sign in and start querying your data in natural language
                </p>
                <button
                    onClick={() => navigate("/login")}
                    style={{
                        background: "#0083C9", border: "none",
                        borderRadius: 10, padding: "15px 44px",
                        color: "#000", fontWeight: 700, fontSize: "1.05rem",
                        cursor: "pointer", fontFamily: "'Inter', sans-serif",
                        boxShadow: "0 0 30px rgba(0,131,201,0.5)",
                        transition: "all 0.2s ease",
                    }}
                    onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-2px)"; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)"; }}
                >
                    → Sign In Now
                </button>
            </section>

            {/* ── FOOTER ── */}
            <footer style={{
                padding: "24px 48px",
                borderTop: "1px solid #1e1e32",
                display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12,
            }}>
                <div style={{ fontSize: "0.82rem", color: "rgba(240,240,255,0.3)" }}>
                    <strong style={{ color: "#0083C9", fontFamily: "'Space Grotesk', sans-serif" }}>TAI's Sales_AI</strong>
                    {" "}— Enterprise SAP Intelligence Platform
                </div>
                <div style={{ fontSize: "0.75rem", color: "rgba(240,240,255,0.2)" }}>
                    © 2024 TAI • PydanticAI + LangGraph + FastAPI
                </div>
            </footer>
        </div>
    );
}
