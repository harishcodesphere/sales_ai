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
            background: "#dcdcdc",
            fontFamily: "'Inter', system-ui, sans-serif",
            color: "#050508"
        }}>

            <style>
                {`
                @keyframes ticker-scroll {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
                @keyframes float-up {
                    0% { transform: translateY(30px); opacity: 0; }
                    100% { transform: translateY(0); opacity: 1; }
                }
                @keyframes pulse-glow {
                    0%, 100% { box-shadow: 0 0 20px rgba(0,131,201,0.1); }
                    50% { box-shadow: 0 0 40px rgba(0,131,201,0.3); }
                }
                `}
            </style>

            {/* ── HEADER ── */}
            <header style={{
                position: "fixed",
                top: 0, left: 0, right: 0,
                zIndex: 102,
                height: 90,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 48px",
                background: "transparent",
            }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <img src="/taochi.svg" alt="TAI Logo" style={{ height: "80px", objectFit: "contain" }} />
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
                background: "#dcdcdc",
            }}>
                {/* Spline 3D Robot — full viewport, receives pointer events for mouse tracking */}
                <div style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    zIndex: 0,
                    pointerEvents: "auto",
                    overflow: "hidden",
                    transform: "translateX(15%)"
                }}>
                    <iframe
                        src="https://my.spline.design/nexbotrobotcharacterconcept-RNxHOh9whKpp6f7DAZ80wkdH/"
                        frameBorder="0"
                        style={{
                            width: "100%",
                            height: "100%",
                            border: "none",
                            display: "block"
                        }}
                        title="TAI Sales_AI 3D Robot"
                        allow="autoplay"
                    />
                    {/* Mask to hide Spline watermark */}
                    <div style={{
                        position: "absolute",
                        bottom: 0,
                        right: 0,
                        width: "280px",
                        height: "80px",
                        background: "#dcdcdc",
                        zIndex: 10
                    }} />
                </div>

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
                        color: "#050508",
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
                        color: "rgba(0,0,0,0.7)",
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
                                color: "#fff", fontWeight: 700, fontSize: "1rem",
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
                                background: "rgba(0,0,0,0.05)", border: "1px solid rgba(0,0,0,0.1)",
                                borderRadius: 10, padding: "14px 28px",
                                color: "#050508", fontWeight: 600, fontSize: "1rem",
                                cursor: "pointer", fontFamily: "'Inter', sans-serif",
                                backdropFilter: "none",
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
                position: "relative",
                background: "#dcdcdc", // Match theme
                padding: "60px 48px",
                overflow: "hidden",
            }}>
                <div style={{
                    position: "absolute", top: 0, left: 0, right: 0, height: "1px",
                    background: "linear-gradient(90deg, transparent, rgba(0,131,201,0.5), transparent)",
                }} />
                <div style={{
                    position: "absolute", bottom: 0, left: 0, right: 0, height: "1px",
                    background: "linear-gradient(90deg, transparent, rgba(0,131,201,0.5), transparent)",
                }} />

                <div style={{
                    maxWidth: 1000, margin: "0 auto",
                    display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 30,
                    position: "relative", zIndex: 10,
                }}>
                    {stats.map((s, index) => (
                        <div key={s.label} style={{
                            textAlign: "center",
                            background: "rgba(255, 255, 255, 0.5)",
                            border: "1px solid rgba(0,0,0,0.05)",
                            borderRadius: "16px",
                            padding: "32px 20px",
                            backdropFilter: "none",
                            transition: "all 0.3s ease",
                            animation: `float-up 0.6s ease-out ${index * 0.15}s both`,
                            cursor: "default",
                        }}
                            onMouseEnter={e => {
                                const el = e.currentTarget as HTMLDivElement;
                                el.style.transform = "translateY(-8px)";
                                el.style.background = "rgba(0,131,201,0.05)";
                                el.style.borderColor = "rgba(0,131,201,0.3)";
                                el.style.boxShadow = "0 10px 40px rgba(0,0,0,0.5), 0 0 20px rgba(0,131,201,0.15)";
                            }}
                            onMouseLeave={e => {
                                const el = e.currentTarget as HTMLDivElement;
                                el.style.transform = "translateY(0)";
                                el.style.background = "rgba(255, 255, 255, 0.02)";
                                el.style.borderColor = "rgba(255, 255, 255, 0.05)";
                                el.style.boxShadow = "none";
                            }}>
                            <div style={{
                                fontFamily: "'Space Grotesk', sans-serif",
                                fontSize: "2.8rem", fontWeight: 800,
                                background: "linear-gradient(135deg, #00B4FF, #005080)",
                                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                                marginBottom: 12,
                                textShadow: "0 4px 20px rgba(0,131,201,0.3)"
                            }}>
                                {s.value}
                            </div>
                            <div style={{
                                fontSize: "0.85rem", color: "rgba(0,0,0,0.6)",
                                fontWeight: 600, textTransform: "uppercase",
                                letterSpacing: "0.1em"
                            }}>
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
                        color: "#050508"
                    }}>
                        Everything for SAP intelligence
                    </h2>
                    <p style={{ color: "rgba(0,0,0,0.6)", fontSize: "1rem", maxWidth: 520, margin: "0 auto" }}>
                        Built for enterprise analytics teams who need power and speed
                    </p>
                </div>

                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(308px, 1fr))",
                    gap: 18,
                }}>
                    {features.map((f, index) => (
                        <div
                            key={f.title}
                            style={{
                                background: "rgba(255, 255, 255, 0.5)",
                                border: "1px solid rgba(0, 0, 0, 0.05)",
                                borderRadius: 16,
                                padding: "36px 28px",
                                position: "relative",
                                overflow: "hidden",
                                transition: "all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
                                cursor: "default",
                                animation: `float-up 0.8s ease-out ${index * 0.1}s both`,
                                backdropFilter: "none",
                            }}
                            onMouseEnter={e => {
                                const el = e.currentTarget as HTMLDivElement;
                                el.style.borderColor = "rgba(0,131,201,0.5)";
                                el.style.transform = "translateY(-10px) scale(1.02)";
                                el.style.background = "rgba(255, 255, 255, 0.8)";
                                el.style.boxShadow = "0 20px 40px rgba(0,0,0,0.1), 0 0 40px rgba(0,131,201,0.15)";
                                const icon = el.querySelector('.feat-icon') as HTMLElement;
                                if (icon) icon.style.transform = "scale(1.1) rotate(5deg)";
                            }}
                            onMouseLeave={e => {
                                const el = e.currentTarget as HTMLDivElement;
                                el.style.borderColor = "rgba(0, 0, 0, 0.05)";
                                el.style.transform = "translateY(0) scale(1)";
                                el.style.background = "rgba(255, 255, 255, 0.5)";
                                el.style.boxShadow = "none";
                                const icon = el.querySelector('.feat-icon') as HTMLElement;
                                if (icon) icon.style.transform = "scale(1) rotate(0deg)";
                            }}
                        >
                            {/* Animated glowing blob on hover */}
                            <div style={{
                                position: "absolute", top: "-50px", right: "-50px", width: "100px", height: "100px",
                                background: "radial-gradient(circle, rgba(0,131,201,0.4) 0%, transparent 70%)",
                                borderRadius: "50%", opacity: 0.5, filter: "none",
                                pointerEvents: "none"
                            }} />

                            {/* Top animated line */}
                            <div style={{
                                position: "absolute", top: 0, left: 0, right: 0, height: 2,
                                background: "linear-gradient(90deg, transparent, #0083C9, transparent)",
                                opacity: 0.6,
                            }} />

                            <div className="feat-icon" style={{
                                fontSize: "2.4rem", marginBottom: 20, transition: "transform 0.3s ease",
                                display: "inline-block"
                            }}>
                                {f.icon}
                            </div>
                            <h3 style={{
                                fontFamily: "'Space Grotesk', sans-serif",
                                fontSize: "1.1rem", fontWeight: 700, marginBottom: 12,
                                color: "#050508",
                            }}>
                                {f.title}
                            </h3>
                            <p style={{ fontSize: "0.9rem", color: "rgba(0,0,0,0.6)", lineHeight: 1.7 }}>
                                {f.desc}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── CTA ── */}
            <section style={{
                borderTop: "1px solid rgba(0,0,0,0.05)",
                background: "#dcdcdc",
                padding: "80px 48px",
                textAlign: "center",
            }}>
                <h2 style={{
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontSize: "2.2rem", fontWeight: 800, marginBottom: 16, letterSpacing: "-0.02em",
                    color: "#1a1a1a"
                }}>
                    Ready to transform your SAP analytics?
                </h2>
                <p style={{ color: "rgba(0,0,0,0.5)", marginBottom: 36, fontSize: "1rem" }}>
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
                borderTop: "1px solid rgba(0,0,0,0.05)",
                display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12,
            }}>
                <div style={{ fontSize: "0.82rem", color: "rgba(0,0,0,0.4)" }}>
                    <strong style={{ color: "#0083C9", fontFamily: "'Space Grotesk', sans-serif" }}>TAI's Sales_AI</strong>
                    {" "}— Enterprise SAP Intelligence Platform
                </div>
                <div style={{ fontSize: "0.75rem", color: "rgba(0,0,0,0.3)" }}>
                    © 2024 TAI • PydanticAI + LangGraph + FastAPI
                </div>
            </footer>
        </div >
    );
}
