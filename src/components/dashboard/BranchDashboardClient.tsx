'use client'

import { useState, useCallback, useEffect } from 'react'
import Link from 'next/link'
import Sidebar, { type NavSectionId } from './Sidebar'
import TopBar from './TopBar'
import DisbursalTrendCard from './DisbursalTrendCard'
import CollectionsTrendCard from './CollectionsTrendCard'
import LoanClosureTrendCard from './LoanClosureTrendCard'
import BranchInsightsCard from './BranchInsightsCard'
import LoansView from './views/LoansView'
import CollectionsView from './views/CollectionsView'
import CustomersView from './views/CustomersView'
import PerformanceView from './views/PerformanceView'
import ReportsView from './views/ReportsView'
import SettingsView from './views/SettingsView'
import SwitchBranchModal from './SwitchBranchModal'
import type { BranchDashboardData, TimeframeKey } from '@/lib/analytics'

interface Props {
  initialData: BranchDashboardData | null
  initialError: string | null
}

export default function BranchDashboardClient({ initialData, initialError }: Props) {
  const [data, setData] = useState<BranchDashboardData | null>(initialData)
  const [error, setError] = useState<string | null>(initialError)
  const [activeNav, setActiveNav] = useState<NavSectionId>('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [timeframe, setTimeframe] = useState<TimeframeKey>(initialData?.timeframe || '30d')
  const [searchQuery, setSearchQuery] = useState('')
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [switchModalOpen, setSwitchModalOpen] = useState(false)

  const fetchAnalytics = useCallback(async (tf: TimeframeKey) => {
    setIsRefreshing(true)
    setError(null)
    try {
      const res = await fetch(`/api/analytics/branch-dashboard?timeframe=${tf}`, {
        cache: 'no-store',
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error || `Request failed (${res.status})`)
      }
      const json: BranchDashboardData = await res.json()
      setData(json)
      setRefreshKey((k) => k + 1)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load analytics')
    } finally {
      setIsRefreshing(false)
    }
  }, [])

  const handleTimeframeChange = (tf: TimeframeKey) => {
    setTimeframe(tf)
    void fetchAnalytics(tf)
  }

  // If SSR encountered a cold Neon DB connection reset, automatically retry once on mount
  useEffect(() => {
    if (!initialData && initialError) {
      void fetchAnalytics(timeframe)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="flex min-h-screen w-full bg-[#F4F6F9]">
      <Sidebar
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        branchName={data?.branch.name || 'My Branch'}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          branchName={data?.branch.name || 'My Branch'}
          branchCode={data?.branch.code || '—'}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          timeframe={timeframe}
          onTimeframeChange={handleTimeframeChange}
          dateRange={data?.dateRange || '—'}
          isRefreshing={isRefreshing}
          onRefresh={() => void fetchAnalytics(timeframe)}
          onOpenSwitchBranch={() => setSwitchModalOpen(true)}
        />

        <SwitchBranchModal
          open={switchModalOpen}
          onClose={() => setSwitchModalOpen(false)}
          currentBranchName={data?.branch.name || 'My Branch'}
          currentBranchCode={data?.branch.code || '—'}
          currentUserName={data?.personalMetrics.userName}
          onSwitched={() => void fetchAnalytics(timeframe)}
        />

        <main className="mx-auto w-full max-w-[1400px] flex-1 p-5 sm:p-6">
          {error && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <span>{error}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void fetchAnalytics(timeframe)}
                  className="rounded-lg border border-amber-900/20 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
                >
                  Retry
                </button>
                <Link
                  href="/admin"
                  className="rounded-lg bg-amber-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-800"
                >
                  Open Payload Admin
                </Link>
              </div>
            </div>
          )}

          {!data ? (
            <div className="flex h-72 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <p className="text-sm font-semibold text-slate-700">No branch data available yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Run <code className="rounded bg-slate-100 px-1.5 py-0.5">npm run seed</code> or add
                branches, loans, and collections in Payload Admin.
              </p>
              <Link
                href="/admin"
                className="mt-4 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
              >
                Go to /admin
              </Link>
            </div>
          ) : (
            <div
              className={`transition-opacity duration-200 ${
                isRefreshing ? 'opacity-65' : 'opacity-100'
              }`}
            >
              {activeNav === 'dashboard' && (
                <div className="flex flex-col gap-5">
                  {/* Compact Branch + Personal Scope KPI Strip */}
                  <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:grid-cols-6">
                    <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                      <p className="text-[11px] font-medium text-slate-500">Total Revenue</p>
                      <p className="mt-0.5 text-lg font-bold text-[#A98A3C]">
                        {data.branchMetrics.totalRevenue}
                      </p>
                      <p className="text-[10px] text-slate-400">Branch scope</p>
                    </div>
                    <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                      <p className="text-[11px] font-medium text-slate-500">Active Loans</p>
                      <p className="mt-0.5 text-lg font-bold text-slate-900">
                        {data.branchMetrics.activeLoans}
                      </p>
                      <p className="text-[10px] text-slate-400">Branch scope</p>
                    </div>
                    <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                      <p className="text-[11px] font-medium text-slate-500">Branch Target</p>
                      <p className="mt-0.5 text-lg font-bold text-[#3E5F8F]">
                        {data.branchMetrics.branchTargetAchievedPct}%
                      </p>
                      <p className="text-[10px] text-slate-400">
                        of {data.branchMetrics.branchTarget}
                      </p>
                    </div>
                    <div className="rounded-xl border border-amber-200/70 bg-amber-50/40 px-4 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                      <p className="text-[11px] font-medium text-slate-600">My Revenue</p>
                      <p className="mt-0.5 text-lg font-bold text-[#A98A3C]">
                        {data.personalMetrics.myRevenue}
                      </p>
                      <p className="text-[10px] text-slate-500">Personal scope</p>
                    </div>
                    <div className="rounded-xl border border-amber-200/70 bg-amber-50/40 px-4 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                      <p className="text-[11px] font-medium text-slate-600">My Deals</p>
                      <p className="mt-0.5 text-lg font-bold text-slate-900">
                        {data.personalMetrics.myDealsCount}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {data.personalMetrics.myDealsValue} disbursed
                      </p>
                    </div>
                    <div className="rounded-xl border border-amber-200/70 bg-amber-50/40 px-4 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                      <p className="text-[11px] font-medium text-slate-600">My Target</p>
                      <p className="mt-0.5 text-lg font-bold text-[#3E5F8F]">
                        {data.personalMetrics.myTargetAchievedPct}%
                      </p>
                      <p className="text-[10px] text-slate-500">
                        of {data.personalMetrics.myTarget}
                      </p>
                    </div>
                  </div>

                  {/* Primary 4-Card Analytics Grid matching reference UI */}
                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                    <div className="flex flex-col gap-5 lg:col-span-8">
                      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <DisbursalTrendCard data={data.disbursal} />
                        <CollectionsTrendCard data={data.collections} />
                      </div>
                      <LoanClosureTrendCard data={data.closures} />
                    </div>

                    <div className="lg:col-span-4">
                      <BranchInsightsCard
                        branchName={data.branch.name}
                        insights={data.insights}
                        summary={data.summary}
                        searchQuery={searchQuery}
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeNav === 'loans' && (
                <LoansView searchQuery={searchQuery} refreshKey={refreshKey} />
              )}

              {activeNav === 'collections' && (
                <CollectionsView searchQuery={searchQuery} refreshKey={refreshKey} />
              )}

              {activeNav === 'customers' && (
                <CustomersView searchQuery={searchQuery} refreshKey={refreshKey} />
              )}

              {activeNav === 'performance' && <PerformanceView data={data} />}

              {activeNav === 'reports' && <ReportsView data={data} />}

              {activeNav === 'settings' && <SettingsView data={data} />}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
