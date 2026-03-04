/* ═══════════════════════════════════════════════════
   LoginPage — centered login card, role-based redirect
   ═══════════════════════════════════════════════════ */

import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

export default function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPw, setShowPw] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!username.trim() || !password.trim()) {
            setError("Please enter username and password");
            return;
        }
        setLoading(true);
        setError("");
        try {
            await login(username.trim(), password);
            // login() updates AuthContext — App.tsx will redirect based on role
            // We do a simple redirect here based on what we know
            const stored = localStorage.getItem("tai_auth_user");
            if (stored) {
                const u = JSON.parse(stored);
                if (u.role === "Admin") navigate("/admin/overview");
                else if (u.role === "Dev") navigate("/dev/overview");
                else navigate("/user/dashboard");
            } else {
                navigate("/user/dashboard");
            }
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
                || "Invalid username or password";
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            style={{
                minHeight: "100vh",
                background: "var(--bg-primary)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 20,
                fontFamily: "var(--font-body)",
                position: "relative",
                overflow: "hidden",
            }}
        >
            {/* Spline Background */}
            <div style={{ position: "absolute", inset: 0, zIndex: 0, pointerEvents: "auto" }}>
                <iframe
                    src="https://my.spline.design/r4xbot-x3Ut5zDaWoimGrpt950pn9tY/"
                    frameBorder="0"
                    style={{ width: "100%", height: "100%", border: "none", display: "block" }}
                    title="Sign In Background"
                />

                {/* Cover for 'Built with Spline' watermark */}
                <div style={{
                    position: "absolute",
                    bottom: 0,
                    right: 0,
                    width: "150px",
                    height: "40px",
                    background: "var(--bg-primary)",
                    zIndex: 10,
                    pointerEvents: "none"
                }} />
            </div>

            {/* Content Overlay */}
            <div style={{
                position: "absolute",
                inset: 0,
                background: "rgba(5, 5, 8, 0.6)",
                backdropFilter: "blur(10px)",
                zIndex: 1,
                pointerEvents: "none"
            }} />

            <div style={{ width: "100%", maxWidth: 400, position: "relative", zIndex: 2 }}>
                {/* Logo */}
                <div style={{ textAlign: "center", marginBottom: 36 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
                        <img src="/taochi.svg" alt="TAI Logo" style={{ height: "72px", objectFit: "contain" }} />
                    </div>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.88rem" }}>
                        Sign in to your account
                    </p>
                </div>

                {/* Card */}
                <div
                    className="card"
                    style={{ padding: "32px" }}
                >
                    {/* Error */}
                    {error && (
                        <div
                            style={{
                                padding: "12px 16px",
                                background: "rgba(239,68,68,0.08)",
                                border: "1px solid rgba(239,68,68,0.2)",
                                borderRadius: "var(--radius-md)",
                                color: "var(--accent-red)",
                                fontSize: "0.85rem",
                                marginBottom: 20,
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                            }}
                        >
                            ⚠️ {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                        {/* Username */}
                        <div>
                            <label
                                style={{
                                    display: "block",
                                    fontSize: "0.8rem",
                                    fontWeight: 600,
                                    color: "var(--text-secondary)",
                                    marginBottom: 6,
                                    textTransform: "uppercase",
                                    letterSpacing: "0.04em",
                                }}
                            >
                                Username
                            </label>
                            <input
                                className="input"
                                type="text"
                                autoComplete="username"
                                value={username}
                                onChange={e => setUsername(e.target.value)}
                                placeholder="Enter username"
                                disabled={loading}
                                autoFocus
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <label
                                style={{
                                    display: "block",
                                    fontSize: "0.8rem",
                                    fontWeight: 600,
                                    color: "var(--text-secondary)",
                                    marginBottom: 6,
                                    textTransform: "uppercase",
                                    letterSpacing: "0.04em",
                                }}
                            >
                                Password
                            </label>
                            <div style={{ position: "relative" }}>
                                <input
                                    className="input"
                                    type={showPw ? "text" : "password"}
                                    autoComplete="current-password"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    placeholder="Enter password"
                                    disabled={loading}
                                    style={{ paddingRight: 44 }}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPw(!showPw)}
                                    style={{
                                        position: "absolute",
                                        right: 12,
                                        top: "50%",
                                        transform: "translateY(-50%)",
                                        background: "none",
                                        border: "none",
                                        cursor: "pointer",
                                        color: "var(--text-muted)",
                                        display: "flex",
                                        alignItems: "center",
                                        padding: 2,
                                    }}
                                >
                                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={loading}
                            style={{ width: "100%", justifyContent: "center", padding: "13px", fontSize: "0.95rem", marginTop: 4 }}
                        >
                            {loading ? (
                                <>
                                    <span className="spinner spinner-white" style={{ width: 16, height: 16, borderWidth: 2 }} />
                                    Signing in…
                                </>
                            ) : (
                                "Sign In"
                            )}
                        </button>
                    </form>

                    {/* Divider */}
                    <div style={{ margin: "24px 0 0", textAlign: "center" }}>
                        <button
                            className="btn-ghost"
                            onClick={() => navigate("/")}
                            style={{ fontSize: "0.82rem" }}
                        >
                            ← Back to Home
                        </button>
                    </div>
                </div>


            </div>
        </div >
    );
}
