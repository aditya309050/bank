import React from 'react'
import { headers } from 'next/headers'
import { getBranchDashboardAnalytics, type BranchDashboardData } from '@/lib/analytics'
import BranchDashboardClient from '@/components/dashboard/BranchDashboardClient'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  let initialData: BranchDashboardData | null = null
  let initialError: string | null = null

  try {
    const reqHeaders = await headers()
    initialData = await getBranchDashboardAnalytics({
      timeframe: '30d',
      headers: reqHeaders,
    })
  } catch (err) {
    initialError =
      err instanceof Error
        ? err.message
        : 'Unable to load branch analytics. Ensure the database is seeded.'
  }

  return <BranchDashboardClient initialData={initialData} initialError={initialError} />
}
