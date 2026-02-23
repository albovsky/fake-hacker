import { useState, useEffect } from 'react';

// Common helper to check danger mode
const getIsDanger = () => document.body.classList.contains('danger-mode');

export const SequenceWidget = () => {
    const [progress, setProgress] = useState(0);
    const [active, setActive] = useState(false);
    const [isDanger, setIsDanger] = useState(false);

    useEffect(() => {
        const handleSeq = (e: any) => {
            setProgress(e.detail.progress);
            setActive(e.detail.active);
            setIsDanger(getIsDanger());
        };
        window.addEventListener('SCRIPT_PROGRESS', handleSeq);
        return () => window.removeEventListener('SCRIPT_PROGRESS', handleSeq);
    }, []);

    // Encryption Grid Logic
    const gridChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()_+-=<>?/|\\{}[]";
    const [grid, setGrid] = useState<string[][]>([]);

    useEffect(() => {
        const rows = 12;
        const cols = 20;
        const initialGrid = Array(rows).fill(0).map(() =>
            Array(cols).fill(0).map(() => gridChars[Math.floor(Math.random() * gridChars.length)])
        );
        setGrid(initialGrid);

        const interval = setInterval(() => {
            const danger = getIsDanger();
            setIsDanger(danger);
            setGrid(prev => prev.map(row =>
                row.map(char => Math.random() > 0.95 ? gridChars[Math.floor(Math.random() * gridChars.length)] : char)
            ));
        }, 100);
        return () => clearInterval(interval);
    }, []);

    const resolvedLines = [
        "AUTH_TOKEN_VALID",
        "ENCR_BYPASS_INIT",
        "ROOT_ACCESS_GRNT",
        "RSA_4096_RESOLVE",
        "VPN_TUNNEL_ESTAB",
        "FIREWALL_STRIPPED",
        "LOG_WIPER_ACTIVE",
        "PACKET_STLTH_ON",
        "MAINFRAME_UPLINK",
        "PORT_SCAN_CMPLT",
        "KERNEL_HOOK_SET",
        "PAYLOAD_DELIVERY"
    ];

    return (
        <div className={`widget ${isDanger ? 'danger' : ''}`}>
            <div className="widget-header">BLOCK_SEQ// ::DECRYPT_GRID::</div>
            <div className="encryption-grid" style={{
                flex: 1,
                display: 'grid',
                gridTemplateColumns: 'repeat(20, 1fr)',
                fontSize: '0.6rem',
                gap: '2px',
                padding: '5px',
                fontFamily: 'monospace',
                overflow: 'hidden',
                lineHeight: '1',
                opacity: active ? (isDanger ? 1 : 0.8) : 0.3
            }}>
                {grid.map((row, rIdx) => (
                    row.map((char, cIdx) => {
                        const cellProgress = (rIdx / grid.length) * 100;
                        const isResolved = progress > cellProgress + (cIdx / row.length) * 10;
                        const resolvedChar = resolvedLines[rIdx]?.[cIdx] || char;

                        return (
                            <span key={`${rIdx}-${cIdx}`} style={{
                                color: isDanger ? 'var(--highlight-color)' : (isResolved ? 'var(--primary-color)' : 'var(--secondary-color)'),
                                textShadow: isResolved && !isDanger ? '0 0 5px var(--primary-color)' : 'none',
                                transition: 'color 0.3s ease'
                            }}>
                                {isDanger && Math.random() > 0.8 ? gridChars[Math.floor(Math.random() * gridChars.length)] : (isResolved ? resolvedChar : char)}
                            </span>
                        );
                    })
                ))}
            </div>
            {active && (
                <div style={{ padding: '4px', borderTop: '1px solid var(--primary-color)', fontSize: '0.7rem', display: 'flex', justifyContent: 'space-between' }}>
                    <span>DECODING...</span>
                    <span>{progress.toFixed(1)}%</span>
                </div>
            )}
        </div>
    );
};

export const CpuWidget = () => {
    const [cores, setCores] = useState<number[]>(Array(64).fill(0.5));
    const [isDanger, setIsDanger] = useState(false);

    useEffect(() => {
        const interval = setInterval(() => {
            const danger = getIsDanger();
            setIsDanger(danger);
            setCores(prev => prev.map(v => {
                if (danger) return 0.5 + Math.random() * 0.5;
                const change = (Math.random() - 0.5) * 0.4;
                return Math.max(0.1, Math.min(1, v + change));
            }));
        }, 150);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="widget">
            <div className="widget-header">CPU_CORE_MATRIX// ::THERMAL::</div>
            <div style={{
                flex: 1,
                display: 'grid',
                gridTemplateColumns: 'repeat(8, 1fr)',
                gridTemplateRows: 'repeat(8, 1fr)',
                gap: '2px',
                padding: '10px'
            }}>
                {cores.map((v, i) => (
                    <div key={i} style={{
                        backgroundColor: isDanger ? `rgba(255, ${255 * (1 - v)}, 0, ${v})` : `var(--primary-color)`,
                        opacity: v,
                        boxShadow: v > 0.8 ? `0 0 5px ${isDanger ? 'red' : 'var(--primary-color)'}` : 'none',
                        transition: 'all 0.15s ease'
                    }} />
                ))}
            </div>
            <div style={{ fontSize: '0.7rem', textAlign: 'right', padding: '2px 5px', color: isDanger ? 'var(--highlight-color)' : 'inherit' }}>
                {isDanger ? 'CPU_TEMP: CRITICAL (105°C)' : 'CORES_ACTIVE: 64/64'}
            </div>
        </div>
    );
};

export const RamWidget = () => {
    const [isDanger, setIsDanger] = useState(false);
    const [lines, setLines] = useState<string[]>([]);

    useEffect(() => {
        const generateLine = (danger: boolean) => {
            const addr = "0x" + Math.floor(Math.random() * 0xFFFFFFFF).toString(16).toUpperCase().padStart(8, '0');
            if (danger && Math.random() > 0.7) {
                return `${addr}  [CORRUPT] FAKE DATA SEGMENT ERR`;
            }
            const bytes = Array(6).fill(0).map(() => Math.floor(Math.random() * 256).toString(16).toUpperCase().padStart(2, '0')).join(' ');
            return `${addr}  ${bytes}  ${Math.random() > 0.8 ? 'PAGE_IN' : 'OK'}`;
        };

        const interval = setInterval(() => {
            const danger = getIsDanger();
            setIsDanger(danger);
            setLines(prev => {
                const next = [...prev, generateLine(danger)];
                if (next.length > 12) next.shift();
                return next;
            });
        }, 200);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="widget">
            <div className="widget-header">MEM_HEX_DUMP// ::STACK::</div>
            <div style={{
                flex: 1,
                fontSize: '0.65rem',
                fontFamily: 'monospace',
                padding: '5px',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                gap: '2px'
            }}>
                {lines.map((l, i) => (
                    <div key={i} style={{
                        whiteSpace: 'nowrap',
                        color: l.includes('[CORRUPT]') ? 'var(--highlight-color)' : (i === lines.length - 1 ? 'var(--primary-color)' : 'var(--tertiary-color)'),
                        opacity: (i + 1) / lines.length
                    }}>
                        {l}
                    </div>
                ))}
            </div>
            <div style={{ fontSize: '0.7rem', borderTop: '1px solid var(--primary-color)', padding: '2px 5px' }}>
                PAGING_STATUS: {isDanger ? 'FAILURE' : 'STABLE'}
            </div>
        </div>
    );
};



export const SystemStatusWidget = () => {
    const [isDanger, setIsDanger] = useState(false);
    const [packets, setPackets] = useState<{ id: number, progress: number, layer: number, speed: number, offset: number }[]>([]);

    useEffect(() => {
        const interval = setInterval(() => {
            const danger = getIsDanger();
            setIsDanger(danger);

            setPackets(prev => {
                let next = prev.map(p => ({
                    ...p,
                    progress: p.progress + (danger ? p.speed * 2.5 : p.speed)
                })).filter(p => p.progress < 1);

                if (Math.random() > (danger ? 0.4 : 0.8) && next.length < 15) {
                    next.push({
                        id: Math.random(),
                        progress: 0,
                        layer: Math.floor(Math.random() * 3),
                        speed: 0.01 + Math.random() * 0.03,
                        offset: Math.random() * Math.PI * 2
                    });
                }
                return next;
            });
        }, 50);
        return () => clearInterval(interval);
    }, []);

    const layers = [
        { name: 'DNS', r: 35, color: 'var(--tertiary-color)' },
        { name: 'VPN', r: 25, color: 'var(--secondary-color)' },
        { name: 'FW', r: 15, color: 'var(--primary-color)' }
    ];

    return (
        <div className="widget" style={{ minHeight: '280px', flex: 2 }}>
            <div className="widget-header">NET_HEALTH_MAP// ::INFRASTRUCTURE::</div>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
                <svg width="100%" height="100%" viewBox="0 0 100 90" preserveAspectRatio="xMidYMid meet" style={{ transform: isDanger ? `skewX(${Math.sin(Date.now() / 50) * 2}deg)` : 'none' }}>
                    {/* Background Glow */}
                    <defs>
                        <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="var(--primary-color)" stopOpacity="0.2" />
                            <stop offset="100%" stopColor="var(--primary-color)" stopOpacity="0" />
                        </radialGradient>
                    </defs>
                    <circle cx="50" cy="45" r="15" fill="url(#coreGlow)" />

                    {/* Infrastructure Layers */}
                    {layers.map((layer) => (
                        <g key={layer.name}>
                            <circle
                                cx="50" cy="45" r={layer.r}
                                fill="none"
                                stroke={isDanger ? 'var(--highlight-color)' : 'var(--primary-color)'}
                                strokeWidth="0.5"
                                strokeDasharray="2,2"
                                opacity={0.2}
                            />
                            <text
                                x="50" y={45 - layer.r - 2}
                                fill={isDanger ? 'var(--highlight-color)' : 'var(--primary-color)'}
                                fontSize="3.5"
                                textAnchor="middle"
                                style={{ fontWeight: 'bold', opacity: 0.5 }}
                            >
                                {layer.name}
                            </text>
                        </g>
                    ))}

                    {/* Packets */}
                    {packets.map(p => {
                        const r = layers[p.layer].r;
                        const angle = p.offset + (p.progress * Math.PI * 0.5);
                        const x = 50 + Math.cos(angle) * r;
                        const y = 45 + Math.sin(angle) * r;
                        return (
                            <circle
                                key={p.id}
                                cx={x} cy={y}
                                r={isDanger ? 1.1 : 0.7}
                                fill={isDanger ? 'var(--highlight-color)' : 'var(--primary-color)'}
                                style={{ filter: 'drop-shadow(0 0 2px var(--primary-color))' }}
                            />
                        );
                    })}

                    {/* Central Core */}
                    <g transform="translate(50, 45)">
                        <rect x="-6" y="-6" width="12" height="12" fill="none" stroke="var(--primary-color)" strokeWidth="0.8" />
                        <rect x="-4" y="-4" width="8" height="8" fill={isDanger ? 'var(--secondary-color)' : 'rgba(0,255,0,0.1)'} stroke="var(--primary-color)" strokeWidth="0.5" />
                        <text y="1.5" fill="var(--primary-color)" fontSize="4.5" textAnchor="middle" style={{ fontWeight: 'bold' }}>
                            {isDanger ? '!!!' : 'SRV'}
                        </text>
                    </g>
                </svg>
            </div>
            <div style={{ fontSize: '0.6rem', padding: '5px', display: 'flex', justifyContent: 'space-between', opacity: 0.8 }}>
                <span>NODE: CORE_HOST_01</span>
                <span style={{ color: isDanger ? 'var(--highlight-color)' : 'inherit', fontWeight: isDanger ? 'bold' : 'normal' }}>
                    {isDanger ? 'THREAT_DETECTED' : 'HEALTH: OPTIMAL'}
                </span>
            </div>
        </div>
    );
};

export const ProcessWidget = () => {
    const [procs, setProcs] = useState<{ pid: number, user: string, cmd: string, isDanger: boolean }[]>([]);

    useEffect(() => {
        const users = ['root', 'admin', 'system', 'db_ghost'];
        const cmds = ['ssh_tunnel', 'port_proxy', 'sql_inject', 'pwn_daemon', 'trace_relay', 'key_dump'];
        const dangerCmds = ['[ROOTKIT]', '[PARASITE]', '[WORM.x86]', '[EXPLOIT_V4]'];

        const tick = () => {
            const danger = getIsDanger();
            setProcs(prev => {
                const isSpawnDanger = danger && Math.random() > 0.4;
                const newProc = {
                    pid: Math.floor(1000 + Math.random() * 9000),
                    user: users[Math.floor(Math.random() * users.length)],
                    cmd: isSpawnDanger ? dangerCmds[Math.floor(Math.random() * dangerCmds.length)] : cmds[Math.floor(Math.random() * cmds.length)],
                    isDanger: isSpawnDanger
                };
                const next = [newProc, ...prev];
                return next.slice(0, 10);
            });
        };

        const interval = setInterval(tick, 600);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="widget">
            <div className="widget-header">THREAT_WATERFALL// ::PROC::</div>
            <div className="process-waterfall" style={{ flex: 1, padding: '5px', overflow: 'hidden', fontSize: '0.7rem', fontFamily: 'monospace' }}>
                {procs.map((p, i) => (
                    <div key={p.pid} style={{
                        padding: '2px 0',
                        color: p.isDanger ? 'var(--highlight-color)' : 'inherit',
                        opacity: 1 - (i / procs.length),
                        textDecoration: p.isDanger && Math.random() > 0.8 ? 'line-through' : 'none',
                        animation: p.isDanger ? 'blink 0.2s infinite' : 'none'
                    }}>
                        {p.user}@{p.pid}: {p.cmd}
                    </div>
                ))}
            </div>
        </div>
    );
};

export const NetworkWidget = () => {
    const [lines, setLines] = useState<string[]>([]);

    useEffect(() => {
        const destinations = ['MOSCOW', 'PENTAGON', 'BEIJING', 'NORAD', 'TOKYO', 'LONDON'];
        const tick = () => {
            const dest1 = destinations[Math.floor(Math.random() * destinations.length)];
            const dest2 = destinations[Math.floor(Math.random() * destinations.length)];
            const ip1 = `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
            const ip2 = `10.0.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
            const newLine = `TCP ${ip1} (${dest1}) -> ${ip2} (${dest2})`;

            setLines(prev => [newLine, ...prev].slice(0, 8));
        };
        const interval = setInterval(tick, 1000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="widget">
            <div className="widget-header">PACKET_SNIFFER// ::GLOBAL::</div>
            <div style={{ flex: 1, padding: '5px', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start' }}>
                {lines.map((l, i) => (
                    <div key={i} className="decoding-text" style={{
                        fontSize: '0.65rem',
                        marginBottom: '4px',
                        opacity: 1 - (i / lines.length)
                    }}>
                        {'>'} {l}
                    </div>
                ))}
            </div>
        </div>
    );
};

export const CryptoMiningWidget = () => {
    const [isDanger, setIsDanger] = useState(false);
    const [tree, setTree] = useState<string[]>([]);

    useEffect(() => {
        const tick = () => {
            const danger = getIsDanger();
            setIsDanger(danger);
            setTree(prev => {
                const hash = Math.random().toString(36).substring(2, 10).toUpperCase();
                const prefix = prev.length === 0 ? "ROOT" : (Math.random() > 0.5 ? "├─" : "└─");
                const content = danger ? "ACCESS_DENIED" : `HASH_${hash}`;
                const next = [...prev, `${prefix} ${content}`];
                return next.slice(-12);
            });
        };
        const interval = setInterval(tick, 500);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="widget">
            <div className="widget-header">HASH_TREE_VIRUS// ::BLOCK::</div>
            <div style={{
                flex: 1,
                padding: '5px',
                fontSize: '0.7rem',
                fontFamily: 'monospace',
                color: isDanger ? 'var(--highlight-color)' : 'var(--primary-color)',
                overflow: 'hidden'
            }}>
                {tree.map((line, i) => (
                    <div key={i} style={{ opacity: (i + 1) / tree.length, whiteSpace: 'nowrap' }}>
                        {line}
                    </div>
                ))}
            </div>
        </div>
    );
};

export const DataUsageWidget = () => {
    const [stats, setStats] = useState<number[]>(Array(10).fill(50));

    useEffect(() => {
        const interval = setInterval(() => {
            const isDanger = document.body.classList.contains('danger-mode');
            setStats(prev => prev.map(val => {
                let next = isDanger ? 90 + Math.random() * 10 : val + (Math.random() * 20 - 10);
                if (next < 10) next = 10 + Math.random() * 10;
                if (next > 90 && !isDanger) next = 90 - Math.random() * 10;
                return next;
            }));
        }, 800);
        return () => clearInterval(interval);
    }, []);

    const isDanger = document.body.classList.contains('danger-mode');

    return (
        <div className="widget" style={{ justifyContent: 'space-between' }}>
            <div className="widget-header">DATA_USAGE// ::TRAFFIC::</div>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flex: 1, marginTop: '10px', padding: '0 5px' }}>
                {stats.map((val, i) => (
                    <div key={i} style={{
                        width: '8%',
                        backgroundColor: isDanger ? 'var(--highlight-color)' : 'var(--primary-color)',
                        height: `${val}%`,
                        transition: 'height 0.4s ease',
                        boxShadow: isDanger ? '0 0 5px var(--highlight-color)' : '0 0 5px var(--primary-color)'
                    }} />
                ))}
            </div>
        </div>
    );
};

