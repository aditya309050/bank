import { NextRequest, NextResponse } from 'next/server'
import { getBranchDashboardAnalytics } from '@/lib/analytics'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const timeframe = searchParams.get('timeframe') || '30d'
    const branchCode = searchParams.get('branchCode') || undefined

    const data = await getBranchDashboardAnalytics({
      timeframe,
      branchCode,
      headers: request.headers,
    })

    return NextResponse.json(data, {
      status: 200,
      headers: {
        'Cache-Control': 'no-store, max-age=0',
      },
    })
  } catch (error) {
    console.error('[analytics/branch-dashboard] Error:', error)
    const message = error instanceof Error ? error.message : 'Failed to compute branch analytics'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
