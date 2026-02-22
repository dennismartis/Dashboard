'use client';

import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';
import { cn } from '@/lib/utils';

interface MetricChartProps {
    data: { time: string; value: number }[];
    title: string;
    color: string;
    gradientId: string;
    className?: string;
    icon?: React.ReactNode;
    valueFormatter?: (value: number) => string;
}

export function MetricChart({
    data,
    title,
    color,
    gradientId,
    className,
    icon,
    valueFormatter = (val) => `${Math.round(val)}%`
}: MetricChartProps) {

    // Get the most recent value to display in the header
    const latestValue = data.length > 0 ? data[data.length - 1].value : 0;

    return (
        <div className={cn("relative flex flex-col rounded-2xl overflow-hidden glass-panel border border-white/10 shadow-2xl transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.5)] group", className)}>
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

            <div className="p-5 flex items-center justify-between z-10">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 shadow-inner backdrop-blur-md" style={{ color }}>
                        {icon}
                    </div>
                    <div>
                        <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">{title}</h3>
                        <div className="text-3xl font-bold tracking-tight text-white mt-0.5" style={{ textShadow: `0 0 20px ${color}40` }}>
                            {valueFormatter(latestValue)}
                        </div>
                    </div>
                </div>

                {/* Status indicator needle */}
                <div className="flex items-center gap-2">
                    <span className={cn(
                        "relative flex h-3 w-3",
                        latestValue > 85 ? "animate-pulse" : ""
                    )}>
                        {latestValue > 85 && (
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: color }}></span>
                        )}
                        <span className="relative inline-flex rounded-full h-3 w-3 shadow-[0_0_10px_currentColor]" style={{ backgroundColor: color }}></span>
                    </span>
                </div>
            </div>

            <div className="flex-1 mt-2 min-h-[160px] w-full z-10">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                        <defs>
                            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={color} stopOpacity={0.4} />
                                <stop offset="95%" stopColor={color} stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                        <XAxis
                            dataKey="time"
                            hide
                        />
                        <YAxis
                            domain={[0, 100]}
                            hide
                        />
                        <Tooltip
                            content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                    return (
                                        <div className="glass-panel backdrop-blur-xl border border-white/10 p-3 rounded-lg shadow-xl">
                                            <p className="text-gray-400 text-xs mb-1 font-mono">{payload[0].payload.time}</p>
                                            <p className="font-bold text-lg" style={{ color }}>
                                                {valueFormatter(payload[0].value as number)}
                                            </p>
                                        </div>
                                    );
                                }
                                return null;
                            }}
                            cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1, strokeDasharray: '4 4' }}
                        />
                        <Area
                            type="monotone"
                            dataKey="value"
                            stroke={color}
                            strokeWidth={3}
                            fillOpacity={1}
                            fill={`url(#${gradientId})`}
                            animationDuration={800}
                            animationEasing="ease-out"
                            isAnimationActive={false} // Disable recharts built-in animation for smoother continuous updates
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
