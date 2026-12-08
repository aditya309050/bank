import type { Metadata } from 'next'
import React from 'react'
import './globals.css'

export const metadata: Metadata = {
  title: 'Loan Management Platform — Branch Analytics Dashboard',
  description: 'Single-branch loan disbursal, collection, and closure analytics powered by Payload CMS.',
}

export default function FrontendLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#F4F6F9] text-slate-900 antialiased">{children}</body>
    </html>
  )
}
