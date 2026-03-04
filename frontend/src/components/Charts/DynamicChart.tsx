/* ═══════════════════════════════════════════════════
   DynamicChart — renders the right chart based on type
   ═══════════════════════════════════════════════════ */

import { motion } from "framer-motion";
import {
    BarChart,
    Bar,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell,
    AreaChart,
    Area,
    ScatterChart,
    Scatter,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend,
} from "recharts";

const CHART_COLORS = [
    "#6366f1",
    "#8b5cf6",
    "#a78bfa",
    "#c4b5fd",
    "#10b981",
    "#34d399",
    "#f59e0b",
    "#fbbf24",
    "#ef4444",
    "#f87171",
    "#3b82f6",
    "#60a5fa",
];

interface DynamicChartProps {
    type: string;
    data: Record<string, unknown>[];
    columns: string[];
    xAxis?: string;
    yAxis?: string;
    title?: string;
    subtitle?: string;
}

export default function DynamicChart({
    type,
    data,
    columns,
    xAxis,
    yAxis,
    title,
    subtitle,
}: DynamicChartProps) {
    if (!data || data.length === 0) {
        return (
            <div style={{ padding: "40px", textAlign: "center", color: "var(--text-tertiary)" }}>
                No data to visualize
            </div>
        );
    }

    // Auto-detect axes if not provided
    const xKey = xAxis || columns[0] || Object.keys(data[0])[0];
    const yKeys =
        yAxis
            ? [yAxis]
            : columns
                .filter((c) => c !== xKey)
                .filter((c) => {
                    const sample = data[0][c];
                    return typeof sample === "number" || !isNaN(Number(sample));
                })
                .slice(0, 3);

    if (yKeys.length === 0 && columns.length > 1) {
        yKeys.push(columns[1]);
    }

    // Convert string numbers to real numbers for charting
    const chartData = data.map((row) => {
        const newRow: Record<string, unknown> = { ...row };
        for (const key of yKeys) {
            if (typeof newRow[key] === "string") {
                const num = parseFloat(newRow[key] as string);
                if (!isNaN(num)) newRow[key] = num;
            }
        }
        return newRow;
    });

    const commonTooltipStyle = {
        contentStyle: {
            background: "var(--bg-secondary)",
            border: "1px solid var(--border-color)",
            borderRadius: "8px",
            fontSize: "0.8rem",
            color: "var(--text-primary)",
        },
        labelStyle: { color: "var(--text-secondary)" },
    };

    const renderChart = () => {
        switch (type) {
            case "bar":
                return (
                    <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis
                            dataKey={xKey}
                            tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                            axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                            tickLine={false}
                        />
                        <YAxis
                            tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                            axisLine={false}
                            tickLine={false}
                        />
                        <Tooltip {...commonTooltipStyle} />
                        <Legend wrapperStyle={{ fontSize: "0.8rem", color: "var(--text-secondary)" }} />
                        {yKeys.map((key, i) => (
                            <Bar
                                key={key}
                                dataKey={key}
                                fill={CHART_COLORS[i % CHART_COLORS.length]}
                                radius={[4, 4, 0, 0]}
                                maxBarSize={50}
                            />
                        ))}
                    </BarChart>
                );

            case "line":
                return (
                    <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis
                            dataKey={xKey}
                            tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                            axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                            tickLine={false}
                        />
                        <YAxis
                            tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                            axisLine={false}
                            tickLine={false}
                        />
                        <Tooltip {...commonTooltipStyle} />
                        <Legend wrapperStyle={{ fontSize: "0.8rem" }} />
                        {yKeys.map((key, i) => (
                            <Line
                                key={key}
                                type="monotone"
                                dataKey={key}
                                stroke={CHART_COLORS[i % CHART_COLORS.length]}
                                strokeWidth={2}
                                dot={{ r: 3 }}
                                activeDot={{ r: 5 }}
                            />
                        ))}
                    </LineChart>
                );

            case "area":
                return (
                    <AreaChart data={chartData}>
                        <defs>
                            {yKeys.map((key, i) => (
                                <linearGradient key={key} id={`area-${i}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={CHART_COLORS[i]} stopOpacity={0.3} />
                                    <stop offset="95%" stopColor={CHART_COLORS[i]} stopOpacity={0} />
                                </linearGradient>
                            ))}
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis
                            dataKey={xKey}
                            tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                            axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                            tickLine={false}
                        />
                        <YAxis
                            tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                            axisLine={false}
                            tickLine={false}
                        />
                        <Tooltip {...commonTooltipStyle} />
                        {yKeys.map((key, i) => (
                            <Area
                                key={key}
                                type="monotone"
                                dataKey={key}
                                stroke={CHART_COLORS[i]}
                                fill={`url(#area-${i})`}
                                strokeWidth={2}
                            />
                        ))}
                    </AreaChart>
                );

            case "pie":
            case "donut":
                const pieKey = yKeys[0] || columns[1] || Object.keys(data[0])[1];
                return (
                    <PieChart>
                        <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            innerRadius={type === "donut" ? 60 : 0}
                            outerRadius={100}
                            dataKey={pieKey}
                            nameKey={xKey}
                            paddingAngle={2}
                            label={({ name, percent }: { name: string; percent: number }) =>
                                `${name} (${(percent * 100).toFixed(0)}%)`
                            }
                            labelLine={{ stroke: "rgba(255,255,255,0.2)" }}
                        >
                            {chartData.map((_, idx) => (
                                <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip {...commonTooltipStyle} />
                    </PieChart>
                );

            case "scatter":
                return (
                    <ScatterChart>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis
                            dataKey={xKey}
                            name={xKey}
                            tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                            axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                        />
                        <YAxis
                            dataKey={yKeys[0]}
                            name={yKeys[0]}
                            tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                            axisLine={false}
                        />
                        <Tooltip {...commonTooltipStyle} />
                        <Scatter data={chartData} fill="#6366f1" />
                    </ScatterChart>
                );

            default:
                return null;
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
        >
            {(title || subtitle) && (
                <div style={{ marginBottom: "16px" }}>
                    {title && (
                        <h3
                            style={{
                                fontFamily: "var(--font-heading)",
                                fontSize: "1rem",
                                fontWeight: 700,
                                color: "var(--text-primary)",
                            }}
                        >
                            {title}
                        </h3>
                    )}
                    {subtitle && (
                        <p
                            style={{
                                fontSize: "0.8rem",
                                color: "var(--text-secondary)",
                                marginTop: "2px",
                            }}
                        >
                            {subtitle}
                        </p>
                    )}
                </div>
            )}
            <ResponsiveContainer width="100%" height={320}>
                {renderChart() || <div>Unsupported chart type</div>}
            </ResponsiveContainer>
        </motion.div>
    );
}
