'use client'

import Link from 'next/link'
import { Building2, UserCog, ExternalLink, Database } from 'lucide-react'
import type { BranchDashboardData } from '@/lib/analytics'
import { formatINRCompact } from '@/lib/currency'

const CMS_LINKS = [
  { label: 'Manage Branches & Targets', href: '/admin/collections/branches' },
  { label: 'Manage Loans Ledger', href: '/admin/collections/loans' },
  { label: 'Manage Collections Receipts', href: '/admin/collections/collections' },
  { label: 'Manage Loan Products', href: '/admin/collections/loan-products' },
  { label: 'Manage Staff & Users', href: '/admin/collections/users' },
]

export default function SettingsView({ data }: { data: BranchDashboardData }) {
  const { branch, personalMetrics } = data

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* Branch Configuration */}
      <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="mb-4 flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF2F7] text-[#3E5F8F]">
            <Building2 className="h-4.5 w-4.5" />
          </span>
          <div>
            <h2 className="text-[15px] font-semibold text-slate-900">Active Branch Scope</h2>
            <p className="text-xs text-slate-500">
              Strictly isolated to your assigned branch (no cross-branch visibility)
            </p>
          </div>
        </div>

        <dl className="divide-y divide-slate-200/70 text-sm">
          <div className="flex justify-between py-2.5">
            <dt className="text-slate-500">Branch Name</dt>
            <dd className="font-semibold text-slate-900">{branch.name}</dd>
          </div>
          <div className="flex justify-between py-2.5">
            <dt className="text-slate-500">Branch Code</dt>
            <dd className="font-mono font-semibold text-slate-800">{branch.code}</dd>
          </div>
          <div className="flex justify-between py-2.5">
            <dt className="text-slate-500">City / Region</dt>
            <dd className="text-slate-800">
              {branch.city} • {branch.region}
            </dd>
          </div>
          <div className="flex justify-between py-2.5">
            <dt className="text-slate-500">Monthly Disbursal Target</dt>
            <dd className="font-semibold text-[#A98A3C]">
              {formatINRCompact(branch.monthlyDisbursalTarget)}
            </dd>
          </div>
          <div className="flex justify-between py-2.5">
            <dt className="text-slate-500">Monthly Collection Target</dt>
            <dd className="font-semibold text-[#3E5F8F]">
              {formatINRCompact(branch.monthlyCollectionTarget)}
            </dd>
          </div>
        </dl>
      </section>

      {/* Staff Profile & Payload CMS Shortcuts */}
      <section className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div>
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-[#A98A3C]">
              <UserCog className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="text-[15px] font-semibold text-slate-900">
                User Profile & CMS Controls
              </h2>
              <p className="text-xs text-slate-500">
                {personalMetrics.userName} ({personalMetrics.userRole.replace('_', ' ')})
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {CMS_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                target="_blank"
                className="flex items-center justify-between rounded-lg border border-slate-200/80 bg-[#F8FAFC] px-3.5 py-2.5 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
              >
                <span className="flex items-center gap-2">
                  <Database className="h-3.5 w-3.5 text-[#3E5F8F]" />
                  {item.label}
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
