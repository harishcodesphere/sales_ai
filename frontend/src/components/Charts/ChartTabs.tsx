/* ═══════════════════════════════════════════════════
   ChartTabs — tabbed chart type selector
   ═══════════════════════════════════════════════════ */

import { BarChart3, LineChart, PieChart, Table, TrendingUp } from "lucide-react";

interface ChartTabsProps {
    active: string;
    onChange: (type: string) => void;
}

const TABS = [
    { id: "bar", label: "Bar", icon: <BarChart3 size={14} /> },
    { id: "line", label: "Line", icon: <LineChart size={14} /> },
    { id: "pie", label: "Pie", icon: <PieChart size={14} /> },
    { id: "area", label: "Area", icon: <TrendingUp size={14} /> },
    { id: "table", label: "Table", icon: <Table size={14} /> },
];

export default function ChartTabs({ active, onChange }: ChartTabsProps) {
    return (
        <div className="tab-bar">
            {TABS.map((tab) => (
                <button
                    key={tab.id}
                    className={`tab-item ${active === tab.id ? "active" : ""}`}
                    onClick={() => onChange(tab.id)}
                >
                    {tab.icon}
                    {tab.label}
                </button>
            ))}
        </div>
    );
}
