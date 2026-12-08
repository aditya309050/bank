'use client'

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  YAxis,
  XAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import type { BranchDashboardData } from '@/lib/analytics'
import { formatLakhsTick } from '@/lib/currency'

interface TooltipProps {
  active?: boolean
  payload?: Array<{ value: number }>
  label?: string
}

function CustomTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="font-medium text-slate-500">{label}</p>
      <p className="mt-0.5 text-sm font-bold text-[#3E5F8F]">
        {formatLakhsTick(payload[0].value)} pace
      </p>
    </div>
  )
}

export default function CollectionsTrendCard({
  data,
}: {
  data: BranchDashboardData['collections']
}) {
  return (
    <section className="flex flex-col rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-semibold text-slate-900">Collections Trend</h2>
          <p className="mt-0.5 text-[11px] text-slate-400">{data.delta}</p>
        </div>
        <div className="flex items-center gap-1 text-[26px] font-bold tracking-tight text-[#3E5F8F]">
          <span>{data.totalLabel}</span>
          <span className="text-xl font-semibold leading-none" aria-label="Trend">
            {data.trend === 'up' ? '↗' : data.trend === 'down' ? '↘' : '→'}
          </span>
        </div>
      </div>

      <div className="h-[195px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data.points} margin={{ top: 10, right: 10, left: -12, bottom: 4 }}>
            <defs>
              <linearGradient id="collectionsFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#46699A" stopOpacity={0.95} />
                <stop offset="100%" stopColor="#4E73A6" stopOpacity={0.88} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#E5E9F0" strokeDasharray="0" />
            <XAxis dataKey="label" hide />
            <YAxis
              domain={[0, data.yMax]}
              ticks={data.yTicks}
              tickFormatter={formatLakhsTick}
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#334155', fontSize: 12, fontWeight: 500 }}
              width={56}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#33517C"
              strokeWidth={1.8}
              fill="url(#collectionsFill)"
              activeDot={{
                r: 4.5,
                fill: '#46699A',
                stroke: '#FFFFFF',
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
