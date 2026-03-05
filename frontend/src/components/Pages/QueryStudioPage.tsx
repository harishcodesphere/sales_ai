/* ═══════════════════════════════════════════════════
   QueryStudioPage — AI-powered natural language queries
   Layout: Results (Left) | Chat Input (Right)
   ═══════════════════════════════════════════════════ */

import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
    Sparkles,
    Download,
    Brain,
    Zap,
    Activity,
    Terminal,
    ArrowRight,
    Database,
    Mic,
    MicOff,
    Volume2,
    VolumeX,
} from "lucide-react";
import ChartTabs from "../Charts/ChartTabs";
import DynamicChart from "../Charts/DynamicChart";
import PayloadViewer from "./PayloadViewer";
import { sendChatMessage, fetchSuggestions } from "../../api/client";
import type { ChatResponse } from "../../types";

// ── Palette ─────────────────────────────────────
const E = "#10b981"; // emerald
const C = "#06b6d4"; // cyan
const V = "#7c3aed"; // violet
const A = "#f59e0b"; // amber
const R = "#f43f5e"; // rose

const TYPING_EXAMPLES = [
    "How many sales orders are there?",
    "Show top 10 customers by order value",
    "What is total revenue this quarter?",
    "List all open purchase orders",
    "Show me materials by type",
];

// ── Neural Orb Component ────────────────────────
function NeuralOrb() {
    return (
        <div style={{ position: "relative", width: 140, height: 140, marginBottom: 32 }}>
            <div className="animate-pulse" style={{ position: "absolute", inset: "-20px", background: `radial-gradient(circle, ${C}30 0%, transparent 70%)`, filter: "blur(20px)" }} />
            <div className="animate-float" style={{
                width: "100%", height: "100%", borderRadius: "50%",
                background: `radial-gradient(circle at 30% 30%, ${V}, ${C})`,
                boxShadow: `0 0 40px ${C}60, inset 0 0 20px rgba(255,255,255,0.4)`,
                display: "flex", alignItems: "center", justifyContent: "center",
                border: "2px solid rgba(255,255,255,0.1)"
            }}>
                <Brain size={60} color="#fff" style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.3))" }} />
            </div>
            <div style={{ position: "absolute", bottom: -10, left: "50%", transform: "translateX(-50%)", width: 80, height: 4, background: "rgba(0,0,0,0.4)", filter: "blur(4px)", borderRadius: "50%" }} />
        </div>
    );
}

export default function QueryStudioPage() {
    const { t } = useTranslation();

    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(false);
    const [response, setResponse] = useState<ChatResponse | null>(null);
    const [queryError, setQueryError] = useState<string | null>(null);
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [chartType, setChartType] = useState("bar");
    const [placeholderIdx, setPlaceholderIdx] = useState(0);
    const [typingText, setTypingText] = useState("");
    const inputRef = useRef<HTMLInputElement>(null);

    // Conversational memory
    const [convId, setConvId] = useState<string | undefined>(undefined);
    const [chatHistory, setChatHistory] = useState<Record<string, unknown>[]>([]);

    // Voice state
    const [isListening, setIsListening] = useState(false);
    const [voiceOutputEnabled, setVoiceOutputEnabled] = useState(() => {
        const saved = localStorage.getItem("tai_voice_output");
        return saved !== null ? JSON.parse(saved) : true;
    });
    const recognitionRef = useRef<any>(null);
    const synthRef = useRef(window.speechSynthesis);

    // Language state
    const [language, setLanguage] = useState(() => localStorage.getItem("tai_language") || "en-US");

    useEffect(() => {
        const handleLangChange = () => setLanguage(localStorage.getItem("tai_language") || "en-US");
        window.addEventListener("tai_language_changed", handleLangChange);
        return () => window.removeEventListener("tai_language_changed", handleLangChange);
    }, []);

    // Voice: speak text aloud
    const speakText = (text: string) => {
        if (!voiceOutputEnabled || !synthRef.current) return;
        synthRef.current.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = language;
        const savedSpeed = localStorage.getItem("tai_voice_speed");
        utterance.rate = savedSpeed ? parseFloat(savedSpeed) : 1.0;
        utterance.pitch = 1.0;

        const voices = synthRef.current.getVoices();
        const savedTone = localStorage.getItem("tai_voice_tone") || "female";
        const shortLang = language.split("-")[0];

        // Try to find a voice that matches both language and tone (or at least language)
        let preferred = voices.find(v => v.lang.startsWith(shortLang) && (
            savedTone === "female"
                ? (v.name.toLowerCase().includes("female") || v.name.toLowerCase().includes("zira") || v.name.toLowerCase().includes("samantha"))
                : (v.name.toLowerCase().includes("male") || v.name.toLowerCase().includes("david") || v.name.toLowerCase().includes("alex"))
        ));

        if (!preferred) preferred = voices.find(v => v.lang.startsWith(shortLang)); // Fallback strictly by language

        if (preferred) utterance.voice = preferred;
        synthRef.current.speak(utterance);
    };

    // Voice: start listening
    const startListening = () => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) { alert("Your browser doesn't support Speech Recognition. Please use Chrome."); return; }
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = language;
        recognition.onresult = (event: any) => {
            const transcript = Array.from(event.results).map((r: any) => r[0].transcript).join("");
            setQuery(transcript);
        };
        recognition.onend = () => setIsListening(false);
        recognition.onerror = () => setIsListening(false);
        recognition.start();
        recognitionRef.current = recognition;
        setIsListening(true);
    };

    const stopListening = () => {
        if (recognitionRef.current) { recognitionRef.current.stop(); }
        setIsListening(false);
    };

    // Typing animation
    useEffect(() => {
        const target = TYPING_EXAMPLES[placeholderIdx];
        let charIdx = 0;
        let deleting = false;
        let timeout: ReturnType<typeof setTimeout>;

        const tick = () => {
            if (!deleting) {
                setTypingText(target.slice(0, charIdx + 1));
                charIdx++;
                if (charIdx >= target.length) {
                    timeout = setTimeout(() => {
                        deleting = true;
                        tick();
                    }, 2000);
                    return;
                }
                timeout = setTimeout(tick, 50 + Math.random() * 40);
            } else {
                setTypingText(target.slice(0, charIdx));
                charIdx--;
                if (charIdx <= 0) {
                    setPlaceholderIdx((prev) => (prev + 1) % TYPING_EXAMPLES.length);
                    return;
                }
                timeout = setTimeout(tick, 25);
            }
        };

        timeout = setTimeout(tick, 500);
        return () => clearTimeout(timeout);
    }, [placeholderIdx]);

    // Load suggestions
    useEffect(() => {
        fetchSuggestions()
            .then((r) => setSuggestions(r.suggestions))
            .catch(() => { });
    }, []);

    const handleSubmit = async (forcedQuery?: string) => {
        let q = forcedQuery || query;
        if (!q.trim() || loading) return;

        setLoading(true);
        setResponse(null);
        setQueryError(null);

        // Inject language instruction if not English
        if (language !== "en-US") {
            const LANG_MAP: Record<string, string> = {
                "ta-IN": "Tamil", "de-DE": "German", "hi-IN": "Hindi", "ja-JP": "Japanese"
            };
            const langName = LANG_MAP[language];
            if (langName && !q.includes(`[Respond entirely in ${langName}]`)) {
                q += `\n\n[Respond entirely in ${langName}]`;
            }
        }

        try {
            const res = await sendChatMessage(q.trim(), convId, chatHistory);
            setConvId(res.conversation_id);
            setChatHistory(prev => [
                ...prev,
                { role: "user", content: q.trim() },
                { role: "assistant", content: res.headline || res.chat_response || "SQL executed" }
            ]);
            setResponse(res);
            if (res.suggested_viz) setChartType(res.suggested_viz);
            // Voice output: speak the AI response aloud
            const toSpeak = res.chat_response || `${res.headline || ""}. ${res.full_answer || ""}`;
            if (toSpeak.trim()) speakText(toSpeak);
            setQuery(""); // Clear input after success
        } catch (err: unknown) {
            setResponse(null);
            setQueryError(err instanceof Error ? err.message : "Request failed");
        } finally {
            setLoading(false);
        }
    };


    const exportCSV = () => {
        if (!response?.sql_rows || !response.sql_columns) return;
        const header = response.sql_columns.join(",");
        const rows = response.sql_rows.map((r) =>
            response.sql_columns!.map((c) => `"${String(r[c] ?? "")}"`).join(",")
        );
        const csv = [header, ...rows].join("\n");
        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "query_results.csv";
        a.click();
        URL.revokeObjectURL(url);
    };

    const getFlattenedResults = () => {
        if (!response?.sql_rows) return { columns: [], rows: [] };

        const baseColumns = response.sql_columns || [];
        const rows = response.sql_rows;

        // Find columns that contain JSON/Payload
        const payloadCol = baseColumns.find(c => c.toLowerCase() === "payload");

        if (!payloadCol) return { columns: baseColumns, rows };

        // Extract all unique keys from payloads
        const payloadKeys = new Set<string>();
        rows.forEach(row => {
            try {
                const p = typeof row[payloadCol] === 'string' ? JSON.parse(row[payloadCol] as string) : row[payloadCol];
                if (p && typeof p === 'object') {
                    Object.keys(p).forEach(k => payloadKeys.add(k));
                }
            } catch (e) { /* ignore */ }
        });

        const newCols = baseColumns.filter(c => c !== payloadCol);
        const flattenedCols = [...newCols, ...Array.from(payloadKeys)];

        const flattenedRows = rows.map(row => {
            const newRow = { ...row };
            try {
                const p = typeof row[payloadCol] === 'string' ? JSON.parse(row[payloadCol] as string) : row[payloadCol];
                if (p && typeof p === 'object') {
                    Object.assign(newRow, p);
                }
            } catch (e) { /* ignore */ }
            return newRow;
        });

        return { columns: flattenedCols, rows: flattenedRows };
    };

    const { columns: displayCols, rows: displayRows } = getFlattenedResults();

    return (
        <div style={{ display: "flex", gap: "24px", alignItems: "flex-start", minHeight: "calc(100vh - 120px)", maxWidth: "100%", paddingBottom: "100px", position: "relative" }}>

            {/* Ambient Background Glows */}
            <div style={{ position: "fixed", top: "10%", left: "5%", width: 600, height: 600, background: C, filter: "blur(200px)", opacity: 0.05, pointerEvents: "none", zIndex: 0 }} />
            <div style={{ position: "fixed", bottom: "10%", right: "5%", width: 600, height: 600, background: V, filter: "blur(200px)", opacity: 0.05, pointerEvents: "none", zIndex: 0 }} />

            {/* Left Column — Results (Fills space) */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "24px", minWidth: 0, position: "relative", zIndex: 1 }}>
                {loading && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="card glass"
                        style={{ padding: "60px 40px", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "20px" }}
                    >
                        <div className="spinner" style={{ width: 40, height: 40, borderTopColor: C }} />
                        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                            <div style={{ color: "var(--text-primary)", fontWeight: 800, fontSize: "1.1rem" }}>Synthesizing Intelligence…</div>
                            <div style={{ color: "var(--text-muted)", fontSize: "0.85rem", maxWidth: 300, margin: "0 auto" }}>Parsing natural language and constructing SAP-secure query structures.</div>
                        </div>
                    </motion.div>
                )}

                {queryError && (
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="card glass" style={{ border: `1px solid ${R}40`, background: `${R}05`, color: R, padding: 20, display: "flex", gap: 12 }}>
                        <Zap size={20} />
                        <div>
                            <p style={{ fontWeight: 800, fontSize: "0.9rem" }}>Query Engine Error</p>
                            <p style={{ fontSize: "0.85rem", opacity: 0.8, marginTop: 4 }}>{queryError}</p>
                        </div>
                    </motion.div>
                )}

                {!loading && !response && !queryError && (
                    <div style={{ padding: "120px 40px", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }} className="animate-fade-in">
                        <NeuralOrb />
                        <h2 style={{ fontSize: "2rem", fontWeight: 900, marginBottom: 12, letterSpacing: "-0.04em" }}>{t("Neural Query Core")}</h2>
                        <p style={{ color: "var(--text-muted)", fontSize: "1.1rem", maxWidth: 400, margin: "0 auto", lineHeight: 1.6 }}>
                            The workspace is ready. Ask any question about your <strong style={{ color: C }}>{t("SAP S/4HANA")}</strong> data to begin analysis.
                        </p>
                    </div>
                )}

                <AnimatePresence>
                    {response && !loading && (
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                            {/* Answer Card */}
                            <div className="card glass" style={{ padding: "32px", position: "relative", overflow: "hidden" }}>
                                <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: 3, background: `linear-gradient(90deg, ${C}, ${V})` }} />

                                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: "24px" }}>
                                    <div className="animate-pulse" style={{ width: 10, height: 10, borderRadius: "50%", background: E, boxShadow: `0 0 10px ${E}` }} />
                                    <span style={{ fontWeight: 800, fontSize: "0.75rem", color: V, letterSpacing: "0.15em", textTransform: "uppercase" }}>Intelligence Stream</span>
                                </div>

                                {response.headline && <h2 style={{ fontFamily: "var(--font-heading)", fontSize: "1.5rem", fontWeight: 900, color: "var(--text-primary)", marginBottom: "14px", letterSpacing: "-0.02em" }}>{response.headline}</h2>}
                                {response.full_answer && <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", lineHeight: 1.7, marginBottom: "20px" }}>{response.full_answer}</p>}
                                {response.chat_response && !response.headline && <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", lineHeight: 1.7, marginBottom: "20px" }}>{response.chat_response}</p>}

                                {response.key_insights.length > 0 && (
                                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 24 }}>
                                        {response.key_insights.map((insight, i) => (
                                            <div key={i} style={{
                                                display: "flex", gap: "10px", padding: "14px",
                                                background: "rgba(255,255,255,0.02)", borderRadius: 12, border: "1px solid var(--border)",
                                                fontSize: "0.82rem", color: "var(--text-secondary)", lineHeight: 1.5
                                            }}>
                                                <div style={{ padding: 4, background: `${C}15`, borderRadius: "50%", height: 20, width: 20, display: "flex", alignItems: "center", justifyContent: "center" }}>
                                                    <Zap size={12} color={C} />
                                                </div>
                                                {insight}
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", borderTop: "1px solid var(--border)", paddingTop: 20 }}>
                                    {response.sql_execution_ms > 0 && (
                                        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.7rem", color: C, fontWeight: 700, background: `${C}10`, padding: "4px 10px", borderRadius: 6 }}>
                                            <Activity size={12} /> {response.sql_execution_ms.toFixed(0)}MS LATENCY
                                        </div>
                                    )}
                                    {response.sql_row_count > 0 && (
                                        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.7rem", color: E, fontWeight: 700, background: `${E}10`, padding: "4px 10px", borderRadius: 6 }}>
                                            <Database size={12} /> {response.sql_row_count.toLocaleString()} ENTRIES
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Visualization */}
                            {response.sql_rows && response.sql_rows.length > 0 && (
                                <div className="card glass" style={{ padding: "0", overflow: "hidden" }}>
                                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 24px", borderBottom: "1px solid var(--border)" }}>
                                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                            <div style={{ width: 8, height: 8, borderRadius: "50%", background: C }} />
                                            <span style={{ fontSize: "0.8rem", fontWeight: 800, color: "var(--text-primary)" }}>Data Visualization Laboratory</span>
                                        </div>
                                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                            <ChartTabs active={chartType} onChange={setChartType} />
                                            <button className="btn-ghost" style={{ fontSize: '0.75rem', height: 32 }} onClick={exportCSV}><Download size={14} /> CSV</button>
                                        </div>
                                    </div>

                                    <div style={{ padding: 24 }}>
                                        {chartType === "table" ? (
                                            <div style={{ overflowX: "auto", maxHeight: "400px" }}>
                                                <table className="data-table" style={{ fontSize: '0.8rem' }}>
                                                    <thead>
                                                        <tr>{displayCols.map(col => <th key={col}>{col}</th>)}</tr>
                                                    </thead>
                                                    <tbody>
                                                        {displayRows.slice(0, 50).map((row, i) => (
                                                            <tr key={i}>
                                                                {displayCols.map(col => {
                                                                    const isPayload = col.toLowerCase() === "payload";
                                                                    return (
                                                                        <td key={col} data-col={col}>
                                                                            {isPayload ? (
                                                                                <PayloadViewer data={row[col]} />
                                                                            ) : (
                                                                                row[col] === null || row[col] === undefined ?
                                                                                    <span style={{ color: "rgba(255,255,255,0.2)", fontSize: "0.7rem", fontStyle: "italic" }}>null</span> :
                                                                                    String(row[col])
                                                                            )}
                                                                        </td>
                                                                    );
                                                                })}
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        ) : (
                                            <div style={{ height: "400px" }} className="animate-fade-in">
                                                <DynamicChart
                                                    type={chartType}
                                                    data={response.sql_rows}
                                                    columns={response.sql_columns || []}
                                                    xAxis={response.viz_x_axis || undefined}
                                                    yAxis={response.viz_y_axis || undefined}
                                                    title={response.viz_title || undefined}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Right Column — Command Sidebar */}
            <div style={{ width: "320px", flexShrink: 0, position: "sticky", top: "24px", zIndex: 1, paddingBottom: 24 }}>
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                    <div className="card glass" style={{ padding: "24px", minHeight: "calc(100vh - 160px)", display: "flex", flexDirection: "column" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "32px" }}>
                            <div style={{ width: 40, height: 40, borderRadius: 12, background: `${C}20`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                                <Terminal size={22} color={C} />
                            </div>
                            <div style={{ display: "flex", flexDirection: "column" }}>
                                <span style={{ fontWeight: 900, fontSize: "1.1rem", letterSpacing: "-0.02em" }}>Query Studio</span>
                                <span style={{ fontSize: "0.6rem", color: C, fontWeight: 800 }}>{t("SAP ANALYTICS AGENT")}</span>
                            </div>
                        </div>

                        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "20px" }}>
                            <div style={{ position: "relative" }}>
                                <textarea
                                    ref={inputRef as any}
                                    className="glass"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), handleSubmit())}
                                    placeholder={typingText + " _"}
                                    style={{
                                        width: "100%",
                                        height: "160px",
                                        padding: "18px",
                                        fontSize: "0.95rem",
                                        borderRadius: "var(--radius-lg)",
                                        background: "#00000080",
                                        border: "1px solid var(--border)",
                                        color: "var(--text-primary)",
                                        resize: "none",
                                        fontFamily: "var(--font-code)",
                                        lineHeight: 1.6
                                    }}
                                />
                                <div style={{ position: "absolute", right: 12, bottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
                                    <span style={{ fontSize: "0.6rem", color: "var(--text-muted)", fontFamily: "var(--font-code)" }}>{t("SHIFT+ENTER FOR MULTILINE")}</span>
                                </div>
                            </div>

                            {/* Voice Controls Row */}
                            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                                {/* Mic Button */}
                                <button
                                    onClick={isListening ? stopListening : startListening}
                                    style={{
                                        width: 44, height: 44, borderRadius: 12,
                                        border: `1px solid ${isListening ? "#ef4444" : "var(--border)"}`,
                                        background: isListening ? "rgba(239,68,68,0.15)" : "rgba(255,255,255,0.03)",
                                        color: isListening ? "#ef4444" : "var(--text-secondary)",
                                        cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                                        transition: "all 0.2s",
                                        animation: isListening ? "pulse-mic 1.5s ease-in-out infinite" : "none",
                                        flexShrink: 0
                                    }}
                                    title={isListening ? "Stop listening" : "Voice input"}
                                >
                                    {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                                </button>

                                {/* Voice Output Toggle */}
                                <button
                                    onClick={() => { const next = !voiceOutputEnabled; setVoiceOutputEnabled(next); localStorage.setItem("tai_voice_output", JSON.stringify(next)); if (!next) synthRef.current.cancel(); }}
                                    style={{
                                        width: 44, height: 44, borderRadius: 12,
                                        border: `1px solid ${voiceOutputEnabled ? C + "40" : "var(--border)"}`,
                                        background: voiceOutputEnabled ? `${C}10` : "rgba(255,255,255,0.03)",
                                        color: voiceOutputEnabled ? C : "var(--text-muted)",
                                        cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                                        transition: "all 0.2s", flexShrink: 0
                                    }}
                                    title={voiceOutputEnabled ? "Disable voice reply" : "Enable voice reply"}
                                >
                                    {voiceOutputEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
                                </button>

                                {isListening && (
                                    <span style={{ fontSize: "0.7rem", color: "#ef4444", fontWeight: 800, animation: "pulse-mic 1s ease-in-out infinite" }}>● LISTENING...</span>
                                )}
                            </div>

                            <button
                                className="btn-primary"
                                onClick={() => handleSubmit()}
                                disabled={loading}
                                style={{
                                    width: "100%", height: 50, borderRadius: "var(--radius-lg)",
                                    background: `linear-gradient(135deg, ${C}, ${V})`, border: "none",
                                    fontWeight: 900, fontSize: "0.95rem", boxShadow: `0 8px 16px ${C}30`
                                }}
                            >
                                {loading ? <div className="spinner" style={{ borderTopColor: "white" }} /> : <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Sparkles size={18} /> TAI</div>}
                            </button>

                            {/* Suggestions */}
                            {suggestions.length > 0 && (
                                <div style={{ marginTop: "12px" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                                        <div style={{ width: 4, height: 4, background: A, borderRadius: "50%" }} />
                                        <span style={{ fontSize: "0.7rem", color: A, textTransform: "uppercase", fontWeight: 800, letterSpacing: "0.1em" }}>{t("Smart Scenarios")}</span>
                                    </div>
                                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                                        {suggestions.slice(0, 4).map((s) => (
                                            <button
                                                key={s} className="nav-item"
                                                onClick={() => handleSubmit(s)}
                                                style={{
                                                    padding: "12px 14px", textAlign: "left", fontSize: "0.78rem",
                                                    borderRadius: "12px", background: "rgba(255,255,255,0.01)", border: "1px solid var(--border)",
                                                    display: "flex", alignItems: "center", gap: 10, transition: "all 0.2s"
                                                }}
                                                onMouseEnter={(e) => { e.currentTarget.style.borderColor = C; e.currentTarget.style.background = `${C}10` }}
                                                onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.background = "rgba(255,255,255,0.01)" }}
                                            >
                                                <div style={{ minWidth: 20, height: 20, borderRadius: 6, background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                                    <ArrowRight size={10} color="var(--text-muted)" />
                                                </div>
                                                <span style={{ lineHeight: 1.4 }}>{s}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Status Guard */}
                        <div style={{ marginTop: "auto", borderTop: "1px solid var(--border)", paddingTop: 20, display: "flex", flexDirection: "column", gap: 14 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: E }} />
                                    <span style={{ fontSize: "0.65rem", fontWeight: 700, color: "var(--text-secondary)" }}>SAP Connection</span>
                                </div>
                                <span style={{ fontSize: "0.65rem", fontWeight: 900, color: E }}>SECURE</span>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                                    <div style={{ width: 6, height: 6, borderRadius: "50%", background: C }} />
                                    <span style={{ fontSize: "0.65rem", fontWeight: 700, color: "var(--text-secondary)" }}>Neural Sync</span>
                                </div>
                                <span style={{ fontSize: "0.65rem", fontWeight: 900, color: C }}>OPTIMAL</span>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
