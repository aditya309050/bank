'use client'

import {
  ResponsiveContainer,
  LineChart,
  Line,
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
      <p className="mt-0.5 text-sm font-bold text-[#A98A3C]">
        {formatLakhsTick(payload[0].value)}
      </p>
    </div>
  )
}

export default function DisbursalTrendCard({
  data,
}: {
  data: BranchDashboardData['disbursal']
}) {
  const lastIndex = data.points.length - 1

  const renderLastDot = (props: { cx?: number; cy?: number; index?: number }) => {
    const { cx, cy, index } = props
    if (index !== lastIndex || cx === undefined || cy === undefined) return <g key={`empty-${index}`} />
    return (
      <circle
        key={`dot-${index}`}
        cx={cx}
        cy={cy}
        r={5}
        fill="#C8A855"
        stroke="#9A7B2C"
        strokeWidth={2}
      />
    )
  }

  return (
    <section className="flex flex-col rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-semibold text-slate-900">Disbursal Trend</h2>
          <p className="mt-0.5 text-[11px] text-slate-400">{data.delta}</p>
        </div>
        <div className="flex items-center gap-1 text-[26px] font-bold tracking-tight text-[#A98A3C]">
          <span>{data.totalLabel}</span>
          <span className="text-xl font-semibold leading-none" aria-label="Trend">
            {data.trend === 'down' ? '↘' : data.trend === 'flat' ? '→' : '↗'}
          </span>
        </div>
      </div>

      <div className="h-[195px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data.points} margin={{ top: 10, right: 12, left: -12, bottom: 4 }}>
            <CartesianGrid vertical={false} stroke="#E5E9F0" strokeDasharray="0" />
            <XAxis dataKey="label" hide />
            <YAxis
              domain={[0, data.yMax]}
              ticks={data.yTicks}
              tickFormatter={formatLakhsTick}
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#334155', fontSize: 12, fontWeight: 500 }}
              width={58}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#A98A3C"
              strokeWidth={2.6}
              dot={renderLastDot}
              activeDot={{
                r: 5,
                fill: '#C8A855',
                stroke: '#8D6F24',
                strokeWidth: 2,
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
