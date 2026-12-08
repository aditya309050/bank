'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Plus, ExternalLink } from 'lucide-react'
import { formatINRCompact } from '@/lib/currency'

interface LoanRow {
  id: string
  loanAccountNumber: string
  borrowerName: string
  borrowerPhone: string
  productName: string
  officerName: string
  principalAmount: number
  interestRate: number
  tenureMonths: number
  status: string
  disbursalDate: string
  closureDate: string | null
}

const STATUS_FILTERS = ['all', 'active', 'closed', 'overdue', 'pending'] as const

const STATUS_BADGE: Record<string, string> = {
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  closed: 'bg-slate-100 text-slate-700 border-slate-200',
  overdue: 'bg-rose-50 text-rose-700 border-rose-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
}

export default function LoansView({
  searchQuery,
  refreshKey,
}: {
  searchQuery: string
  refreshKey: number
}) {
  const [loans, setLoans] = useState<LoanRow[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<(typeof STATUS_FILTERS)[number]>('all')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    fetch('/api/branch/views?section=loans', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) setLoans(d.loans || [])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [refreshKey])

  const filtered = loans.filter((l) => {
    if (statusFilter !== 'all' && l.status !== statusFilter) return false
    const q = searchQuery.trim().toLowerCase()
    if (!q) return true
    return (
      l.loanAccountNumber.toLowerCase().includes(q) ||
      l.borrowerName.toLowerCase().includes(q) ||
      l.productName.toLowerCase().includes(q)
    )
  })

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 p-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Branch Loans Ledger</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Showing {filtered.length} of {loans.length} loans in your branch
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-slate-200 bg-[#F8FAFC] p-0.5 text-xs">
            {STATUS_FILTERS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={`rounded-md px-2.5 py-1 font-medium capitalize transition ${
                  statusFilter === s
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <Link
            href="/admin/collections/loans/create"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3 py-2 text-xs font-semibold text-white transition hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Loan
          </Link>
        </div>
      </div>

      <div className="overflow-x-auto">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-400">Loading branch loans...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">
            No loans match your current filter.
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">Account #</th>
                <th className="px-5 py-3">Borrower</th>
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3 text-right">Principal</th>
                <th className="px-5 py-3 text-right">Rate</th>
                <th className="px-5 py-3">Disbursed</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70">
              {filtered.map((loan) => (
                <tr key={loan.id} className="transition hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs font-semibold text-slate-800">
                    {loan.loanAccountNumber}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="font-medium text-slate-900">{loan.borrowerName}</div>
                    <div className="text-xs text-slate-400">{loan.borrowerPhone}</div>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-slate-600">
                    {loan.productName}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold text-[#A98A3C]">
                    {formatINRCompact(loan.principalAmount)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right text-slate-600">
                    {loan.interestRate}%
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-500">
                    {loan.disbursalDate
                      ? new Date(loan.disbursalDate).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })
                      : '—'}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                        STATUS_BADGE[loan.status] || 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {loan.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right">
                    <Link
                      href={`/admin/collections/loans/${loan.id}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#3E5F8F] hover:underline"
                    >
                      Edit <ExternalLink className="h-3 w-3" />
                    </Link>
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
