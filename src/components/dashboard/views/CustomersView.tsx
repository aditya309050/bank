'use client'

import { useEffect, useState } from 'react'
import { Phone } from 'lucide-react'
import { formatINRCompact } from '@/lib/currency'

interface CustomerRow {
  id: string
  name: string
  phone: string
  totalLoans: number
  activeLoans: number
  closedLoans: number
  totalPrincipal: number
  products: string[]
  latestStatus: string
  lastDisbursal: string
}

export default function CustomersView({
  searchQuery,
  refreshKey,
}: {
  searchQuery: string
  refreshKey: number
}) {
  const [customers, setCustomers] = useState<CustomerRow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    fetch('/api/branch/views?section=customers', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) setCustomers(d.customers || [])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [refreshKey])

  const filtered = customers.filter((c) => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return true
    return (
      c.name.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      c.products.some((p) => p.toLowerCase().includes(q))
    )
  })

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="border-b border-slate-200/80 p-5">
        <h2 className="text-base font-semibold text-slate-900">Branch Customers Directory</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          {filtered.length} borrowers scoped exclusively to your branch
        </p>
      </div>

      <div className="overflow-x-auto">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-400">Loading customers...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">
            No customers match your search.
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Contact</th>
                <th className="px-5 py-3">Products</th>
                <th className="px-5 py-3 text-center">Active / Total</th>
                <th className="px-5 py-3 text-right">Total Exposure</th>
                <th className="px-5 py-3">Last Disbursal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70">
              {filtered.map((cust) => (
                <tr key={cust.id} className="transition hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-medium text-slate-900">{cust.name}</td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      {cust.phone}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      {cust.products.map((p) => (
                        <span
                          key={p}
                          className="rounded-md bg-[#EEF2F7] px-2 py-0.5 text-[11px] font-medium text-slate-700"
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-center text-xs font-semibold text-slate-700">
                    {cust.activeLoans} / {cust.totalLoans}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold text-[#A98A3C]">
                    {formatINRCompact(cust.totalPrincipal)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-500">
                    {cust.lastDisbursal
                      ? new Date(cust.lastDisbursal).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
