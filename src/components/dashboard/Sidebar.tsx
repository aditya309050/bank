'use client'

import Link from 'next/link'
import {
  LayoutGrid,
  Landmark,
  Wallet,
  Users,
  TrendingUp,
  BarChart3,
  Settings,
  Database,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react'

export type NavSectionId =
  | 'dashboard'
  | 'loans'
  | 'collections'
  | 'customers'
  | 'performance'
  | 'reports'
  | 'settings'

export const NAV_ITEMS: Array<{
  id: NavSectionId
  label: string
  icon: typeof LayoutGrid
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'loans', label: 'Loans', icon: Landmark },
  { id: 'collections', label: 'Collections', icon: Wallet },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'performance', label: 'Performance', icon: TrendingUp },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
]

interface SidebarProps {
  activeNav: NavSectionId
  onSelectNav: (id: NavSectionId) => void
  collapsed: boolean
  onToggleCollapse: () => void
  branchName: string
}

export default function Sidebar({
  activeNav,
  onSelectNav,
  collapsed,
  onToggleCollapse,
  branchName,
}: SidebarProps) {
  return (
    <aside
      className={`flex shrink-0 flex-col justify-between border-r border-slate-200/80 bg-white transition-all duration-200 ${
        collapsed ? 'w-16 items-center px-2' : 'w-56 px-3.5'
      } py-4`}
    >
      <div className="flex flex-col">
        {/* Brand Header */}
        <div
          className={`mb-6 flex items-center ${
            collapsed ? 'justify-center' : 'justify-between px-1'
          }`}
        >
          <button
            type="button"
            onClick={() => onSelectNav('dashboard')}
            title="Loan Management Platform"
            className="flex items-center gap-2.5 text-left"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0F172A] text-white shadow-xs">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M5 17L10 12L13.5 15.5L19 9"
                  stroke="#D6B65B"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="19" cy="9" r="2.2" fill="#FFFFFF" />
              </svg>
            </span>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-bold tracking-tight text-slate-900">
                  LendSphere
                </p>
                <p className="truncate text-[11px] text-slate-400">{branchName}</p>
              </div>
            )}
          </button>

          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Collapse sidebar"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* 7 Primary Navigation Items */}
        <nav className="flex flex-col gap-1" aria-label="Primary Navigation">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeNav === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectNav(id)}
                title={collapsed ? label : undefined}
                aria-label={label}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center rounded-xl transition ${
                  collapsed
                    ? 'h-10 w-10 justify-center'
                    : 'gap-3 px-3 py-2.5 text-[13.5px] font-medium'
                } ${
                  isActive
                    ? 'bg-[#EEF2F7] text-[#0F172A] shadow-[inset_0_0_0_1px_rgba(15,23,42,0.06)]'
                    : 'text-slate-500 hover:bg-slate-100/80 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    isActive ? 'text-[#0F172A]' : 'text-slate-400'
                  }`}
                  strokeWidth={isActive ? 2.1 : 1.8}
                />
                {!collapsed && <span className="truncate">{label}</span>}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Bottom Controls: Expand + Payload CMS Admin */}
      <div className="flex flex-col gap-1.5 border-t border-slate-200/80 pt-3">
        {collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Expand sidebar"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        )}

        <Link
          href="/admin"
          target="_blank"
          title="Open Payload CMS Admin (/admin)"
          className={`flex items-center rounded-xl text-slate-500 transition hover:bg-[#EEF2F7] hover:text-[#3E5F8F] ${
            collapsed ? 'h-10 w-10 justify-center' : 'gap-2.5 px-3 py-2 text-xs font-medium'
          }`}
        >
          <Database className="h-[17px] w-[17px] shrink-0" strokeWidth={1.8} />
          {!collapsed && <span>Payload CMS Admin</span>}
        </Link>
      </div>
    </aside>
  )
}
