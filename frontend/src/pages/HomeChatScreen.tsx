/* ═══════════════════════════════════════════════════════════
   HomeChatScreen — Claude-style full-screen AI chat home
   ═══════════════════════════════════════════════════════════
   Features:
   • TAI logo branding throughout
   • "Hey TAI" wake word — hands-free voice activation
   • Role-based quick chips + inspiration cards
   • Hamburger sidebar overlay
   • Inline page rendering inside chat
   ═══════════════════════════════════════════════════════════ */

import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
    Menu, X, ArrowUp, RefreshCw, Moon, Sun, Trash2,
    LayoutDashboard, Search, FileText, Users, Activity,
    Package, DollarSign, Zap, Palette,
    BookOpen, Layers, Bot, Flag, ChevronRight, Mic, MicOff,
    BarChart3, Brain, Volume2,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { useHomeChat } from "../hooks/useHomeChat";
import MessageList from "../components/Chat/MessageList";
import InlinePageView from "../components/Chat/InlinePageView";
import AppSidebar from "../components/Layout/AppSidebar";

// ── Placeholder cycling ──────────────────────────────────
const PLACEHOLDERS = [
    "Ask anything about your data…",
    "Try: 'show me sales this month'",
    "Try: 'how many open purchase orders?'",
    "Try: 'open dashboard'",
    "Try: 'who are my top 10 customers?'",
    "Say 'Gojo' to activate voice…",
];

// ── Greeting ─────────────────────────────────────────────
function getGreeting(name: string, role: string) {
    const h = new Date().getHours();
    const time = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
    const sub: Record<string, string> = {
        User: "What would you like to explore today?",
        Admin: "What needs your attention today?",
        Dev: "What are you building today?",
    };
    return { greeting: `${time}, ${name}!`, subtitle: sub[role] || sub.User };
}

// ── Quick action chips (role-based) ──────────────────────
function getQuickChips(role: string) {
    if (role === "Admin") {
        return [
            { icon: Users, label: "Active Users", msg: "Show me active sessions" },
            { icon: LayoutDashboard, label: "Dashboard", msg: "Go to Dashboard" },
            { icon: Search, label: "Query Data", msg: "Open Query Studio" },
            { icon: BookOpen, label: "Login History", msg: "Show login history" },
            { icon: Activity, label: "System Health", msg: "Show system health" },
            { icon: Users, label: "Add User", msg: "Go to user management" },
        ];
    }
    if (role === "Dev") {
        return [
            { icon: Layers, label: "Schema Manager", msg: "Open schema manager" },
            { icon: Zap, label: "Query Lab", msg: "Open query lab" },
            { icon: Bot, label: "Agent Monitor", msg: "Open agent monitor" },
            { icon: Activity, label: "Performance", msg: "Show performance" },
            { icon: Palette, label: "Theme Studio", msg: "Open theme studio" },
            { icon: Flag, label: "Feature Flags", msg: "Open feature flags" },
        ];
    }
    return [
        { icon: BarChart3, label: "Sales Overview", msg: "Show me total sales orders" },
        { icon: Search, label: "Query Data", msg: "Open Query Studio" },
        { icon: FileText, label: "My Reports", msg: "Go to my reports" },
        { icon: Users, label: "Top Customers", msg: "Show me top 10 customers" },
        { icon: Package, label: "Inventory", msg: "How many materials are there?" },
        { icon: DollarSign, label: "Revenue", msg: "What is total revenue?" },
    ];
}

// ── Inspiration cards ────────────────────────────────────
const INSPIRATION_CARDS = [
    {
        icon: BarChart3, label: "Explore", sub: "your sales data",
        color: "#0083C9", prompt: "Show me total sales orders",
    },
    {
        icon: Users, label: "Analyze", sub: "customers & segments",
        color: "#7c3aed", prompt: "Top 10 customers by order value",
    },
    {
        icon: DollarSign, label: "Track", sub: "revenue & trends",
        color: "#10b981", prompt: "Revenue breakdown by month",
    },
];

// ── SpeechRecognition type ───────────────────────────────
const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

// ═══════════════════════════════════════════════════════════
// Main Component
// ═══════════════════════════════════════════════════════════
export default function HomeChatScreen() {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const {
        messages, loading, hasMessages, inlineView,
        sendMessage, clearChat, closeInline, rolePrefix,
    } = useHomeChat();

    const [input, setInput] = useState("");
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [placeholderIdx, setPlaceholderIdx] = useState(0);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // ── Voice state ──────────────────────────────────────
    const [voiceListening, setVoiceListening] = useState(false);
    const [wakeWordActive, setWakeWordActive] = useState(false);
    const [voiceTranscript, setVoiceTranscript] = useState("");
    const wakeRecRef = useRef<any>(null);
    const cmdRecRef = useRef<any>(null);
    const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // ★ REFS to avoid stale closures in SpeechRecognition callbacks
    const wakeActiveRef = useRef(false);
    const listeningRef = useRef(false);
    const sendMessageRef = useRef(sendMessage);
    useEffect(() => { sendMessageRef.current = sendMessage; }, [sendMessage]);

    const firstName = user?.first_name || "there";
    const role = user?.role || "User";
    const { greeting, subtitle } = getGreeting(firstName, role);
    const quickChips = getQuickChips(role);

    // ── Cycle placeholder text ───────────────────────────
    useEffect(() => {
        const interval = setInterval(() => {
            setPlaceholderIdx(prev => (prev + 1) % PLACEHOLDERS.length);
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    // ── Scroll to bottom on new messages ─────────────────
    useEffect(() => {
        if (hasMessages) {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, hasMessages]);

    // ── Focus input ──────────────────────────────────────
    useEffect(() => {
        if (!inlineView && !voiceListening) {
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [inlineView, hasMessages, voiceListening]);

    // ── Keyboard shortcuts ───────────────────────────────
    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === "/" && document.activeElement !== inputRef.current) {
                e.preventDefault();
                inputRef.current?.focus();
            }
            if (e.key === "Escape") {
                if (listeningRef.current) stopCommandListening();
                else if (inlineView) closeInline();
                else setInput("");
            }
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [inlineView, closeInline]);

    // ═══════════════════════════════════════════════════════
    // VOICE: "Gojo" Wake Word System (ref-based, no stale closures)
    // ═══════════════════════════════════════════════════════

    // Play beep sound
    const playBeep = useCallback((freq = 800, dur = 0.15) => {
        try {
            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.frequency.value = freq;
            gain.gain.value = 0.15;
            osc.start();
            osc.stop(ctx.currentTime + dur);
        } catch { /* no audio */ }
    }, []);

    // Start command listening (after wake word OR mic click)
    const startCommandListening = useCallback(() => {
        if (!SpeechRecognition) return;
        // Stop wake word listener while command is active
        if (wakeRecRef.current) {
            try { wakeRecRef.current.stop(); } catch { /**/ }
            wakeRecRef.current = null;
        }

        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = "en-US";
        let finalTranscript = "";

        rec.onresult = (event: any) => {
            let interim = "";
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const t = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += t + " ";
                } else {
                    interim = t;
                }
            }
            setVoiceTranscript((finalTranscript + interim).trim());

            // Auto-send after 1.5s of silence
            if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
            silenceTimerRef.current = setTimeout(() => {
                if (finalTranscript.trim()) rec.stop();
            }, 1500);
        };

        rec.onend = () => {
            listeningRef.current = false;
            setVoiceListening(false);
            const text = finalTranscript.trim();
            if (text) {
                sendMessageRef.current(text);
                setVoiceTranscript("");
            }
            cmdRecRef.current = null;
            // Restart wake word if it was active (read from ref!)
            if (wakeActiveRef.current) {
                setTimeout(() => startWakeLoop(), 600);
            }
        };

        rec.onerror = () => {
            listeningRef.current = false;
            setVoiceListening(false);
            cmdRecRef.current = null;
            if (wakeActiveRef.current) {
                setTimeout(() => startWakeLoop(), 600);
            }
        };

        try {
            rec.start();
            cmdRecRef.current = rec;
            listeningRef.current = true;
            setVoiceListening(true);
        } catch {
            listeningRef.current = false;
            setVoiceListening(false);
        }
    }, []);

    // The core wake word loop — creates a NEW recognition each time
    const startWakeLoop = useCallback(() => {
        if (!SpeechRecognition || !wakeActiveRef.current || listeningRef.current) return;

        // Clean up old instance
        if (wakeRecRef.current) {
            try { wakeRecRef.current.stop(); } catch { /**/ }
            wakeRecRef.current = null;
        }

        const rec = new SpeechRecognition();
        rec.continuous = false;          // ★ Use non-continuous (more reliable restart)
        rec.interimResults = true;
        rec.lang = "en-US";
        rec.maxAlternatives = 5;         // ★ Check multiple interpretations

        rec.onresult = (event: any) => {
            for (let i = 0; i < event.results.length; i++) {
                // Check ALL alternatives (not just best match)
                for (let alt = 0; alt < event.results[i].length; alt++) {
                    const t = event.results[i][alt].transcript.toLowerCase().trim();
                    console.log("[Gojo Wake] heard:", t);
                    if (
                        t.includes("gojo") ||
                        t.includes("go joe") ||
                        t.includes("go jo") ||
                        t.includes("gojou") ||
                        t.includes("goujou") ||
                        t.includes("gojoh") ||
                        t.includes("kojo") ||
                        t.includes("mojo") ||
                        t === "go" ||
                        t.includes("jojo")
                    ) {
                        console.log("[Gojo Wake] ✓ ACTIVATED!");
                        rec.stop();
                        wakeRecRef.current = null;
                        playBeep(800, 0.15);
                        setTimeout(() => playBeep(1200, 0.1), 180);
                        startCommandListening();
                        return;
                    }
                }
            }
        };

        rec.onerror = (event: any) => {
            if (event.error === "not-allowed" || event.error === "service-not-allowed") {
                console.log("[Gojo Wake] Microphone not allowed");
                wakeActiveRef.current = false;
                setWakeWordActive(false);
                return;
            }
            // For "no-speech", "aborted", "network" — just restart
            wakeRecRef.current = null;
            if (wakeActiveRef.current && !listeningRef.current) {
                setTimeout(() => startWakeLoop(), 300);
            }
        };

        rec.onend = () => {
            wakeRecRef.current = null;
            // ★ Always restart if wake word is still active and not in command mode
            if (wakeActiveRef.current && !listeningRef.current) {
                setTimeout(() => startWakeLoop(), 200);
            }
        };

        try {
            rec.start();
            wakeRecRef.current = rec;
        } catch (err) {
            console.log("[Gojo Wake] start failed:", err);
            wakeRecRef.current = null;
            // Retry
            if (wakeActiveRef.current) {
                setTimeout(() => startWakeLoop(), 1000);
            }
        }
    }, [playBeep, startCommandListening]);

    // Toggle wake word on/off
    const toggleWakeWord = useCallback(() => {
        if (wakeActiveRef.current) {
            // Stop
            wakeActiveRef.current = false;
            setWakeWordActive(false);
            if (wakeRecRef.current) {
                try { wakeRecRef.current.stop(); } catch { /**/ }
                wakeRecRef.current = null;
            }
        } else {
            // Start
            wakeActiveRef.current = true;
            setWakeWordActive(true);
            startWakeLoop();
        }
    }, [startWakeLoop]);

    const stopCommandListening = useCallback(() => {
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        if (cmdRecRef.current) {
            try { cmdRecRef.current.stop(); } catch { /**/ }
        }
    }, []);

    // Manual mic click
    const handleMicClick = useCallback(() => {
        if (listeningRef.current) {
            stopCommandListening();
        } else {
            playBeep(600, 0.1);
            startCommandListening();
        }
    }, [startCommandListening, stopCommandListening, playBeep]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            wakeActiveRef.current = false;
            listeningRef.current = false;
            if (wakeRecRef.current) try { wakeRecRef.current.stop(); } catch { /**/ }
            if (cmdRecRef.current) try { cmdRecRef.current.stop(); } catch { /**/ }
            if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        };
    }, []);

    // ═══════════════════════════════════════════════════════

    const handleSend = useCallback(() => {
        if (!input.trim() || loading) return;
        sendMessage(input);
        setInput("");
        if (inputRef.current) inputRef.current.style.height = "auto";
    }, [input, loading, sendMessage]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleChipClick = (text: string) => sendMessage(text);

    const handleLogout = async () => {
        await logout();
        navigate("/");
    };

    // ── RENDER ───────────────────────────────────────────

    return (
        <div style={{
            display: "flex",
            flexDirection: "column",
            height: "100vh",
            background: "#0a0a0a",
            color: "var(--text-primary)",
            overflow: "hidden",
            position: "relative",
        }}>
            {/* ══ VOICE LISTENING OVERLAY ═════════════════════ */}
            <AnimatePresence>
                {voiceListening && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{
                            position: "fixed", inset: 0, zIndex: 200,
                            background: "rgba(0,0,0,0.85)",
                            backdropFilter: "blur(10px)",
                            display: "flex", flexDirection: "column",
                            alignItems: "center", justifyContent: "center",
                            gap: 24,
                        }}
                        onClick={stopCommandListening}
                    >
                        {/* Pulsing mic ring */}
                        <motion.div
                            animate={{
                                boxShadow: [
                                    "0 0 0 0px rgba(0,131,201,0.4)",
                                    "0 0 0 30px rgba(0,131,201,0)",
                                ],
                            }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                            style={{
                                width: 100, height: 100, borderRadius: "50%",
                                background: "linear-gradient(135deg, #0083C9, #06b6d4)",
                                display: "flex", alignItems: "center", justifyContent: "center",
                            }}
                        >
                            <Mic size={40} color="#fff" />
                        </motion.div>

                        <div style={{ textAlign: "center" }}>
                            <div style={{
                                fontSize: "1.2rem", fontWeight: 700,
                                color: "#fff", marginBottom: 8,
                            }}>
                                Listening…
                            </div>
                            <div style={{
                                fontSize: "0.85rem", color: "rgba(255,255,255,0.5)",
                                marginBottom: 16,
                            }}>
                                Speak your command — auto-sends after silence
                            </div>
                        </div>

                        {/* Live transcript */}
                        {voiceTranscript && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                style={{
                                    background: "rgba(255,255,255,0.08)",
                                    border: "1px solid rgba(255,255,255,0.15)",
                                    borderRadius: 14,
                                    padding: "14px 28px",
                                    maxWidth: 500,
                                    fontSize: "1.1rem",
                                    color: "#fff",
                                    textAlign: "center",
                                    fontStyle: "italic",
                                }}
                            >
                                "{voiceTranscript}"
                            </motion.div>
                        )}

                        <button
                            onClick={stopCommandListening}
                            style={{
                                marginTop: 8,
                                background: "rgba(255,255,255,0.1)",
                                border: "1px solid rgba(255,255,255,0.2)",
                                borderRadius: 10,
                                padding: "8px 20px",
                                color: "#fff", fontSize: "0.82rem",
                                cursor: "pointer", fontFamily: "inherit",
                            }}
                        >
                            Cancel (Esc)
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ══ TOP BAR ═══════════════════════════════════ */}
            <header style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 20px",
                height: 52,
                borderBottom: "1px solid #1a1a1a",
                flexShrink: 0,
                background: "#0a0a0a",
                zIndex: 40,
            }}>
                {/* Left: hamburger + logo */}
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <button
                        onClick={() => setSidebarOpen(true)}
                        style={{
                            background: "none", border: "1px solid #1e1e1e",
                            borderRadius: 8, padding: "6px 8px",
                            cursor: "pointer", color: "var(--text-muted)",
                            display: "flex", alignItems: "center",
                            transition: "all 0.15s",
                        }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = "#333"; e.currentTarget.style.color = "var(--text-primary)"; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = "#1e1e1e"; e.currentTarget.style.color = "var(--text-muted)"; }}
                        title="Open navigation"
                    >
                        <Menu size={16} />
                    </button>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <img src="/taochi.svg" alt="TAI" style={{ height: 24, objectFit: "contain" }} />
                        <span style={{
                            fontSize: "0.84rem", fontWeight: 700,
                            color: "var(--text-muted)", letterSpacing: "0.02em",
                        }}>
                            Sales_AI
                        </span>
                    </div>
                </div>

                {/* Right: actions */}
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    {/* Wake word toggle */}
                    {SpeechRecognition && (
                        <button
                            onClick={toggleWakeWord}
                            style={{
                                ...topBtnStyle,
                                borderColor: wakeWordActive ? "rgba(0,131,201,0.5)" : "#1e1e1e",
                                color: wakeWordActive ? "#0083C9" : "var(--text-muted)",
                                gap: 4, fontSize: "0.68rem", fontWeight: 600,
                                padding: "4px 10px", fontFamily: "inherit",
                            }}
                            title={wakeWordActive ? 'Voice wake word active — say "Gojo"' : 'Enable "Gojo" voice wake word'}
                        >
                            {wakeWordActive ? <Volume2 size={13} /> : <MicOff size={13} />}
                            <span style={{ fontSize: "0.66rem" }}>
                                {wakeWordActive ? "Gojo ✓" : "Gojo"}
                            </span>
                        </button>
                    )}

                    {hasMessages && (
                        <button onClick={clearChat} style={topBtnStyle} title="Clear chat">
                            <Trash2 size={14} />
                        </button>
                    )}
                    <button onClick={toggleTheme} style={topBtnStyle} title="Toggle theme">
                        {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
                    </button>

                    {/* User pill */}
                    <div style={{ position: "relative" }}>
                        <button
                            onClick={() => setUserMenuOpen(!userMenuOpen)}
                            style={{
                                ...topBtnStyle,
                                padding: "4px 10px", gap: 6, fontSize: "0.76rem",
                                fontWeight: 600, fontFamily: "inherit",
                            }}
                        >
                            <div style={{
                                width: 22, height: 22, borderRadius: 6,
                                background: "rgba(0,131,201,0.15)",
                                border: "1px solid rgba(0,131,201,0.3)",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                fontSize: "0.68rem", fontWeight: 800, color: "#0083C9",
                            }}>
                                {firstName[0]?.toUpperCase()}
                            </div>
                            {firstName}
                        </button>
                        {userMenuOpen && (
                            <>
                                <div
                                    style={{ position: "fixed", inset: 0, zIndex: 99 }}
                                    onClick={() => setUserMenuOpen(false)}
                                />
                                <div style={{
                                    position: "absolute", top: "100%", right: 0, marginTop: 4,
                                    background: "#111", border: "1px solid #222",
                                    borderRadius: 10, padding: 6, minWidth: 160,
                                    zIndex: 100,
                                    boxShadow: "0 12px 40px rgba(0,0,0,0.5)",
                                }}>
                                    <div style={{
                                        padding: "8px 12px", fontSize: "0.72rem",
                                        color: "var(--text-muted)", borderBottom: "1px solid #1e1e1e",
                                        marginBottom: 4,
                                    }}>
                                        {user?.username} · {role}
                                    </div>
                                    <button onClick={handleLogout} style={menuItemStyle}>
                                        Sign Out
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </header>

            {/* ══ SIDEBAR OVERLAY ════════════════════════════ */}
            <AnimatePresence>
                {sidebarOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSidebarOpen(false)}
                            style={{
                                position: "fixed", inset: 0,
                                background: "rgba(0,0,0,0.6)",
                                zIndex: 90,
                                backdropFilter: "blur(4px)",
                            }}
                        />
                        <motion.div
                            initial={{ x: "-100%" }}
                            animate={{ x: 0 }}
                            exit={{ x: "-100%" }}
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            style={{
                                position: "fixed",
                                top: 0, left: 0, bottom: 0,
                                width: "var(--sidebar-width, 240px)",
                                zIndex: 100,
                                boxShadow: "4px 0 24px rgba(0,0,0,0.4)",
                            }}
                        >
                            <AppSidebar currentPath={`/${rolePrefix}/home`} />
                            <button
                                onClick={() => setSidebarOpen(false)}
                                style={{
                                    position: "absolute", top: 12, right: -40,
                                    width: 32, height: 32, borderRadius: "50%",
                                    background: "#111", border: "1px solid #333",
                                    color: "#fff", cursor: "pointer",
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                }}
                            >
                                <X size={14} />
                            </button>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* ══ MAIN CONTENT ═══════════════════════════════ */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
                <AnimatePresence mode="wait">
                    {inlineView ? (
                        <InlinePageView
                            key="inline"
                            pageSlug={inlineView}
                            onClose={closeInline}
                        />
                    ) : !hasMessages ? (
                        /* ── Welcome State ── */
                        <motion.div
                            key="welcome"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.35 }}
                            style={{
                                flex: 1,
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                padding: "40px 24px 100px",
                                overflow: "auto",
                            }}
                        >
                            {/* TAI Logo */}
                            <motion.div
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ delay: 0.05, type: "spring", stiffness: 200 }}
                                style={{ marginBottom: 24 }}
                            >
                                <div style={{
                                    width: 72, height: 72, borderRadius: 20,
                                    background: "#111",
                                    border: "1px solid #1e1e1e",
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    overflow: "hidden",
                                }}>
                                    <img
                                        src="/taochi.svg"
                                        alt="TAI"
                                        style={{ width: 48, height: 48, objectFit: "contain" }}
                                    />
                                </div>
                            </motion.div>

                            {/* Greeting */}
                            <motion.h1
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                style={{
                                    fontSize: "clamp(1.5rem, 3vw, 2rem)",
                                    fontWeight: 700,
                                    color: "var(--text-primary)",
                                    textAlign: "center",
                                    marginBottom: 6,
                                    letterSpacing: "-0.03em",
                                    fontFamily: "var(--font-heading)",
                                }}
                            >
                                {greeting}
                            </motion.h1>

                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.15 }}
                                style={{
                                    color: "var(--text-muted)",
                                    fontSize: "0.95rem",
                                    textAlign: "center",
                                    marginBottom: 32,
                                }}
                            >
                                {subtitle}
                            </motion.p>

                            {/* Quick action chips */}
                            <motion.div
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                style={{
                                    display: "flex", gap: 8, flexWrap: "wrap",
                                    justifyContent: "center", marginBottom: 36,
                                    maxWidth: 580,
                                }}
                            >
                                {quickChips.map(chip => (
                                    <button
                                        key={chip.label}
                                        onClick={() => handleChipClick(chip.msg)}
                                        style={{
                                            background: "#111",
                                            border: "1px solid #1e1e1e",
                                            borderRadius: 20,
                                            padding: "7px 16px",
                                            fontSize: "0.78rem",
                                            color: "var(--text-secondary)",
                                            cursor: "pointer",
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 6,
                                            fontFamily: "inherit",
                                            transition: "all 0.15s",
                                        }}
                                        onMouseEnter={e => {
                                            e.currentTarget.style.borderColor = "#333";
                                            e.currentTarget.style.color = "var(--text-primary)";
                                            e.currentTarget.style.background = "#161616";
                                        }}
                                        onMouseLeave={e => {
                                            e.currentTarget.style.borderColor = "#1e1e1e";
                                            e.currentTarget.style.color = "var(--text-secondary)";
                                            e.currentTarget.style.background = "#111";
                                        }}
                                    >
                                        <chip.icon size={13} />
                                        {chip.label}
                                    </button>
                                ))}
                            </motion.div>

                            {/* Inspiration cards */}
                            <motion.div
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: "repeat(3, 1fr)",
                                    gap: 12,
                                    maxWidth: 580,
                                    width: "100%",
                                }}
                            >
                                {INSPIRATION_CARDS.map(card => (
                                    <button
                                        key={card.label}
                                        onClick={() => handleChipClick(card.prompt)}
                                        style={{
                                            background: "#111",
                                            border: "1px solid #1e1e1e",
                                            borderRadius: 14,
                                            padding: "20px 16px",
                                            cursor: "pointer",
                                            textAlign: "left",
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: 10,
                                            transition: "all 0.2s",
                                            position: "relative",
                                            overflow: "hidden",
                                        }}
                                        onMouseEnter={e => {
                                            e.currentTarget.style.borderColor = card.color + "40";
                                            e.currentTarget.style.transform = "translateY(-2px)";
                                        }}
                                        onMouseLeave={e => {
                                            e.currentTarget.style.borderColor = "#1e1e1e";
                                            e.currentTarget.style.transform = "none";
                                        }}
                                    >
                                        <card.icon size={20} style={{ color: card.color }} />
                                        <div>
                                            <div style={{
                                                fontWeight: 700, fontSize: "0.85rem",
                                                color: "var(--text-primary)", marginBottom: 2,
                                            }}>
                                                {card.label}
                                            </div>
                                            <div style={{
                                                fontSize: "0.72rem", color: "var(--text-muted)",
                                                lineHeight: 1.4,
                                            }}>
                                                {card.sub}
                                            </div>
                                        </div>
                                        <div style={{
                                            fontSize: "0.68rem", color: card.color,
                                            fontStyle: "italic", opacity: 0.7,
                                        }}>
                                            "{card.prompt}"
                                        </div>
                                        <ChevronRight
                                            size={12}
                                            style={{
                                                position: "absolute", right: 10, top: 16,
                                                color: "var(--text-muted)", opacity: 0.3,
                                            }}
                                        />
                                    </button>
                                ))}
                            </motion.div>

                            {/* Wake word hint */}
                            {SpeechRecognition && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.5 }}
                                    style={{
                                        marginTop: 28,
                                        display: "flex", alignItems: "center", gap: 6,
                                        fontSize: "0.74rem", color: "#444",
                                    }}
                                >
                                    <Mic size={12} />
                                    Say <strong style={{ color: "#0083C9" }}>"Gojo"</strong> to use voice — enable it in the top bar
                                </motion.div>
                            )}
                        </motion.div>
                    ) : (
                        /* ── Chat Messages ── */
                        <motion.div
                            key="chat"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}
                        >
                            <MessageList
                                messages={messages}
                                firstName={firstName}
                                rolePrefix={rolePrefix}
                                onChipClick={handleChipClick}
                                messagesEndRef={messagesEndRef}
                            />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* ══ FIXED BOTTOM INPUT BAR ═════════════════════ */}
            {!inlineView && (
                <div style={{
                    borderTop: "1px solid #1a1a1a",
                    background: "#0a0a0a",
                    padding: "14px 20px 18px",
                    flexShrink: 0,
                }}>
                    <div style={{ maxWidth: 780, margin: "0 auto" }}>
                        {hasMessages && (
                            <div style={{ marginBottom: 8, display: "flex", justifyContent: "center" }}>
                                <button
                                    onClick={clearChat}
                                    style={{
                                        background: "none", border: "1px solid #1e1e1e",
                                        borderRadius: 6, padding: "3px 10px",
                                        color: "var(--text-muted)", fontSize: "0.68rem",
                                        cursor: "pointer", display: "flex",
                                        alignItems: "center", gap: 4,
                                        fontFamily: "inherit", transition: "all 0.15s",
                                    }}
                                    onMouseEnter={e => { e.currentTarget.style.borderColor = "#333"; }}
                                    onMouseLeave={e => { e.currentTarget.style.borderColor = "#1e1e1e"; }}
                                >
                                    <RefreshCw size={10} /> New conversation
                                </button>
                            </div>
                        )}

                        {/* Input container */}
                        <div style={{
                            background: "#111",
                            border: "1px solid #1e1e1e",
                            borderRadius: 16,
                            padding: "12px 16px",
                            display: "flex",
                            alignItems: "flex-end",
                            gap: 10,
                            transition: "border-color 0.2s",
                            boxShadow: "0 -2px 20px rgba(0,0,0,0.3)",
                        }}>
                            {/* Logo icon */}
                            <img src="/taochi.svg" alt="TAI" style={{
                                width: 18, height: 18, objectFit: "contain",
                                flexShrink: 0, marginBottom: 3, opacity: 0.4,
                            }} />

                            {/* Textarea */}
                            <textarea
                                ref={inputRef}
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder={PLACEHOLDERS[placeholderIdx]}
                                rows={1}
                                style={{
                                    flex: 1,
                                    background: "none",
                                    border: "none",
                                    outline: "none",
                                    resize: "none",
                                    fontSize: "0.92rem",
                                    color: "var(--text-primary)",
                                    fontFamily: "inherit",
                                    lineHeight: 1.5,
                                    maxHeight: 144,
                                    overflowY: "auto",
                                }}
                                onInput={e => {
                                    const t = e.currentTarget;
                                    t.style.height = "auto";
                                    t.style.height = Math.min(t.scrollHeight, 144) + "px";
                                }}
                                disabled={loading}
                            />

                            {/* Mic button */}
                            {SpeechRecognition && (
                                <button
                                    onClick={handleMicClick}
                                    style={{
                                        background: voiceListening ? "rgba(0,131,201,0.15)" : "none",
                                        border: voiceListening ? "1px solid rgba(0,131,201,0.4)" : "none",
                                        borderRadius: 8,
                                        color: voiceListening ? "#0083C9" : "#444",
                                        cursor: "pointer",
                                        padding: 4, marginBottom: 1,
                                        display: "flex", alignItems: "center",
                                        transition: "all 0.15s",
                                    }}
                                    title="Click to speak or say 'Gojo'"
                                >
                                    <Mic size={16} />
                                </button>
                            )}

                            {/* Model badge */}
                            <div style={{
                                fontSize: "0.62rem", color: "#444",
                                whiteSpace: "nowrap", marginBottom: 4,
                                padding: "2px 8px",
                                background: "#0d0d0d",
                                borderRadius: 10,
                                border: "1px solid #1a1a1a",
                                fontWeight: 600,
                            }}>
                                Nova
                            </div>

                            {/* Send button */}
                            <button
                                onClick={handleSend}
                                disabled={!input.trim() || loading}
                                style={{
                                    width: 32, height: 32,
                                    borderRadius: "50%",
                                    background: input.trim() ? "var(--text-primary)" : "#1a1a1a",
                                    border: "none",
                                    cursor: input.trim() ? "pointer" : "default",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    color: input.trim() ? "#0a0a0a" : "#333",
                                    transition: "all 0.15s",
                                    flexShrink: 0,
                                }}
                            >
                                {loading ? (
                                    <div className="spinner" style={{
                                        width: 14, height: 14, borderWidth: 2,
                                        borderTopColor: "var(--text-primary)",
                                    }} />
                                ) : (
                                    <ArrowUp size={16} />
                                )}
                            </button>
                        </div>

                        {/* Bottom hints */}
                        <div style={{
                            display: "flex", gap: 16, marginTop: 8,
                            justifyContent: "center", flexWrap: "wrap",
                        }}>
                            {[
                                { icon: <Brain size={10} />, text: "AI-powered SAP queries" },
                                { icon: <Zap size={10} />, text: "Natural language navigation" },
                                { icon: <Mic size={10} />, text: wakeWordActive ? '"Gojo" active 🟢' : "Enter to send · Shift+Enter for new line" },
                            ].map(h => (
                                <div key={h.text} style={{
                                    display: "flex", alignItems: "center", gap: 4,
                                    fontSize: "0.64rem", color: wakeWordActive && h.text.includes("Gojo") ? "#0083C9" : "#333",
                                }}>
                                    {h.icon} {h.text}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// ── Shared styles ────────────────────────────────────────

const topBtnStyle: React.CSSProperties = {
    background: "none",
    border: "1px solid #1e1e1e",
    borderRadius: 8,
    padding: "5px 8px",
    cursor: "pointer",
    color: "var(--text-muted)",
    display: "flex",
    alignItems: "center",
    transition: "all 0.15s",
    fontFamily: "inherit",
};

const menuItemStyle: React.CSSProperties = {
    width: "100%",
    background: "none",
    border: "none",
    padding: "8px 12px",
    fontSize: "0.78rem",
    color: "var(--text-secondary)",
    cursor: "pointer",
    textAlign: "left",
    borderRadius: 6,
    fontFamily: "inherit",
};
