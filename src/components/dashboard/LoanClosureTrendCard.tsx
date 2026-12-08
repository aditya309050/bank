'use client'

import { useState } from 'react'
import type { BranchDashboardData } from '@/lib/analytics'
import { formatLakhsTick } from '@/lib/currency'

export default function LoanClosureTrendCard({
  data,
}: {
  data: BranchDashboardData['closures']
}) {
  const [hoveredPeriod, setHoveredPeriod] = useState<string | null>(null)

  const maxValue = Math.max(...data.bars.flatMap((b) => [b.closed, b.target]), 1)

  return (
    <section className="flex flex-col rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-4">
          <h2 className="text-[15px] font-semibold text-slate-900">Loan Closure Trend</h2>
          <div className="hidden items-center gap-3 text-[11px] font-medium text-slate-500 sm:flex">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#C4A04B]" />
              Closed Value
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#4A6FA5]" />
              Target Value
            </span>
          </div>
        </div>
        <div className="text-[26px] font-bold tracking-tight text-[#A98A3C]">
          {data.totalLabel}
        </div>
      </div>

      {/* Grouped Bar Chart matching reference UI */}
      <div className="relative mt-2 pt-6">
        <div className="grid grid-cols-4 items-end gap-4 border-b border-slate-200/80 px-2 sm:gap-8 sm:px-6">
          {data.bars.map((item) => {
            const closedHeight = Math.max((item.closed / maxValue) * 140, item.closed > 0 ? 18 : 6)
            const targetHeight = Math.max((item.target / maxValue) * 140, 18)
            const isHovered = hoveredPeriod === item.period

            return (
              <div
                key={item.period}
                onMouseEnter={() => setHoveredPeriod(item.period)}
                onMouseLeave={() => setHoveredPeriod(null)}
                className="group relative flex flex-col items-center"
              >
                {isHovered && (
                  <div className="pointer-events-none absolute -top-16 z-20 w-40 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[11px] shadow-md">
                    <div className="font-semibold text-slate-800">
                      {item.period} • {item.count} {item.count === 1 ? 'loan' : 'loans'}
                    </div>
                    <div className="mt-0.5 flex justify-between text-slate-600">
                      <span>Closed:</span>
                      <span className="font-semibold text-[#A98A3C]">
                        {formatLakhsTick(item.closed)}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Target:</span>
                      <span className="font-semibold text-[#3E5F8F]">
                        {formatLakhsTick(item.target)}
                      </span>
                    </div>
                  </div>
                )}

                <span className="mb-2 text-xs font-bold text-slate-800 sm:text-[13px]">
                  {item.displayTotal}
                </span>

                <div className="flex items-end gap-1.5 sm:gap-2">
                  <div
                    style={{ height: `${closedHeight}px` }}
                    className="w-7 rounded-t-[5px] bg-[#C4A04B] transition-all duration-300 group-hover:brightness-95 sm:w-11"
                  />
                  <div
                    style={{ height: `${targetHeight}px` }}
                    className="w-7 rounded-t-[5px] bg-[#4A6FA5] transition-all duration-300 group-hover:brightness-95 sm:w-11"
                  />
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-2.5 grid grid-cols-4 gap-4 px-2 sm:gap-8 sm:px-6">
          {data.bars.map((item) => (
            <div key={item.period} className="text-center text-xs font-medium text-slate-600">
              {item.period}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
