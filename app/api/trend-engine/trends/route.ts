import { NextResponse } from 'next/server'
import { getTrendReport } from '@/lib/trend-engine/demo-data'

export async function GET() {
    const report = getTrendReport()
    return NextResponse.json(report)
}
