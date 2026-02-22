import si from 'systeminformation';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const [currentLoad, mem, graphics] = await Promise.all([
            si.currentLoad(),
            si.mem(),
            si.graphics()
        ]);

        // Format GPU load if available
        let gpuLoad = 0;
        if (graphics.controllers && graphics.controllers.length > 0) {
            // average utilization across all GPUs, or just take the first one
            const controllersWithUtil = graphics.controllers.filter(c => typeof c.utilizationGpu === 'number');
            if (controllersWithUtil.length > 0) {
                gpuLoad = controllersWithUtil.reduce((acc, curr) => acc + (curr.utilizationGpu || 0), 0) / controllersWithUtil.length;
            }
        }

        return NextResponse.json({
            cpu: {
                load: currentLoad.currentLoad
            },
            ram: {
                used: mem.active,
                total: mem.total,
                percentage: (mem.active / mem.total) * 100
            },
            gpu: {
                load: gpuLoad
            },
            timestamp: Date.now()
        });
    } catch (error) {
        console.error('Error fetching system metrics:', error);
        return NextResponse.json({ error: 'Failed to fetch system metrics' }, { status: 500 });
    }
}
