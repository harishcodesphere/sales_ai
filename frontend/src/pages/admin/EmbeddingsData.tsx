
import { Layers, Database, RefreshCw, BarChart2, Plus } from "lucide-react";

export default function EmbeddingsData() {
    const vectors = [
        { namespace: "docs-sales", collection: "sales_documents", count: "12,405", dimension: 1536, updated: "2 mins ago", status: "Synced" },
        { namespace: "erp-metadata", collection: "sap_schema", count: "4,102", dimension: 1536, updated: "5 hours ago", status: "Synced" },
        { namespace: "support-tickets", collection: "zendesk_dump", count: "89,144", dimension: 768, updated: "1 day ago", status: "Syncing (82%)" },
    ];

    return (
        <div style={{ padding: 24, animation: "fadeIn 0.3s" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div>
                    <h1 style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>Embeddings Data</h1>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Manage vector databases for RAG and semantic search operations.</p>
                </div>
                <button className="btn-primary" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Plus size={16} /> Connect Vector DB
                </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20, marginBottom: 32 }}>
                <div className="card" style={{ padding: 20 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12, color: "var(--text-muted)" }}>
                        <span style={{ fontSize: "0.85rem", fontWeight: 600, textTransform: "uppercase" }}>Total Vectors</span>
                        <Layers size={18} />
                    </div>
                    <div style={{ fontSize: "2rem", fontWeight: 700, color: "var(--text-primary)" }}>105.6K</div>
                    <div style={{ fontSize: "0.8rem", color: "var(--accent-green)", marginTop: 8 }}>Across 3 namespaces</div>
                </div>
                <div className="card" style={{ padding: 20 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12, color: "var(--text-muted)" }}>
                        <span style={{ fontSize: "0.85rem", fontWeight: 600, textTransform: "uppercase" }}>Storage Used</span>
                        <Database size={18} />
                    </div>
                    <div style={{ fontSize: "2rem", fontWeight: 700, color: "var(--text-primary)" }}>1.4 GB</div>
                    <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: 8 }}>Of 10 GB limit</div>
                </div>
                <div className="card" style={{ padding: 20 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12, color: "var(--text-muted)" }}>
                        <span style={{ fontSize: "0.85rem", fontWeight: 600, textTransform: "uppercase" }}>Avg Latency</span>
                        <BarChart2 size={18} />
                    </div>
                    <div style={{ fontSize: "2rem", fontWeight: 700, color: "var(--text-primary)" }}>42 ms</div>
                    <div style={{ fontSize: "0.8rem", color: "var(--accent-green)", marginTop: 8 }}>Pinecone region US-East</div>
                </div>
            </div>

            <div className="card" style={{ padding: 24 }}>
                <h2 style={{ fontSize: "1.2rem", fontWeight: 600, marginBottom: 16 }}>Vector Collections</h2>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                        <tr style={{ borderBottom: "1px solid var(--border-color)", textAlign: "left" }}>
                            <th style={{ padding: "12px 8px", color: "var(--text-muted)", fontSize: "0.85rem" }}>Namespace</th>
                            <th style={{ padding: "12px 8px", color: "var(--text-muted)", fontSize: "0.85rem" }}>Collection / Index</th>
                            <th style={{ padding: "12px 8px", color: "var(--text-muted)", fontSize: "0.85rem" }}>Vector Count</th>
                            <th style={{ padding: "12px 8px", color: "var(--text-muted)", fontSize: "0.85rem" }}>Dimension</th>
                            <th style={{ padding: "12px 8px", color: "var(--text-muted)", fontSize: "0.85rem" }}>Status</th>
                            <th style={{ padding: "12px 8px", textAlign: "right", color: "var(--text-muted)", fontSize: "0.85rem" }}>Sync</th>
                        </tr>
                    </thead>
                    <tbody>
                        {vectors.map((vec, i) => (
                            <tr key={i} style={{ borderBottom: "1px solid var(--border-color)" }}>
                                <td style={{ padding: "16px 8px", fontSize: "0.9rem", fontWeight: 600, color: "var(--text-primary)" }}>{vec.namespace}</td>
                                <td style={{ padding: "16px 8px", fontSize: "0.9rem", color: "var(--text-secondary)", fontFamily: "monospace" }}>{vec.collection}</td>
                                <td style={{ padding: "16px 8px", fontSize: "0.9rem", color: "var(--text-secondary)" }}>{vec.count}</td>
                                <td style={{ padding: "16px 8px", fontSize: "0.85rem", color: "var(--text-muted)" }}>{vec.dimension}</td>
                                <td style={{ padding: "16px 8px", fontSize: "0.9rem" }}>
                                    <span style={{
                                        background: vec.status.includes("Syncing") ? "rgba(59, 130, 246, 0.15)" : "rgba(34, 197, 94, 0.15)",
                                        color: vec.status.includes("Syncing") ? "var(--accent-blue)" : "#22c55e",
                                        padding: "4px 8px", borderRadius: 4, fontSize: "0.75rem", fontWeight: 700
                                    }}>
                                        {vec.status}
                                    </span>
                                </td>
                                <td style={{ padding: "16px 8px", textAlign: "right" }}>
                                    <button className="btn-ghost" style={{ padding: "6px" }} title="Re-sync vectors">
                                        <RefreshCw size={16} color="var(--text-muted)" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
