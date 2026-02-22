'use client';

import { useEffect, useState, useRef } from 'react';
import { MetricChart } from './MetricChart';
import { Cpu, MemoryStick, MonitorPlay, Activity } from 'lucide-react';

interface MetricData {
    time: string;
    value: number;
}

export function Dashboard() {
    const [cpuData, setCpuData] = useState<MetricData[]>([]);
    const [ramData, setRamData] = useState<MetricData[]>([]);
    const [gpuData, setGpuData] = useState<MetricData[]>([]);
    const [isPolling, setIsPolling] = useState(false);

    const pollingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const isMountedRef = useRef(false);

    const MAX_DATA_POINTS = 30; // Show last ~45 seconds of data (at 1.5s interval)
    const POLLING_INTERVAL = 1500;

    const fetchMetrics = async () => {
        try {
            setIsPolling(true);
            const res = await fetch('/api/metrics', { cache: 'no-store' });
            const data = await res.json();

            if (!isMountedRef.current) return;

            const date = new Date(data.timestamp);
            const timeStr = `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}:${date.getSeconds().toString().padStart(2, '0')}`;

            setCpuData(prev => [...prev, { time: timeStr, value: data.cpu.load }].slice(-MAX_DATA_POINTS));
            setRamData(prev => [...prev, { time: timeStr, value: data.ram.percentage }].slice(-MAX_DATA_POINTS));
            setGpuData(prev => [...prev, { time: timeStr, value: data.gpu.load }].slice(-MAX_DATA_POINTS));

        } catch (error) {
            console.error('Failed to fetch metrics:', error);
        } finally {
            if (isMountedRef.current) {
                setIsPolling(false);
                // Step 2 of the UI implementation plan: recursive polling (Smart Polling)
                // Wait for the request to complete, THEN schedule the next one.
                pollingTimeoutRef.current = setTimeout(fetchMetrics, POLLING_INTERVAL);
            }
        }
    };

    useEffect(() => {
        isMountedRef.current = true;

        // Initialize with mostly zeroed data for a nice intro animation
        const initialTime = new Date();
        const mockData = Array.from({ length: 15 }).map((_, i) => {
            const d = new Date(initialTime.getTime() - (15 - i) * POLLING_INTERVAL);
            return {
                time: `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}:${d.getSeconds().toString().padStart(2, '0')}`,
                value: 0
            };
        });

        setCpuData(mockData);
        setRamData(mockData);
        setGpuData(mockData);

        // Initial fetch starts the recursive loop
        fetchMetrics();

        return () => {
            isMountedRef.current = false;
            if (pollingTimeoutRef.current) {
                clearTimeout(pollingTimeoutRef.current);
            }
        };
    }, []);

    return (
        <div className="w-full max-w-6xl mx-auto p-4 md:p-8 animate-in fade-in duration-1000">

            {/* Header Bar */}
            <header className="flex items-center justify-between mb-8 glass-panel border border-white/10 rounded-2xl p-4 px-6 shadow-2xl backdrop-blur-xl">
                <div className="flex items-center gap-4">
                    <div className="relative flex items-center justify-center h-12 w-12 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-white/10 shadow-[0_0_20px_rgba(99,102,241,0.2)]">
                        <Activity className="text-indigo-400 w-6 h-6 animate-pulse" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-200 to-gray-400 tracking-tight">
                            Hardware Sentinel
                        </h1>
                        <p className="text-sm font-medium text-gray-500 flex items-center gap-2">
                            <span className="flex h-2 w-2 relative">
                                {isPolling && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>}
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
                            </span>
                            System monitoring active • {POLLING_INTERVAL}ms tick
                        </p>
                    </div>
                </div>
            </header>

            {/* Main Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                <MetricChart
                    title="CPU Usage"
                    data={cpuData}
                    color="#10b981" // emerald-500
                    gradientId="cpu-gradient"
                    icon={<Cpu className="w-6 h-6" />}
                    className="col-span-1 md:col-span-2 xl:col-span-1 h-[320px]"
                />

                <MetricChart
                    title="Memory Usage"
                    data={ramData}
                    color="#6366f1" // indigo-500
                    gradientId="ram-gradient"
                    icon={<MemoryStick className="w-6 h-6" />}
                    className="col-span-1 h-[320px]"
                />

                <MetricChart
                    title="GPU Load"
                    data={gpuData}
                    color="#ec4899" // pink-500
                    gradientId="gpu-gradient"
                    icon={<MonitorPlay className="w-6 h-6" />}
                    className="col-span-1 h-[320px]"
                />
            </div>
        </div>
    );
}
