'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Plus, ExternalLink } from 'lucide-react'
import { formatINRCompact } from '@/lib/currency'

interface CollectionRow {
  id: string
  receiptNumber: string
  loanAccountNumber: string
  borrowerName: string
  productName: string
  collectedByName: string
  amount: number
  paymentMode: string
  status: string
  collectionDate: string
}

const STATUS_BADGE: Record<string, string> = {
  verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  bounced: 'bg-rose-50 text-rose-700 border-rose-200',
}

export default function CollectionsView({
  searchQuery,
  refreshKey,
}: {
  searchQuery: string
  refreshKey: number
}) {
  const [collections, setCollections] = useState<CollectionRow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    fetch('/api/branch/views?section=collections', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) setCollections(d.collections || [])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [refreshKey])

  const filtered = collections.filter((c) => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return true
    return (
      c.receiptNumber.toLowerCase().includes(q) ||
      c.borrowerName.toLowerCase().includes(q) ||
      c.loanAccountNumber.toLowerCase().includes(q) ||
      c.productName.toLowerCase().includes(q)
    )
  })

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 p-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Branch Collections Ledger</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Showing {filtered.length} EMI & repayment receipts in your branch
          </p>
        </div>

        <Link
          href="/admin/collections/collections/create"
          target="_blank"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#3E5F8F] px-3 py-2 text-xs font-semibold text-white transition hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" />
          Record Collection
        </Link>
      </div>

      <div className="overflow-x-auto">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-400">Loading collections...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">
            No collection records match your search.
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">Receipt #</th>
                <th className="px-5 py-3">Borrower / Loan</th>
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3 text-right">Amount</th>
                <th className="px-5 py-3">Mode</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70">
              {filtered.map((col) => (
                <tr key={col.id} className="transition hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs font-semibold text-slate-800">
                    {col.receiptNumber}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="font-medium text-slate-900">{col.borrowerName}</div>
                    <div className="font-mono text-[11px] text-slate-400">
                      {col.loanAccountNumber}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-slate-600">
                    {col.productName}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold text-[#3E5F8F]">
                    {formatINRCompact(col.amount)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-xs font-medium uppercase text-slate-600">
                    {col.paymentMode}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-500">
                    {col.collectionDate
                      ? new Date(col.collectionDate).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })
                      : '—'}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                        STATUS_BADGE[col.status] || 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {col.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right">
                    <Link
                      href={`/admin/collections/collections/${col.id}`}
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
