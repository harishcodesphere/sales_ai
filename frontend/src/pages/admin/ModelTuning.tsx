
import { BrainCircuit, Sliders, Play, Settings } from "lucide-react";

export default function ModelTuning() {
    return (
        <div style={{ padding: 24, animation: "fadeIn 0.3s" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div>
                    <h1 style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>Model Fine-Tuning</h1>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Manage parameters, temperature, and specific model weights for your AI.</p>
                </div>
                <button className="btn-primary" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Play size={16} /> Deploy Active Config
                </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24 }}>
                <div className="card" style={{ padding: 24 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24, borderBottom: "1px solid var(--border-color)", paddingBottom: 16 }}>
                        <Sliders size={24} color="var(--accent-blue)" />
                        <h2 style={{ fontSize: "1.2rem", fontWeight: 600 }}>Parameters</h2>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                        <div>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                                <label style={{ fontSize: "0.95rem", fontWeight: 600, color: "var(--text-primary)" }}>Temperature</label>
                                <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>0.4</span>
                            </div>
                            <input type="range" min="0" max="1" step="0.1" defaultValue="0.4" style={{ width: "100%", accentColor: "var(--accent-blue)" }} />
                            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: 6 }}>Controls randomness: Lowering results in less random completions.</p>
                        </div>

                        <div>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                                <label style={{ fontSize: "0.95rem", fontWeight: 600, color: "var(--text-primary)" }}>Max Tokens</label>
                                <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>2048</span>
                            </div>
                            <input type="range" min="256" max="8192" step="256" defaultValue="2048" style={{ width: "100%", accentColor: "var(--accent-blue)" }} />
                            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: 6 }}>The maximum number of tokens to generate in the completion.</p>
                        </div>

                        <div>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                                <label style={{ fontSize: "0.95rem", fontWeight: 600, color: "var(--text-primary)" }}>Top P</label>
                                <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>0.9</span>
                            </div>
                            <input type="range" min="0" max="1" step="0.05" defaultValue="0.9" style={{ width: "100%", accentColor: "var(--accent-blue)" }} />
                            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: 6 }}>Controls diversity via nucleus sampling.</p>
                        </div>
                    </div>
                </div>

                <div className="card" style={{ padding: 24, height: "fit-content" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                        <BrainCircuit size={20} color="var(--accent-blue)" />
                        <h2 style={{ fontSize: "1.1rem", fontWeight: 600 }}>Active Model</h2>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <label style={{ fontSize: "0.85rem", color: "var(--text-muted)", display: "block", marginBottom: 6 }}>Provider</label>
                            <select className="input" style={{ width: "100%" }}>
                                <option>Groq</option>
                                <option>Ollama (Local)</option>
                                <option>OpenAI</option>
                            </select>
                        </div>

                        <div>
                            <label style={{ fontSize: "0.85rem", color: "var(--text-muted)", display: "block", marginBottom: 6 }}>Base Model</label>
                            <select className="input" style={{ width: "100%" }}>
                                <option>llama3-8b-8192</option>
                                <option>llama3-70b-8192</option>
                                <option>mixtral-8x7b-32768</option>
                            </select>
                        </div>

                        <hr style={{ borderTop: "1px solid var(--border-color)", borderBottom: "none", margin: "12px 0" }} />

                        <button className="btn-ghost" style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                            <Settings size={16} /> Advanced Settings
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
