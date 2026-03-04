/* ═══════════════════════════════════════════════════
   MetricCard — animated counter with glow icon
   ═══════════════════════════════════════════════════ */

import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import type { ReactNode } from "react";

import { LineChart, Line, ResponsiveContainer } from "recharts";

interface MetricCardProps {
    label: string;
    value: number | string;
    icon: ReactNode;
    color: string;
    suffix?: string;
    delay?: number;
    trend?: string;
    trendColor?: string;
    sparklineData?: number[];
}

function AnimatedNumber({ target, duration = 1.5 }: { target: number; duration?: number }) {
    const [display, setDisplay] = useState(0);
    const ref = useRef<number | null>(null);

    useEffect(() => {
        const start = performance.now();
        const animate = (now: number) => {
            const elapsed = (now - start) / 1000;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
            setDisplay(Math.round(target * eased));
            if (progress < 1) {
                ref.current = requestAnimationFrame(animate);
            }
        };
        ref.current = requestAnimationFrame(animate);
        return () => {
            if (ref.current) cancelAnimationFrame(ref.current);
        };
    }, [target, duration]);

    return <>{display.toLocaleString()}</>;
}

export default function MetricCard({
    label,
    value,
    icon,
    color,
    suffix,
    delay = 0,
    trend,
    trendColor,
    sparklineData,
}: MetricCardProps) {
    const isNumber = typeof value === "number";

    const sparklineFormat = sparklineData?.map((v, i) => ({ value: v, index: i }));

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.5, ease: "easeOut" }}
            className="glass-card"
            style={{
                padding: "24px",
                position: "relative",
                overflow: "hidden",
                cursor: "default",
                display: "flex",
                flexDirection: "column",
            }}
        >
            {/* Gradient blob */}
            <div
                className="gradient-blob"
                style={{
                    width: 100,
                    height: 100,
                    top: -30,
                    right: -30,
                    background: color,
                    opacity: 0.15,
                }}
            />

            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: sparklineData ? "16px" : "0" }}>
                <div>
                    <div
                        style={{
                            fontSize: "0.8rem",
                            color: "var(--text-secondary)",
                            fontWeight: 600,
                            marginBottom: "8px",
                            textTransform: "uppercase",
                            letterSpacing: "0.06em",
                        }}
                    >
                        {label}
                    </div>
                    <div style={{ display: "flex", alignItems: "baseline", gap: "10px" }}>
                        <div
                            style={{
                                fontFamily: "var(--font-heading)",
                                fontSize: "2rem",
                                fontWeight: 800,
                                color: "var(--text-primary)",
                                lineHeight: 1,
                            }}
                        >
                            {isNumber ? <AnimatedNumber target={value as number} /> : value}
                            {suffix && (
                                <span style={{ fontSize: "0.9rem", fontWeight: 500, marginLeft: "4px", color: "var(--text-secondary)" }}>
                                    {suffix}
                                </span>
                            )}
                        </div>
                        {trend && (
                            <div style={{ fontSize: "0.8rem", fontWeight: 600, color: trendColor || "var(--success)" }}>
                                {trend}
                            </div>
                        )}
                    </div>
                </div>

                {!sparklineData && (
                    <div
                        style={{
                            width: 44,
                            height: 44,
                            borderRadius: "var(--radius-md)",
                            background: `${color}15`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: color,
                            flexShrink: 0,
                            boxShadow: `0 0 15px ${color}20`,
                        }}
                    >
                        {icon}
                    </div>
                )}
            </div>

            {sparklineData && (
                <div style={{ height: "45px", marginTop: "auto", position: "relative" }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={sparklineFormat}>
                            <Line
                                type="monotone"
                                dataKey="value"
                                stroke={color}
                                strokeWidth={3}
                                dot={false}
                                isAnimationActive={true}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            )}
        </motion.div>
    );
}
