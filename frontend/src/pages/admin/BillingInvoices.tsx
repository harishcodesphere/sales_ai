
import { CreditCard, Download, FileText, TrendingUp, DollarSign, Clock } from "lucide-react";

export default function BillingInvoices() {
    const invoices = [
        { id: "INV-2026-001", date: "Mar 01, 2026", amount: "$1,250.00", status: "Paid" },
        { id: "INV-2026-002", date: "Feb 01, 2026", amount: "$1,250.00", status: "Paid" },
        { id: "INV-2026-003", date: "Jan 01, 2026", amount: "$1,250.00", status: "Paid" },
        { id: "INV-2025-012", date: "Dec 01, 2025", amount: "$1,100.00", status: "Paid" },
    ];

    return (
        <div style={{ padding: 24, animation: "fadeIn 0.3s ease" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div>
                    <h1 style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>Billing & Invoices</h1>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>Manage your subscriptions and view past invoices.</p>
                </div>
                <button className="btn-primary" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <CreditCard size={16} /> Update Payment Method
                </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 20, marginBottom: 32 }}>
                <div className="card" style={{ padding: 20 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12, color: "var(--text-muted)" }}>
                        <span style={{ fontSize: "0.85rem", fontWeight: 600, textTransform: "uppercase" }}>Current Balance</span>
                        <DollarSign size={18} />
                    </div>
                    <div style={{ fontSize: "2rem", fontWeight: 700, color: "var(--text-primary)" }}>$0.00</div>
                    <div style={{ fontSize: "0.8rem", color: "var(--accent-green)", marginTop: 8 }}>Auto-pay enabled</div>
                </div>
                <div className="card" style={{ padding: 20 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12, color: "var(--text-muted)" }}>
                        <span style={{ fontSize: "0.85rem", fontWeight: 600, textTransform: "uppercase" }}>Current Plan</span>
                        <TrendingUp size={18} />
                    </div>
                    <div style={{ fontSize: "2rem", fontWeight: 700, color: "var(--text-primary)" }}>Enterprise</div>
                    <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: 8 }}>$1,250.00 / month</div>
                </div>
                <div className="card" style={{ padding: 20 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12, color: "var(--text-muted)" }}>
                        <span style={{ fontSize: "0.85rem", fontWeight: 600, textTransform: "uppercase" }}>Next Invoice</span>
                        <Clock size={18} />
                    </div>
                    <div style={{ fontSize: "2rem", fontWeight: 700, color: "var(--text-primary)" }}>Apr 01</div>
                    <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: 8 }}>Estimated $1,250.00</div>
                </div>
            </div>

            <div className="card" style={{ padding: 24 }}>
                <h2 style={{ fontSize: "1.2rem", fontWeight: 600, marginBottom: 16 }}>Invoice History</h2>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                        <tr style={{ borderBottom: "1px solid var(--border-color)", textAlign: "left" }}>
                            <th style={{ padding: "12px 8px", color: "var(--text-muted)", fontSize: "0.85rem" }}>Invoice ID</th>
                            <th style={{ padding: "12px 8px", color: "var(--text-muted)", fontSize: "0.85rem" }}>Date</th>
                            <th style={{ padding: "12px 8px", color: "var(--text-muted)", fontSize: "0.85rem" }}>Amount</th>
                            <th style={{ padding: "12px 8px", color: "var(--text-muted)", fontSize: "0.85rem" }}>Status</th>
                            <th style={{ padding: "12px 8px", textAlign: "right", color: "var(--text-muted)", fontSize: "0.85rem" }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoices.map((inv) => (
                            <tr key={inv.id} style={{ borderBottom: "1px solid var(--border-color)" }}>
                                <td style={{ padding: "16px 8px", fontSize: "0.9rem", fontWeight: 500 }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                        <FileText size={16} color="var(--text-muted)" /> {inv.id}
                                    </div>
                                </td>
                                <td style={{ padding: "16px 8px", fontSize: "0.9rem", color: "var(--text-secondary)" }}>{inv.date}</td>
                                <td style={{ padding: "16px 8px", fontSize: "0.9rem", fontWeight: 600 }}>{inv.amount}</td>
                                <td style={{ padding: "16px 8px", fontSize: "0.9rem" }}>
                                    <span style={{ background: "rgba(34, 197, 94, 0.15)", color: "#22c55e", padding: "4px 8px", borderRadius: 4, fontSize: "0.75rem", fontWeight: 700 }}>{inv.status}</span>
                                </td>
                                <td style={{ padding: "16px 8px", textAlign: "right" }}>
                                    <button className="btn-ghost" style={{ padding: "6px 10px", fontSize: "0.8rem", display: "inline-flex", gap: 6 }}>
                                        <Download size={14} /> PDF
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
