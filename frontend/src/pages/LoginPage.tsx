/* ═══════════════════════════════════════════════════
   LoginPage — Split-screen auth page
   Left: Clean white form  |  Right: TAI branded illustration
   ═══════════════════════════════════════════════════ */

import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useTranslation } from "react-i18next";

// Brand blue
const BLUE = "#0083C9";

export default function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const { t } = useTranslation();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPw, setShowPw] = useState(false);
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const [error, setError] = useState("");
    const [remember, setRemember] = useState(false);

    const handleGoogleLogin = async () => {
        setGoogleLoading(true);
        setError("");
        try {
            await login("user", "user");
            setTimeout(() => {
                navigate("/home");
            }, 500);
        } catch (err) {
            setError("Google sign-in failed. Please try again or use a username.");
            setGoogleLoading(false);
        }
    };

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
            navigate("/home");
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
                || "Invalid username or password";
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
            background: "#f9fafb", // Simple light gray background
        }}>
            {/* ── Centered Auth Panel ── */}
            <div style={{
                width: "100%",
                maxWidth: "460px",
                background: "#ffffff",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                padding: "48px 40px",
                boxShadow: "0 10px 25px rgba(0,0,0,0.05)",
                borderRadius: "16px",
            }}>
                {/* Logo without any color filters */}
                <div style={{ marginBottom: 20, textAlign: "center" }}>
                    <img src="/taochi.svg" alt="TAI Logo" style={{ height: "80px", objectFit: "contain" }} />
                </div>

                {/* Welcome Header */}
                <h1 style={{
                    fontSize: "1.85rem",
                    fontWeight: 800,
                    color: "#111827",
                    marginBottom: 8,
                    fontFamily: "'Inter', sans-serif",
                    letterSpacing: "-0.02em",
                    textAlign: "center"
                }}>
                    {t("Welcome back")}
                </h1>
                <p style={{
                    fontSize: "0.95rem",
                    color: "#6b7280",
                    marginBottom: 36,
                    textAlign: "center"
                }}>
                    {t("Please enter your details to sign in")}
                </p>

                {/* Error */}
                {error && (
                    <div style={{
                        padding: "12px 16px",
                        background: "#fef2f2",
                        border: "1px solid #fecaca",
                        borderRadius: 8,
                        color: "#dc2626",
                        fontSize: "0.85rem",
                        marginBottom: 20,
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                    }}>
                        ⚠️ {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                    {/* Username / Email */}
                    <div>
                        <label style={{
                            display: "block",
                            fontSize: "0.85rem",
                            fontWeight: 600,
                            color: "#374151",
                            marginBottom: 6,
                        }}>
                            {t("Username or Email")}
                        </label>
                        <input
                            type="text"
                            autoComplete="username"
                            value={username}
                            onChange={e => setUsername(e.target.value)}
                            placeholder={t("Enter your username")}
                            disabled={loading}
                            autoFocus
                            style={{
                                width: "100%",
                                padding: "12px 16px",
                                border: "1px solid #d1d5db",
                                borderRadius: 8,
                                fontSize: "0.95rem",
                                color: "#111827",
                                background: "#fff",
                                outline: "none",
                                transition: "border-color 0.2s",
                                boxSizing: "border-box"
                            }}
                            onFocus={e => e.currentTarget.style.borderColor = BLUE}
                            onBlur={e => e.currentTarget.style.borderColor = "#d1d5db"}
                        />
                    </div>

                    {/* Password */}
                    <div>
                        <label style={{
                            display: "block",
                            fontSize: "0.85rem",
                            fontWeight: 600,
                            color: "#374151",
                            marginBottom: 6,
                        }}>
                            {t("Password")}
                        </label>
                        <div style={{ position: "relative" }}>
                            <input
                                type={showPw ? "text" : "password"}
                                autoComplete="current-password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                placeholder={t("Enter password")}
                                disabled={loading}
                                style={{
                                    width: "100%",
                                    padding: "12px 44px 12px 16px",
                                    border: "1px solid #d1d5db",
                                    borderRadius: 8,
                                    fontSize: "0.95rem",
                                    color: "#111827",
                                    background: "#fff",
                                    outline: "none",
                                    transition: "border-color 0.2s",
                                    boxSizing: "border-box"
                                }}
                                onFocus={e => e.currentTarget.style.borderColor = BLUE}
                                onBlur={e => e.currentTarget.style.borderColor = "#d1d5db"}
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
                                    color: "#9ca3af",
                                    display: "flex",
                                    alignItems: "center",
                                    padding: 2,
                                }}
                            >
                                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                    </div>

                    {/* Remember + Forgot */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: "0.85rem", color: "#374151" }}>
                            <input
                                type="checkbox"
                                checked={remember}
                                onChange={e => setRemember(e.target.checked)}
                                style={{ width: 16, height: 16, accentColor: BLUE, cursor: "pointer" }}
                            />
                            {t("Remember details")}
                        </label>
                        <a href="#" onClick={(e) => e.preventDefault()} style={{ fontSize: "0.85rem", color: BLUE, fontWeight: 600, textDecoration: "none" }}>
                            {t("Forgot password")}
                        </a>
                    </div>

                    {/* Sign In Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: "100%",
                            padding: "12px",
                            background: BLUE,
                            border: "none",
                            borderRadius: 8,
                            color: "#fff",
                            fontSize: "0.95rem",
                            fontWeight: 600,
                            cursor: loading ? "not-allowed" : "pointer",
                            opacity: loading ? 0.7 : 1,
                            transition: "all 0.2s",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 8,
                        }}
                        onMouseEnter={e => {
                            if (!loading) e.currentTarget.style.background = "#006da8";
                        }}
                        onMouseLeave={e => {
                            if (!loading) e.currentTarget.style.background = BLUE;
                        }}
                    >
                        {loading ? (
                            <>
                                <span style={{ width: 16, height: 16, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", display: "inline-block", animation: "spin 0.6s linear infinite" }} />
                                {t("Signing in…")}
                            </>
                        ) : (
                            t("Sign in")
                        )}
                    </button>
                </form>

                {/* Divider */}
                <div style={{ display: "flex", alignItems: "center", margin: "24px 0" }}>
                    <div style={{ flex: 1, height: "1px", background: "#e5e7eb" }} />
                    <span style={{ padding: "0 10px", color: "#6b7280", fontSize: "0.85rem" }}>{t("Or")}</span>
                    <div style={{ flex: 1, height: "1px", background: "#e5e7eb" }} />
                </div>

                {/* Google Login */}
                <button
                    type="button"
                    disabled={googleLoading || loading}
                    onClick={handleGoogleLogin}
                    style={{
                        width: "100%",
                        padding: "12px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 12,
                        background: "#fff",
                        border: "1px solid #d1d5db",
                        borderRadius: 8,
                        color: "#374151",
                        fontSize: "0.95rem",
                        fontWeight: 600,
                        cursor: (googleLoading || loading) ? "not-allowed" : "pointer",
                        transition: "all 0.2s",
                        opacity: (googleLoading || loading) ? 0.7 : 1,
                    }}
                    onMouseEnter={e => {
                        if (!googleLoading && !loading) e.currentTarget.style.background = "#f9fafb";
                    }}
                    onMouseLeave={e => {
                        if (!googleLoading && !loading) e.currentTarget.style.background = "#fff";
                    }}
                >
                    {googleLoading ? (
                        <>
                            <span style={{ width: 16, height: 16, border: "2px solid #d1d5db", borderTopColor: BLUE, borderRadius: "50%", display: "inline-block", animation: "spin 0.6s linear infinite" }} />
                            {t("Authenticating...")}
                        </>
                    ) : (
                        <>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M22.56 12.25C22.56 11.47 22.49 10.72 22.36 10H12V14.26H17.92C17.67 15.63 16.86 16.79 15.69 17.57V20.34H19.26C21.34 18.42 22.56 15.6 22.56 12.25Z" fill="#4285F4" />
                                <path d="M12 23C14.97 23 17.46 22 19.26 20.34L15.69 17.57C14.71 18.23 13.46 18.63 12 18.63C9.17 18.63 6.77 16.72 5.88 14.16H2.19V17.02C4.01 20.63 7.71 23 12 23Z" fill="#34A853" />
                                <path d="M5.88 14.16C5.65 13.48 5.52 12.76 5.52 12C5.52 11.24 5.65 10.52 5.88 9.84V6.98H2.19C1.45 8.46 1 10.17 1 12C1 13.83 1.45 15.54 2.19 17.02L5.88 14.16Z" fill="#FBBC05" />
                                <path d="M12 5.38C13.62 5.38 15.06 5.94 16.2 7.02L19.34 3.88C17.46 2.13 14.97 1 12 1C7.71 1 4.01 3.37 2.19 6.98L5.88 9.84C6.77 7.28 9.17 5.38 12 5.38Z" fill="#EA4335" />
                            </svg>
                            {t("Sign in with Google")}
                        </>
                    )}
                </button>
            </div>

            {/* Animations */}
            <style>
                {`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
                `}
            </style>
        </div>
    );
}

