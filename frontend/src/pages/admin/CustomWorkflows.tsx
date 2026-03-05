import { Workflow, Plus, PlayCircle, Clock, Zap } from "lucide-react";

export default function CustomWorkflows() {
    const flows = [
        { title: "Weekly Exec Report", trigger: "Cron: 0 9 * * 1", steps: 4, runTime: "45s", status: "Active" },
        { title: "Slack Alert on Low Inventory", trigger: "Data Webhook", steps: 2, runTime: "2s", status: "Active" },
        { title: "Monthly Data Cleanup", trigger: "Cron: 0 0 1 * *", steps: 8, runTime: "5m", status: "Paused" },
    ];

    return (
        <div style={{ padding: 24, animation: "fadeIn 0.3s" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div>
                    <h1 style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>Custom Workflows</h1>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Automate data pipelines, alerts, and report generations.</p>
                </div>
                <button className="btn-primary" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Plus size={16} /> New Workflow
                </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 24 }}>
                {flows.map((flow, idx) => (
                    <div key={idx} className="card" style={{ padding: 20, display: "flex", flexDirection: "column" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <div style={{ padding: 8, background: flow.status === "Active" ? "rgba(6, 182, 212, 0.1)" : "var(--bg-tertiary)", borderRadius: 8 }}>
                                    <Workflow size={20} color={flow.status === "Active" ? "var(--accent-blue)" : "var(--text-muted)"} />
                                </div>
                                <h3 style={{ fontSize: "1.05rem", fontWeight: 600 }}>{flow.title}</h3>
                            </div>
                            <label style={{ position: "relative", display: "inline-block", width: "40px", height: "20px", marginTop: 6 }}>
                                <input type="checkbox" checked={flow.status === "Active"} readOnly style={{ opacity: 0, width: 0, height: 0 }} />
                                <span style={{
                                    position: "absolute", cursor: "pointer", top: 0, left: 0, right: 0, bottom: 0,
                                    backgroundColor: flow.status === "Active" ? "var(--accent-blue)" : "var(--bg-tertiary)",
                                    transition: ".4s", borderRadius: 34
                                }}>
                                    <span style={{
                                        position: "absolute", content: '""', height: "14px", width: "14px", left: flow.status === "Active" ? "23px" : "3px", bottom: "3px",
                                        backgroundColor: "white", transition: ".4s", borderRadius: "50%"
                                    }} />
                                </span>
                            </label>
                        </div>

                        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                                <Zap size={14} color="var(--accent-orange)" /> <strong>Trigger:</strong> {flow.trigger}
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                                <Clock size={14} color="var(--text-muted)" /> <strong>Avg run:</strong> {flow.runTime} ({flow.steps} steps)
                            </div>
                        </div>

                        <button className="btn-ghost" style={{ width: "100%", padding: "8px", display: "flex", justifyContent: "center", gap: 8, background: "var(--bg-tertiary)" }}>
                            <PlayCircle size={16} /> Run Now
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
