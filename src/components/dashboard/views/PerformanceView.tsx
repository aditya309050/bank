'use client'

import { Building2, UserCheck } from 'lucide-react'
import type { BranchDashboardData } from '@/lib/analytics'

export default function PerformanceView({ data }: { data: BranchDashboardData }) {
  const { branch, branchMetrics, personalMetrics } = data

  const branchPct = Math.min(branchMetrics.branchTargetAchievedPct, 100)
  const personalPct = Math.min(personalMetrics.myTargetAchievedPct, 100)

  return (
    <div className="flex flex-col gap-5">
      {/* Top 2 Scope Cards: Branch-Level vs Personal-Level (Separate Backend Queries) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Branch-Level Performance */}
        <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF2F7] text-[#3E5F8F]">
                <Building2 className="h-4.5 w-4.5" />
              </span>
              <div>
                <h2 className="text-[15px] font-semibold text-slate-900">Branch Performance</h2>
                <p className="text-xs text-slate-500">
                  {branch.name} ({branch.code}) • {data.timeframeLabel}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-[#EEF2F7] px-2.5 py-1 text-[11px] font-semibold text-[#3E5F8F]">
              Branch Scope
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200/70 bg-[#F8FAFC] p-3">
              <p className="text-[11px] font-medium text-slate-500">Total Revenue</p>
              <p className="mt-1 text-lg font-bold text-[#A98A3C]">
                {branchMetrics.totalRevenue}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200/70 bg-[#F8FAFC] p-3">
              <p className="text-[11px] font-medium text-slate-500">Total Disbursement</p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {branchMetrics.totalDisbursement}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200/70 bg-[#F8FAFC] p-3">
              <p className="text-[11px] font-medium text-slate-500">Total Collections</p>
              <p className="mt-1 text-lg font-bold text-[#3E5F8F]">
                {branchMetrics.totalCollections}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200/70 bg-[#F8FAFC] p-3">
              <p className="text-[11px] font-medium text-slate-500">Active Loans</p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {branchMetrics.activeLoans}
              </p>
            </div>
            <div className="col-span-2 rounded-lg border border-slate-200/70 bg-[#F8FAFC] p-3">
              <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                <span>Branch Target ({branchMetrics.branchTarget})</span>
                <span className="font-bold text-[#A98A3C]">
                  {branchMetrics.branchTargetAchievedPct}%
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  style={{ width: `${branchPct}%` }}
                  className="h-full rounded-full bg-[#C4A04B] transition-all duration-300"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Personal-Level Performance */}
        <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-[#A98A3C]">
                <UserCheck className="h-4.5 w-4.5" />
              </span>
              <div>
                <h2 className="text-[15px] font-semibold text-slate-900">My Performance</h2>
                <p className="text-xs text-slate-500">
                  {personalMetrics.userName} • {data.timeframeLabel}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-[#A98A3C]">
              Personal Scope
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200/70 bg-[#F8FAFC] p-3">
              <p className="text-[11px] font-medium text-slate-500">My Revenue</p>
              <p className="mt-1 text-lg font-bold text-[#A98A3C]">
                {personalMetrics.myRevenue}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200/70 bg-[#F8FAFC] p-3">
              <p className="text-[11px] font-medium text-slate-500">My Deals</p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {personalMetrics.myDealsCount}{' '}
                <span className="text-xs font-medium text-slate-400">
                  ({personalMetrics.myDealsValue})
                </span>
              </p>
            </div>
            <div className="rounded-lg border border-slate-200/70 bg-[#F8FAFC] p-3">
              <p className="text-[11px] font-medium text-slate-500">Branch Share</p>
              <p className="mt-1 text-lg font-bold text-[#3E5F8F]">
                {personalMetrics.contributionSharePct}%
              </p>
            </div>
            <div className="col-span-2 sm:col-span-3 rounded-lg border border-slate-200/70 bg-[#F8FAFC] p-3">
              <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                <span>My Target ({personalMetrics.myTarget})</span>
                <span className="font-bold text-[#3E5F8F]">
                  {personalMetrics.myTargetAchievedPct}% achieved
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  style={{ width: `${personalPct}%` }}
                  className="h-full rounded-full bg-[#4A6FA5] transition-all duration-300"
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Product-wise Performance Breakdown Table */}
      <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <h3 className="mb-3 text-[15px] font-semibold text-slate-900">
          Product-Wise Branch Performance ({branch.name})
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Loan Product</th>
                <th className="px-4 py-2.5 text-right">Disbursed</th>
                <th className="px-4 py-2.5 text-right">Collected</th>
                <th className="px-4 py-2.5 text-center">Active Loans</th>
                <th className="px-4 py-2.5 text-right">Collection Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70">
              {data.insights.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{item.segment}</td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-900">
                    {item.disbursed}{' '}
                    <span
                      className={
                        item.disbursedTrend === 'up' ? 'text-emerald-600' : 'text-rose-600'
                      }
                    >
                      {item.disbursedTrend === 'up' ? '↑' : '↓'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-900">
                    {item.collected}{' '}
                    <span
                      className={
                        item.collectedTrend === 'up' ? 'text-emerald-600' : 'text-rose-600'
                      }
                    >
                      {item.collectedTrend === 'up' ? '↑' : '↓'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center text-slate-700">{item.activeLoans}</td>
                  <td className="px-4 py-3 text-right font-semibold text-[#3E5F8F]">
                    {item.efficiency}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
