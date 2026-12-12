'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { Building2, Lock, Mail, X, ArrowRightLeft, LogOut, PlusCircle } from 'lucide-react'

interface SwitchBranchModalProps {
  open: boolean
  onClose: () => void
  currentBranchName: string
  currentBranchCode: string
  currentUserName?: string
  onSwitched: () => void
}

export default function SwitchBranchModal({
  open,
  onClose,
  currentBranchName,
  currentBranchCode,
  currentUserName,
  onSwitched,
}: SwitchBranchModalProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!open) return null

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const res = await fetch('/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      })

      const body = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(
          body?.errors?.[0]?.message || body?.message || 'Invalid Branch ID/Email or Password'
        )
      }

      setEmail('')
      setPassword('')
      onSwitched()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleLogout() {
    setSubmitting(true)
    try {
      await fetch('/api/users/logout', { method: 'POST', credentials: 'include' })
      onSwitched()
      onClose()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="switch-branch-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F172A] text-[#D6B65B]">
              <ArrowRightLeft className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 id="switch-branch-title" className="text-sm font-bold text-slate-900">
                Switch Branch Login
              </h2>
              <p className="text-[11px] text-slate-500">
                Active: {currentBranchName} ({currentBranchCode})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Branch Login ID / Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. biharsharif@bank.com or patna@bank.com"
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#4A6FA5] focus:outline-none focus:ring-2 focus:ring-[#4A6FA5]/15"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Branch Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter branch password"
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#4A6FA5] focus:outline-none focus:ring-2 focus:ring-[#4A6FA5]/15"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#0F172A] text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
          >
            <Building2 className="h-4 w-4 text-[#D6B65B]" />
            {submitting ? 'Authenticating Branch...' : 'Login & Switch Branch'}
          </button>

          <div className="flex items-center justify-between border-t border-slate-200/80 pt-3 text-xs">
            <Link
              href="/admin/collections/branches/create"
              target="_blank"
              className="inline-flex items-center gap-1.5 font-medium text-[#3E5F8F] hover:underline"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Create New Branch in CMS
            </Link>

            {currentUserName && (
              <button
                type="button"
                onClick={() => void handleLogout()}
                disabled={submitting}
                className="inline-flex items-center gap-1 font-medium text-slate-500 transition hover:text-rose-600"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
