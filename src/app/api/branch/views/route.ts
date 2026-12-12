import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { extractId, resolveAuthorizedScope, withDbRetry } from '@/lib/analytics'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const section = searchParams.get('section') || 'loans'

    const payload = await getPayload({ config })
    const { branchDoc } = await withDbRetry(() =>
      resolveAuthorizedScope(payload, request.headers)
    )
    const branchId = String(branchDoc.id)

    if (section === 'loans') {
      const res = await payload.find({
        collection: 'loans',
        where: { branch: { equals: branchId } },
        sort: '-disbursalDate',
        limit: 500,
        depth: 1,
      })

      const loans = (res.docs as unknown as Array<Record<string, unknown>>).map((l) => {
        const prod = l.product as Record<string, unknown> | null
        const officer = l.officer as Record<string, unknown> | null
        return {
          id: String(l.id),
          loanAccountNumber: String(l.loanAccountNumber || ''),
          borrowerName: String(l.borrowerName || ''),
          borrowerPhone: String(l.borrowerPhone || '—'),
          productName: prod && typeof prod === 'object' ? String(prod.name || '—') : '—',
          officerName: officer && typeof officer === 'object' ? String(officer.name || '—') : '—',
          principalAmount: Number(l.principalAmount || 0),
          interestRate: Number(l.interestRate || 0),
          tenureMonths: Number(l.tenureMonths || 0),
          status: String(l.status || 'active'),
          disbursalDate: String(l.disbursalDate || ''),
          closureDate: l.closureDate ? String(l.closureDate) : null,
        }
      })

      return NextResponse.json({ loans }, { headers: { 'Cache-Control': 'no-store' } })
    }

    if (section === 'collections') {
      const res = await payload.find({
        collection: 'collections',
        where: { branch: { equals: branchId } },
        sort: '-collectionDate',
        limit: 500,
        depth: 1,
      })

      const collections = (res.docs as unknown as Array<Record<string, unknown>>).map((c) => {
        const loan = c.loan as Record<string, unknown> | null
        const prod = c.product as Record<string, unknown> | null
        const collector = c.collectedBy as Record<string, unknown> | null
        return {
          id: String(c.id),
          receiptNumber: String(c.receiptNumber || ''),
          loanAccountNumber:
            loan && typeof loan === 'object' ? String(loan.loanAccountNumber || '—') : '—',
          borrowerName:
            loan && typeof loan === 'object' ? String(loan.borrowerName || '—') : '—',
          productName: prod && typeof prod === 'object' ? String(prod.name || '—') : '—',
          collectedByName:
            collector && typeof collector === 'object' ? String(collector.name || '—') : '—',
          amount: Number(c.amount || 0),
          paymentMode: String(c.paymentMode || 'nach'),
          status: String(c.status || 'verified'),
          collectionDate: String(c.collectionDate || ''),
        }
      })

      return NextResponse.json({ collections }, { headers: { 'Cache-Control': 'no-store' } })
    }

    if (section === 'customers') {
      const res = await payload.find({
        collection: 'loans',
        where: { branch: { equals: branchId } },
        sort: '-disbursalDate',
        limit: 1000,
        depth: 1,
      })

      const map = new Map<
        string,
        {
          id: string
          name: string
          phone: string
          totalLoans: number
          activeLoans: number
          closedLoans: number
          totalPrincipal: number
          products: Set<string>
          latestStatus: string
          lastDisbursal: string
        }
      >()

      for (const l of res.docs as unknown as Array<Record<string, unknown>>) {
        const name = String(l.borrowerName || 'Unknown')
        const phone = String(l.borrowerPhone || '—')
        const key = `${name.toLowerCase()}::${phone}`
        const prod = l.product as Record<string, unknown> | null
        const prodName = prod && typeof prod === 'object' ? String(prod.name || '') : ''
        const status = String(l.status || 'active')

        const existing = map.get(key)
        if (!existing) {
          map.set(key, {
            id: extractId(l.id),
            name,
            phone,
            totalLoans: 1,
            activeLoans: status === 'active' || status === 'overdue' ? 1 : 0,
            closedLoans: status === 'closed' ? 1 : 0,
            totalPrincipal: Number(l.principalAmount || 0),
            products: new Set(prodName ? [prodName] : []),
            latestStatus: status,
            lastDisbursal: String(l.disbursalDate || ''),
          })
        } else {
          existing.totalLoans += 1
          if (status === 'active' || status === 'overdue') existing.activeLoans += 1
          if (status === 'closed') existing.closedLoans += 1
          existing.totalPrincipal += Number(l.principalAmount || 0)
          if (prodName) existing.products.add(prodName)
        }
      }

      const customers = Array.from(map.values()).map((c) => ({
        ...c,
        products: Array.from(c.products),
      }))

      return NextResponse.json({ customers }, { headers: { 'Cache-Control': 'no-store' } })
    }

    return NextResponse.json({ error: 'Unknown section' }, { status: 400 })
  } catch (error) {
    console.error('[api/branch/views] Error:', error)
    const message = error instanceof Error ? error.message : 'Failed to load branch view'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
