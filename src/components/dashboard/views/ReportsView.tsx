'use client'

import { Download, FileSpreadsheet } from 'lucide-react'
import type { BranchDashboardData } from '@/lib/analytics'

function downloadCSV(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join(
    '\n'
  )
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function ReportsView({ data }: { data: BranchDashboardData }) {
  const handleExportSummary = () => {
    downloadCSV(
      `${data.branch.code}-branch-report-${data.timeframe}.csv`,
      ['Product Segment', 'Disbursed (INR)', 'Collected (INR)', 'Active Loans', 'Collection Rate'],
      data.insights.map((i) => [
        i.segment,
        i.disbursedRaw,
        i.collectedRaw,
        i.activeLoans,
        i.efficiency,
      ])
    )
  }

  const handleExportLoans = async () => {
    const res = await fetch('/api/branch/views?section=loans', { cache: 'no-store' })
    const json = await res.json()
    const loans = json.loans || []
    downloadCSV(
      `${data.branch.code}-loans-ledger.csv`,
      ['Account #', 'Borrower', 'Product', 'Principal (INR)', 'Interest %', 'Status', 'Disbursal Date'],
      loans.map((l: Record<string, unknown>) => [
        String(l.loanAccountNumber || ''),
        String(l.borrowerName || ''),
        String(l.productName || ''),
        Number(l.principalAmount || 0),
        Number(l.interestRate || 0),
        String(l.status || ''),
        String(l.disbursalDate || '').slice(0, 10),
      ])
    )
  }

  const handleExportCollections = async () => {
    const res = await fetch('/api/branch/views?section=collections', { cache: 'no-store' })
    const json = await res.json()
    const colls = json.collections || []
    downloadCSV(
      `${data.branch.code}-collections-ledger.csv`,
      ['Receipt #', 'Loan #', 'Borrower', 'Product', 'Amount (INR)', 'Mode', 'Status', 'Date'],
      colls.map((c: Record<string, unknown>) => [
        String(c.receiptNumber || ''),
        String(c.loanAccountNumber || ''),
        String(c.borrowerName || ''),
        String(c.productName || ''),
        Number(c.amount || 0),
        String(c.paymentMode || ''),
        String(c.status || ''),
        String(c.collectionDate || '').slice(0, 10),
      ])
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div>
            <FileSpreadsheet className="mb-3 h-6 w-6 text-[#A98A3C]" />
            <h3 className="text-sm font-semibold text-slate-900">Branch Product Summary</h3>
            <p className="mt-1 text-xs text-slate-500">
              Disbursals, collections, active loans, and efficiency for {data.branch.name} (
              {data.timeframeLabel}).
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportSummary}
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-3 py-2 text-xs font-semibold text-white transition hover:opacity-90"
          >
            <Download className="h-3.5 w-3.5" />
            Export Summary CSV
          </button>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div>
            <FileSpreadsheet className="mb-3 h-6 w-6 text-[#3E5F8F]" />
            <h3 className="text-sm font-semibold text-slate-900">Branch Loans Ledger</h3>
            <p className="mt-1 text-xs text-slate-500">
              Full account-level loan export scoped strictly to {data.branch.name}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleExportLoans()}
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export Loans CSV
          </button>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div>
            <FileSpreadsheet className="mb-3 h-6 w-6 text-emerald-600" />
            <h3 className="text-sm font-semibold text-slate-900">Collections & Receipts</h3>
            <p className="mt-1 text-xs text-slate-500">
              Verified & pending repayment receipts with payment modes for reconciliation.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleExportCollections()}
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export Collections CSV
          </button>
        </div>
      </div>

      {/* Scope & KPI Snapshot Table */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <h3 className="mb-3 text-[15px] font-semibold text-slate-900">
          Executive KPI Snapshot ({data.dateRange})
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg bg-[#F8FAFC] p-3">
            <p className="text-[11px] text-slate-500">Branch Revenue</p>
            <p className="mt-1 text-base font-bold text-[#A98A3C]">
              {data.branchMetrics.totalRevenue}
            </p>
          </div>
          <div className="rounded-lg bg-[#F8FAFC] p-3">
            <p className="text-[11px] text-slate-500">Branch Disbursement</p>
            <p className="mt-1 text-base font-bold text-slate-900">
              {data.branchMetrics.totalDisbursement}
            </p>
          </div>
          <div className="rounded-lg bg-[#F8FAFC] p-3">
            <p className="text-[11px] text-slate-500">My Revenue</p>
            <p className="mt-1 text-base font-bold text-[#A98A3C]">
              {data.personalMetrics.myRevenue}
            </p>
          </div>
          <div className="rounded-lg bg-[#F8FAFC] p-3">
            <p className="text-[11px] text-slate-500">My Deals</p>
            <p className="mt-1 text-base font-bold text-[#3E5F8F]">
              {data.personalMetrics.myDealsCount} ({data.personalMetrics.myDealsValue})
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
