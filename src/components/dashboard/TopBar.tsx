'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import {
  Settings,
  CircleUserRound,
  Search,
  Calendar,
  ChevronDown,
  Building2,
  RefreshCw,
  ArrowRightLeft,
} from 'lucide-react'
import type { TimeframeKey } from '@/lib/analytics'

const TIMEFRAME_OPTIONS: Array<{ key: TimeframeKey; label: string }> = [
  { key: '7d', label: 'Last 7 Days' },
  { key: '30d', label: 'Last 30 Days' },
  { key: '90d', label: 'Last 90 Days' },
]

interface TopBarProps {
  branchName: string
  branchCode: string
  searchQuery: string
  onSearchChange: (q: string) => void
  timeframe: TimeframeKey
  onTimeframeChange: (tf: TimeframeKey) => void
  dateRange: string
  isRefreshing: boolean
  onRefresh: () => void
  onOpenSwitchBranch: () => void
}

export default function TopBar({
  branchName,
  branchCode,
  searchQuery,
  onSearchChange,
  timeframe,
  onTimeframeChange,
  dateRange,
  isRefreshing,
  onRefresh,
  onOpenSwitchBranch,
}: TopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const currentLabel =
    TIMEFRAME_OPTIONS.find((opt) => opt.key === timeframe)?.label || 'Last 30 Days'

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white px-5 py-3.5 sm:px-6">
      {/* Left utility icons + Search + Branch Tag */}
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href="/admin"
          target="_blank"
          title="Manage Data in Payload CMS Admin"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
        >
          <Settings className="h-[19px] w-[19px]" strokeWidth={1.75} />
        </Link>

        <Link
          href="/admin/account"
          target="_blank"
          title="Admin Profile"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
        >
          <CircleUserRound className="h-[20px] w-[20px]" strokeWidth={1.75} />
        </Link>

        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            strokeWidth={2}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search"
            aria-label="Search branch insights"
            className="h-9 w-48 rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 transition focus:border-[#4A6FA5] focus:outline-none focus:ring-2 focus:ring-[#4A6FA5]/15 sm:w-60"
          />
        </div>

        <button
          type="button"
          onClick={onOpenSwitchBranch}
          title="Switch Branch with Branch ID & Password"
          className="flex items-center gap-1.5 rounded-lg border border-slate-200/90 bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-[#4A6FA5]/50 hover:bg-[#EEF2F7]"
        >
          <Building2 className="h-3.5 w-3.5 text-[#4A6FA5]" />
          <span>{branchName}</span>
          <span className="hidden text-slate-400 sm:inline">•</span>
          <span className="hidden text-slate-400 sm:inline">{branchCode}</span>
          <span className="ml-1 inline-flex items-center gap-1 rounded-md bg-white px-1.5 py-0.5 text-[10px] font-semibold text-[#3E5F8F] shadow-2xs">
            <ArrowRightLeft className="h-2.5 w-2.5" />
            Switch
          </span>
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Refresh live data from Payload CMS"
          className="flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Sync</span>
        </button>

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition hover:border-slate-300 hover:bg-slate-50 sm:text-sm"
          >
            <Calendar className="h-4 w-4 text-slate-500" strokeWidth={1.8} />
            <span>{currentLabel}</span>
            <ChevronDown className="h-4 w-4 text-slate-400" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 z-20 mt-1.5 w-44 rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
              {TIMEFRAME_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    onTimeframeChange(opt.key)
                    setMenuOpen(false)
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium transition sm:text-sm ${
                    opt.key === timeframe
                      ? 'bg-[#EEF2F7] text-[#0F172A]'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span>{opt.label}</span>
                  {opt.key === timeframe && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#B29140]" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:text-sm">
          <Calendar className="h-4 w-4 text-slate-500" strokeWidth={1.8} />
          <span>{dateRange}</span>
          <ChevronDown className="h-4 w-4 text-slate-400" />
        </div>
      </div>
    </header>
  )
}
