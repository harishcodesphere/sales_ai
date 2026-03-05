import { useState } from "react";

import { FlaskConical, Play, Lightbulb, RotateCcw, Activity } from "lucide-react";

export default function PromptLab() {
    const [prompt, setPrompt] = useState(
        "You are a helpful data analyst AI. Return only valid SQL for the given user request."
    );

    return (
        <div style={{ padding: 24, animation: "fadeIn 0.3s" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div>
                    <h1 style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>Prompt Lab</h1>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Test and instruct your system prompt before deploying to the AI Agent.</p>
                </div>
                <button className="btn-primary" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Play size={16} /> Run Evaluation
                </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
                <div className="card" style={{ padding: 0, display: "flex", flexDirection: "column" }}>
                    <div style={{ padding: "16px 20px", display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--border-color)", background: "var(--bg-secondary)" }}>
                        <span style={{ fontWeight: 600, fontSize: "0.95rem", display: "flex", alignItems: "center", gap: 8 }}>
                            <FlaskConical size={18} color="var(--accent-blue)" /> System Prompt
                        </span>
                        <RotateCcw size={16} style={{ cursor: "pointer", color: "var(--text-muted)" }} />
                    </div>
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        style={{
                            flex: 1, border: "none", outline: "none", padding: 20, fontSize: "0.95rem",
                            fontFamily: "monospace", minHeight: 300, background: "var(--bg-primary)", color: "var(--text-primary)", resize: "none"
                        }}
                    />
                    <div style={{ padding: 12, borderTop: "1px solid var(--border-color)", fontSize: "0.8rem", color: "var(--text-muted)" }}>
                        Variables: {"{schema}"}, {"{user_request}"}, {"{history}"}
                    </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                    <div className="card" style={{ padding: 20, flex: 1, display: "flex", flexDirection: "column" }}>
                        <div style={{ marginBottom: 16 }}>
                            <span style={{ fontWeight: 600, fontSize: "0.95rem", display: "flex", alignItems: "center", gap: 8 }}>
                                <Lightbulb size={18} color="var(--accent-orange)" /> Example User Input
                            </span>
                        </div>
                        <textarea
                            defaultValue="Show me top 5 highest grossing movies from last year in the US."
                            style={{
                                width: "100%", padding: 12, borderRadius: 8, border: "1px solid var(--border-color)",
                                background: "var(--bg-secondary)", color: "var(--text-primary)", outline: "none", resize: "none", height: "80px"
                            }}
                        />

                        <div style={{ marginTop: 24, flex: 1 }}>
                            <span style={{ fontWeight: 600, fontSize: "0.95rem", display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                                <Activity size={18} color="var(--accent-green)" /> Test Output (Last run)
                            </span>
                            <div style={{
                                background: "#0a0a0f", padding: 16, borderRadius: 8, color: "#34d399",
                                fontFamily: "monospace", fontSize: "0.85rem", height: "160px", overflowY: "auto", border: "1px solid #1e293b"
                            }}>
                                SELECT title, revenue <br />
                                FROM movies <br />
                                WHERE release_year = EXTRACT(YEAR FROM CURRENT_DATE) - 1 <br />
                                AND country = 'US' <br />
                                ORDER BY revenue DESC <br />
                                LIMIT 5;
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
