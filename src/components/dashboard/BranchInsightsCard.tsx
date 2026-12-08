'use client'

import { useState } from 'react'
import type { BranchDashboardData } from '@/lib/analytics'

interface BranchInsightsCardProps {
  branchName: string
  insights: BranchDashboardData['insights']
  summary: BranchDashboardData['summary']
  searchQuery: string
}

export default function BranchInsightsCard({
  branchName,
  insights,
  summary,
  searchQuery,
}: BranchInsightsCardProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const filtered = insights.filter((item) =>
    item.segment.toLowerCase().includes(searchQuery.trim().toLowerCase())
  )

  return (
    <section className="flex h-full flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div>
        <div className="mb-1 flex items-center justify-between gap-2">
          <h2 className="text-[15px] font-semibold text-slate-900">
            Branch Performance Insights
          </h2>
        </div>
        <p className="mb-4 text-xs text-slate-500">
          {branchName} • Product Breakdown
        </p>

        <div className="divide-y divide-slate-200/80 border-t border-slate-200/80">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              No loan segments matching &ldquo;{searchQuery}&rdquo;
            </div>
          ) : (
            filtered.map((item) => {
              const isExpanded = selectedId === item.id
              return (
                <div key={item.id} className="py-4">
                  <button
                    type="button"
                    onClick={() => setSelectedId(isExpanded ? null : item.id)}
                    className="flex w-full items-center justify-between gap-3 text-left transition hover:opacity-85"
                  >
                    <span className="text-[14px] font-medium text-slate-800">
                      {item.segment}
                    </span>

                    <div className="flex flex-col items-end gap-1 text-[13px]">
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-500">Disbursed:</span>
                        <span className="font-bold text-slate-900">{item.disbursed}</span>
                        <span
                          className={`text-xs font-bold ${
                            item.disbursedTrend === 'up'
                              ? 'text-emerald-600'
                              : 'text-rose-600'
                          }`}
                        >
                          {item.disbursedTrend === 'up' ? '↑' : '↓'}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-500">Collected:</span>
                        <span className="font-bold text-slate-900">{item.collected}</span>
                        <span
                          className={`text-xs font-bold ${
                            item.collectedTrend === 'up'
                              ? 'text-emerald-600'
                              : 'text-rose-600'
                          }`}
                        >
                          {item.collectedTrend === 'up' ? '↑' : '↓'}
                        </span>
                      </div>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="mt-3 flex items-center justify-between rounded-lg bg-[#F8FAFC] px-3 py-2 text-xs text-slate-600">
                      <span>
                        Active Loans:{' '}
                        <strong className="text-slate-800">{item.activeLoans}</strong>
                      </span>
                      <span>
                        Collection Rate:{' '}
                        <strong className="text-[#3E5F8F]">{item.efficiency}</strong>
                      </span>
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg border border-slate-200/80 bg-[#F8FAFC] p-3 text-center">
        <div>
          <p className="text-[11px] font-medium text-slate-500">Efficiency</p>
          <p className="mt-0.5 text-sm font-bold text-[#3E5F8F]">
            {summary.collectionEfficiency}
          </p>
        </div>
        <div className="border-x border-slate-200/80">
          <p className="text-[11px] font-medium text-slate-500">Active Loans</p>
          <p className="mt-0.5 text-sm font-bold text-slate-800">
            {summary.activeLoans}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-medium text-slate-500">Target</p>
          <p className="mt-0.5 text-sm font-bold text-[#A98A3C]">
            {summary.targetAchieved}
          </p>
        </div>
      </div>
    </section>
  )
}
