import { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function PayloadViewer({ data }: { data: any }) {
    const [expanded, setExpanded] = useState(false);

    const formattedElements = useMemo(() => {
        let parsed = data;
        if (typeof data === "string" && (data.startsWith("{") || data.startsWith("["))) {
            try { parsed = JSON.parse(data); } catch (e) { }
        }

        if (typeof parsed !== "object" || parsed === null) {
            return <span>{String(parsed)}</span>;
        }

        // It's an object or array
        const isArray = Array.isArray(parsed);
        const keys = Object.keys(parsed);

        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {keys.map(key => {
                    let val = parsed[key];
                    let valStr = String(val);

                    // Parse SAP dates /Date(1507248000000)/
                    if (typeof val === "string" && val.startsWith("/Date(") && val.endsWith(")/")) {
                        const ms = parseInt(val.slice(6, -2), 10);
                        if (!isNaN(ms)) {
                            valStr = new Date(ms).toISOString().split('T')[0];
                        }
                    } else if (val === null) {
                        valStr = "null";
                    }

                    return (
                        <div key={key} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', lineHeight: 1.4 }}>
                            {!isArray && (
                                <span style={{ color: 'var(--accent-blue)', fontWeight: 600, flexShrink: 0 }}>
                                    "{key}":
                                </span>
                            )}
                            <span style={{
                                color: val === null ? 'var(--text-tertiary)' :
                                    typeof val === 'number' ? 'var(--accent-amber)' :
                                        'var(--accent-green)',
                                wordBreak: 'break-all'
                            }}>
                                {typeof val === 'string' && !valStr.startsWith('{') && !valStr.startsWith('[') ? `"${valStr}"` : valStr}
                            </span>
                        </div>
                    );
                })}
            </div>
        );
    }, [data]);

    // Only render preview by default, fully expand if clicked
    return (
        <div style={{ position: 'relative' }}>
            <div onClick={() => setExpanded(!expanded)} style={{
                cursor: 'pointer',
                background: 'rgba(0,0,0,0.2)',
                padding: '8px',
                borderRadius: '8px',
                border: '1px solid rgba(16, 185, 129, 0.15)',
                maxHeight: expanded ? '400px' : '120px',
                overflowY: 'auto'
            }}>
                {expanded && (
                    <div style={{ position: 'absolute', top: '-10px', right: '4px', background: 'var(--bg-card)', padding: '2px', borderRadius: '4px', zIndex: 10 }}>
                        <ChevronDown size={14} color="var(--text-tertiary)" />
                    </div>
                )}
                {!expanded && (
                    <div style={{ position: 'absolute', bottom: '0', left: 0, right: 0, height: '40px', background: 'linear-gradient(transparent, #050508)', pointerEvents: 'none' }} />
                )}
                {formattedElements}
            </div>
        </div>
    );
}
