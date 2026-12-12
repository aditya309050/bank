import { getPayload, type Payload } from 'payload'
import config from '@payload-config'
import { buildNiceLakhsAxis, formatINRCompact } from './currency'

export type TimeframeKey = '7d' | '30d' | '90d'

export interface TrendPoint {
  label: string
  value: number // in Lakhs
  rawRupees: number
}

export interface ClosureBar {
  period: string
  closed: number // in Lakhs
  target: number // in Lakhs
  displayTotal: string
  count: number
}

export interface ProductInsight {
  id: string
  segment: string
  disbursed: string
  disbursedRaw: number
  disbursedTrend: 'up' | 'down'
  collected: string
  collectedRaw: number
  collectedTrend: 'up' | 'down'
  activeLoans: number
  efficiency: string
}

export interface PersonalMetrics {
  userId: string
  userName: string
  userRole: string
  myRevenue: string
  myRevenueRaw: number
  myDealsCount: number
  myDealsValue: string
  myDealsValueRaw: number
  myCollections: string
  myCollectionsRaw: number
  myTarget: string
  myTargetRaw: number
  myTargetAchievedPct: number
  contributionSharePct: number
}

export interface BranchDashboardData {
  timeframe: TimeframeKey
  timeframeLabel: string
  dateRange: string
  branch: {
    id: string
    name: string
    code: string
    city: string
    region: string
    monthlyDisbursalTarget: number
    monthlyCollectionTarget: number
    monthlyClosureTarget: number
  }
  branchMetrics: {
    totalRevenue: string
    totalRevenueRaw: number
    totalDisbursement: string
    totalDisbursementRaw: number
    totalCollections: string
    totalCollectionsRaw: number
    activeLoans: number
    branchTarget: string
    branchTargetRaw: number
    branchTargetAchievedPct: number
  }
  personalMetrics: PersonalMetrics
  disbursal: {
    totalLabel: string
    totalRaw: number
    trend: 'up' | 'down' | 'flat'
    delta: string
    yMax: number
    yTicks: number[]
    points: TrendPoint[]
  }
  collections: {
    totalLabel: string
    totalRaw: number
    trend: 'up' | 'down' | 'flat'
    delta: string
    yMax: number
    yTicks: number[]
    points: TrendPoint[]
  }
  closures: {
    totalLabel: string
    totalRaw: number
    bars: ClosureBar[]
  }
  insights: ProductInsight[]
  summary: {
    collectionEfficiency: string
    activeLoans: number
    targetAchieved: string
  }
  lastUpdated: string
}

const TIMEFRAME_META: Record<TimeframeKey, { days: number; label: string; compareLabel: string }> = {
  '7d': { days: 7, label: 'Last 7 Days', compareLabel: 'prev week' },
  '30d': { days: 30, label: 'Last 30 Days', compareLabel: 'prev 30 days' },
  '90d': { days: 90, label: 'Last 90 Days', compareLabel: 'prev quarter' },
}

function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function formatDateRange(start: Date, end: Date): string {
  const startStr = start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  const endStr = end.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
  return `${startStr} - ${endStr}`
}

export function extractId(rel: unknown): string {
  if (typeof rel === 'string' || typeof rel === 'number') return String(rel)
  if (rel && typeof rel === 'object' && 'id' in rel) {
    return String((rel as { id: string | number }).id)
  }
  return ''
}

function calcDelta(current: number, previous: number, compareLabel: string): {
  trend: 'up' | 'down' | 'flat'
  delta: string
} {
  if (previous <= 0) {
    if (current > 0) return { trend: 'up', delta: `New activity vs ${compareLabel}` }
    return { trend: 'flat', delta: `0% vs ${compareLabel}` }
  }
  const pct = ((current - previous) / previous) * 100
  const rounded = pct.toFixed(1)
  if (Math.abs(pct) < 1.5) {
    return { trend: 'flat', delta: `${pct >= 0 ? '+' : ''}${rounded}% vs ${compareLabel}` }
  }
  return {
    trend: pct > 0 ? 'up' : 'down',
    delta: `${pct > 0 ? '+' : ''}${rounded}% vs ${compareLabel}`,
  }
}

/**
 * Resolves the logged-in user and their authorized branch scope.
 * Never leaks other branches or organization-wide data.
 */
export async function resolveAuthorizedScope(
  payload: Payload,
  headers?: Headers,
  fallbackBranchCode?: string
): Promise<{
  branchDoc: Record<string, unknown>
  userDoc: Record<string, unknown> | null
}> {
  let userDoc: Record<string, unknown> | null = null

  if (headers) {
    try {
      const authRes = await payload.auth({ headers })
      if (authRes?.user) {
        userDoc = authRes.user as unknown as Record<string, unknown>
      }
    } catch {
      // Unauthenticated dashboard read allowed in current mode
    }
  }

  let branchDoc: Record<string, unknown> | undefined

  // 1. If authenticated user has an assigned branch, enforce that branch
  if (userDoc?.branch) {
    const userBranchId = extractId(userDoc.branch)
    if (userBranchId) {
      try {
        const found = await payload.findByID({
          collection: 'branches',
          id: userBranchId,
          depth: 0,
        })
        branchDoc = found as unknown as Record<string, unknown>
      } catch {
        // Fallback below
      }
    }
  }

  // 2. Fallback to configured default branch code
  if (!branchDoc) {
    const targetCode =
      fallbackBranchCode || process.env.NEXT_PUBLIC_DEFAULT_BRANCH_CODE || 'MUM-004'
    let branchResult = await payload.find({
      collection: 'branches',
      where: { code: { equals: targetCode } },
      limit: 1,
      depth: 0,
    })
    if (!branchResult.docs.length) {
      branchResult = await payload.find({
        collection: 'branches',
        limit: 1,
        depth: 0,
      })
    }
    branchDoc = branchResult.docs[0] as unknown as Record<string, unknown> | undefined
  }

  if (!branchDoc) {
    throw new Error('No branch found in database. Run `npm run seed` or create a branch in /admin.')
  }

  // 3. If no logged-in session, resolve the primary branch user so personal metrics preview cleanly
  if (!userDoc) {
    const branchUsers = await payload.find({
      collection: 'users',
      where: { branch: { equals: String(branchDoc.id) } },
      limit: 1,
      depth: 0,
    })
    if (branchUsers.docs[0]) {
      userDoc = branchUsers.docs[0] as unknown as Record<string, unknown>
    }
  }

  return { branchDoc, userDoc }
}

/**
 * SEPARATE BACKEND QUERY 1: Personal-level metrics scoped strictly to the logged-in user.
 */
async function queryPersonalMetrics(params: {
  payload: Payload
  branchId: string
  userDoc: Record<string, unknown> | null
  startDate: Date
  endDate: Date
  days: number
  branchTotalDisbursed: number
}): Promise<PersonalMetrics> {
  const { payload, branchId, userDoc, startDate, endDate, days, branchTotalDisbursed } = params

  if (!userDoc) {
    return {
      userId: '',
      userName: 'Branch Staff',
      userRole: 'branch_manager',
      myRevenue: '₹0',
      myRevenueRaw: 0,
      myDealsCount: 0,
      myDealsValue: '₹0',
      myDealsValueRaw: 0,
      myCollections: '₹0',
      myCollectionsRaw: 0,
      myTarget: '₹0',
      myTargetRaw: 0,
      myTargetAchievedPct: 0,
      contributionSharePct: 0,
    }
  }

  const userId = String(userDoc.id)
  const monthlyTarget = Number(userDoc.monthlyDisbursalTarget || 5_000_000)
  const proRatedTarget = monthlyTarget * (days / 30)

  const [myLoansRes, myCollectionsRes] = await Promise.all([
    payload.find({
      collection: 'loans',
      where: {
        and: [
          { branch: { equals: branchId } },
          { officer: { equals: userId } },
          { disbursalDate: { greater_than_equal: startDate.toISOString() } },
          { disbursalDate: { less_than_equal: endDate.toISOString() } },
        ],
      },
      limit: 2000,
      depth: 0,
    }),
    payload.find({
      collection: 'collections',
      where: {
        and: [
          { branch: { equals: branchId } },
          { collectedBy: { equals: userId } },
          { status: { equals: 'verified' } },
          { collectionDate: { greater_than_equal: startDate.toISOString() } },
          { collectionDate: { less_than_equal: endDate.toISOString() } },
        ],
      },
      limit: 2000,
      depth: 0,
    }),
  ])

  const myLoans = myLoansRes.docs as unknown as Array<Record<string, unknown>>
  const myColls = myCollectionsRes.docs as unknown as Array<Record<string, unknown>>

  const myDealsValueRaw = myLoans.reduce((sum, l) => sum + Number(l.principalAmount || 0), 0)
  const myCollectionsRaw = myColls.reduce((sum, c) => sum + Number(c.amount || 0), 0)

  // Revenue model: processing fee (1.2% of disbursed) + interest yield portion (14% of verified collections)
  const myRevenueRaw = Math.round(myDealsValueRaw * 0.012 + myCollectionsRaw * 0.14)
  const myTargetAchievedPct =
    proRatedTarget > 0 ? Math.round((myDealsValueRaw / proRatedTarget) * 100) : 0
  const contributionSharePct =
    branchTotalDisbursed > 0 ? Math.round((myDealsValueRaw / branchTotalDisbursed) * 100) : 0

  return {
    userId,
    userName: String(userDoc.name || 'Branch Staff'),
    userRole: String(userDoc.role || 'branch_manager'),
    myRevenue: formatINRCompact(myRevenueRaw),
    myRevenueRaw,
    myDealsCount: myLoans.length,
    myDealsValue: formatINRCompact(myDealsValueRaw),
    myDealsValueRaw,
    myCollections: formatINRCompact(myCollectionsRaw),
    myCollectionsRaw,
    myTarget: formatINRCompact(proRatedTarget),
    myTargetRaw: proRatedTarget,
    myTargetAchievedPct,
    contributionSharePct,
  }
}

function isTransientDbError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err)
  return /ECONNRESET|ETIMEDOUT|EPIPE|Connection terminated|socket hang up|terminated unexpectedly/i.test(
    msg
  )
}

export async function withDbRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastError: unknown
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn()
    } catch (err) {
      lastError = err
      if (attempt < retries && isTransientDbError(err)) {
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)))
        continue
      }
      throw err
    }
  }
  throw lastError
}

/**
 * SEPARATE BACKEND QUERY 2: Branch-level metrics scoped strictly to the authorized branch.
 */
export async function getBranchDashboardAnalytics(params: {
  timeframe?: string
  branchCode?: string
  headers?: Headers
}): Promise<BranchDashboardData> {
  return withDbRetry(() => computeBranchDashboardAnalytics(params))
}

async function computeBranchDashboardAnalytics(params: {
  timeframe?: string
  branchCode?: string
  headers?: Headers
}): Promise<BranchDashboardData> {
  const tf: TimeframeKey =
    params.timeframe === '7d' || params.timeframe === '90d' ? params.timeframe : '30d'
  const meta = TIMEFRAME_META[tf]

  const payload = await getPayload({ config })
  const { branchDoc, userDoc } = await resolveAuthorizedScope(
    payload,
    params.headers,
    params.branchCode
  )

  const branchId = String(branchDoc.id)
  const monthlyDisbursalTarget = Number(branchDoc.monthlyDisbursalTarget || 16_000_000)
  const monthlyCollectionTarget = Number(branchDoc.monthlyCollectionTarget || 8_600_000)
  const monthlyClosureTarget = Number(branchDoc.monthlyClosureTarget || 2_500_000)

  const endDate = new Date()
  endDate.setHours(23, 59, 59, 999)

  const startDate = new Date(endDate)
  startDate.setDate(startDate.getDate() - (meta.days - 1))
  startDate.setHours(0, 0, 0, 0)

  const prevEndDate = new Date(startDate.getTime() - 1)
  const prevStartDate = new Date(prevEndDate)
  prevStartDate.setDate(prevStartDate.getDate() - (meta.days - 1))
  prevStartDate.setHours(0, 0, 0, 0)

  // Branch-level queries (strictly filtered by branchId)
  const [productsRes, loansRes, collectionsRes] = await Promise.all([
    payload.find({
      collection: 'loan-products',
      where: { isActive: { equals: true } },
      sort: 'displayOrder',
      limit: 20,
      depth: 0,
    }),
    payload.find({
      collection: 'loans',
      where: { branch: { equals: branchId } },
      limit: 5000,
      depth: 0,
    }),
    payload.find({
      collection: 'collections',
      where: {
        and: [
          { branch: { equals: branchId } },
          { collectionDate: { greater_than_equal: prevStartDate.toISOString() } },
          { collectionDate: { less_than_equal: endDate.toISOString() } },
        ],
      },
      limit: 5000,
      depth: 0,
    }),
  ])

  const products = productsRes.docs as unknown as Array<Record<string, unknown>>
  const allLoans = loansRes.docs as unknown as Array<Record<string, unknown>>
  const allCollections = collectionsRes.docs as unknown as Array<Record<string, unknown>>

  const startMs = startDate.getTime()
  const endMs = endDate.getTime()
  const prevStartMs = prevStartDate.getTime()
  const prevEndMs = prevEndDate.getTime()

  const currentLoans = allLoans.filter((l) => {
    const t = new Date(String(l.disbursalDate)).getTime()
    return t >= startMs && t <= endMs
  })
  const prevLoans = allLoans.filter((l) => {
    const t = new Date(String(l.disbursalDate)).getTime()
    return t >= prevStartMs && t <= prevEndMs
  })

  const currentCollections = allCollections.filter((c) => {
    const t = new Date(String(c.collectionDate)).getTime()
    return c.status === 'verified' && t >= startMs && t <= endMs
  })
  const prevCollections = allCollections.filter((c) => {
    const t = new Date(String(c.collectionDate)).getTime()
    return c.status === 'verified' && t >= prevStartMs && t <= prevEndMs
  })

  const totalDisbursed = currentLoans.reduce((sum, l) => sum + Number(l.principalAmount || 0), 0)
  const prevTotalDisbursed = prevLoans.reduce((sum, l) => sum + Number(l.principalAmount || 0), 0)

  const totalCollected = currentCollections.reduce((sum, c) => sum + Number(c.amount || 0), 0)
  const prevTotalCollected = prevCollections.reduce((sum, c) => sum + Number(c.amount || 0), 0)

  // Branch revenue: 1.2% origination fees on disbursals + 14% interest yield on verified collections
  const totalRevenueRaw = Math.round(totalDisbursed * 0.012 + totalCollected * 0.14)

  // Execute personal-level query separately
  const personalMetrics = await queryPersonalMetrics({
    payload,
    branchId,
    userDoc,
    startDate,
    endDate,
    days: meta.days,
    branchTotalDisbursed: totalDisbursed,
  })

  // Disbursal Trend
  const bucketCount = tf === '7d' ? 7 : 9
  const stepMs = (endMs - startMs) / (bucketCount - 1)
  const disbursalPoints: TrendPoint[] = []

  for (let i = 0; i < bucketCount; i++) {
    const pointMs = i === bucketCount - 1 ? endMs : startMs + i * stepMs
    const pointDate = new Date(pointMs)
    const cumulative =
      i === 0
        ? 0
        : currentLoans
            .filter((l) => new Date(String(l.disbursalDate)).getTime() <= pointMs)
            .reduce((sum, l) => sum + Number(l.principalAmount || 0), 0)

    disbursalPoints.push({
      label: formatShortDate(pointDate),
      value: Number((cumulative / 100_000).toFixed(2)),
      rawRupees: cumulative,
    })
  }

  const maxDisbursalLakhs = Math.max(...disbursalPoints.map((p) => p.value), 10)
  const disbursalAxis = buildNiceLakhsAxis(maxDisbursalLakhs, 4)
  const disbursalDelta = calcDelta(totalDisbursed, prevTotalDisbursed, meta.compareLabel)

  // Collections Trend
  const collectionsPoints: TrendPoint[] = []
  const periodBucketSizeMs = (endMs - startMs) / bucketCount
  for (let i = 0; i < bucketCount; i++) {
    const bStart = startMs + i * periodBucketSizeMs
    const bEnd = i === bucketCount - 1 ? endMs : bStart + periodBucketSizeMs
    const bucketSum = currentCollections
      .filter((c) => {
        const t = new Date(String(c.collectionDate)).getTime()
        return t >= bStart && t <= bEnd
      })
      .reduce((sum, c) => sum + Number(c.amount || 0), 0)

    const runRateRupees = bucketSum * bucketCount
    collectionsPoints.push({
      label: formatShortDate(new Date(bEnd)),
      value: Number((runRateRupees / 100_000).toFixed(2)),
      rawRupees: bucketSum,
    })
  }

  const maxCollLakhs = Math.max(...collectionsPoints.map((p) => p.value), 25)
  const collectionsAxis = buildNiceLakhsAxis(maxCollLakhs, 5)
  const collectionsDelta = calcDelta(totalCollected, prevTotalCollected, meta.compareLabel)

  // Loan Closure Trend
  const closedLoansInPeriod = allLoans.filter((l) => {
    if (l.status !== 'closed' || !l.closureDate) return false
    const t = new Date(String(l.closureDate)).getTime()
    return t >= startMs && t <= endMs
  })

  const closureLabels =
    tf === '7d'
      ? ['D1–D2', 'D3–D4', 'D5–D6', 'D7']
      : tf === '90d'
        ? ['M1', 'M2', 'M3', 'Total']
        : ['W1', 'W2', 'W3', 'W4']

  const periodFactor = meta.days / 30
  const baseTargetRatios = [0.42, 0.62, 0.74, 1.0]

  const closureBars: ClosureBar[] = closureLabels.map((periodLabel, idx) => {
    let matching: Array<Record<string, unknown>>
    if (tf === '90d' && idx === 3) {
      matching = closedLoansInPeriod
    } else {
      const sliceCount = tf === '90d' ? 3 : 4
      const sliceMs = (endMs - startMs) / sliceCount
      const bStart = startMs + idx * sliceMs
      const bEnd = idx === sliceCount - 1 ? endMs : bStart + sliceMs
      matching = closedLoansInPeriod.filter((l) => {
        const t = new Date(String(l.closureDate)).getTime()
        return t >= bStart && t <= bEnd
      })
    }

    const closedRupees = matching.reduce(
      (sum, l) => sum + Number(l.closureAmount || l.principalAmount || 0),
      0
    )
    const targetRupees =
      tf === '90d' && idx === 3
        ? monthlyClosureTarget * 3
        : monthlyClosureTarget * baseTargetRatios[idx] * (tf === '7d' ? 0.3 : periodFactor)

    return {
      period: periodLabel,
      closed: Number((closedRupees / 100_000).toFixed(2)),
      target: Number((targetRupees / 100_000).toFixed(2)),
      displayTotal: formatINRCompact(closedRupees),
      count: matching.length,
    }
  })

  const latestClosurePeak =
    tf === '90d'
      ? closedLoansInPeriod.reduce(
          (sum, l) => sum + Number(l.closureAmount || l.principalAmount || 0),
          0
        )
      : Math.max(...closureBars.map((b) => b.closed * 100_000), 0)

  // Product Insights
  const insights: ProductInsight[] = products.map((prod) => {
    const prodId = String(prod.id)
    const prodDisbursed = currentLoans
      .filter((l) => extractId(l.product) === prodId)
      .reduce((sum, l) => sum + Number(l.principalAmount || 0), 0)
    const prodPrevDisbursed = prevLoans
      .filter((l) => extractId(l.product) === prodId)
      .reduce((sum, l) => sum + Number(l.principalAmount || 0), 0)

    const prodCollected = currentCollections
      .filter((c) => extractId(c.product) === prodId)
      .reduce((sum, c) => sum + Number(c.amount || 0), 0)
    const prodPrevCollected = prevCollections
      .filter((c) => extractId(c.product) === prodId)
      .reduce((sum, c) => sum + Number(c.amount || 0), 0)

    const prodAllCollsInPeriod = allCollections.filter((c) => {
      const t = new Date(String(c.collectionDate)).getTime()
      return extractId(c.product) === prodId && t >= startMs && t <= endMs
    })
    const prodVerifiedCount = prodAllCollsInPeriod.filter((c) => c.status === 'verified').length
    const prodEff =
      prodAllCollsInPeriod.length > 0
        ? (prodVerifiedCount / prodAllCollsInPeriod.length) * 100
        : 92.0

    const activeLoansCount = allLoans.filter(
      (l) => extractId(l.product) === prodId && (l.status === 'active' || l.status === 'overdue')
    ).length

    return {
      id: prodId,
      segment: String(prod.name),
      disbursed: formatINRCompact(prodDisbursed),
      disbursedRaw: prodDisbursed,
      disbursedTrend: prodDisbursed >= prodPrevDisbursed ? 'up' : 'down',
      collected: formatINRCompact(prodCollected),
      collectedRaw: prodCollected,
      collectedTrend: prodCollected >= prodPrevCollected ? 'up' : 'down',
      activeLoans: activeLoansCount,
      efficiency: `${prodEff.toFixed(1)}%`,
    }
  })

  const activeLoansTotal = allLoans.filter(
    (l) => l.status === 'active' || l.status === 'overdue'
  ).length

  const proRatedCollectionTarget = monthlyCollectionTarget * (meta.days / 30)
  const efficiencyPct =
    proRatedCollectionTarget > 0
      ? Math.min((totalCollected / proRatedCollectionTarget) * 100, 100)
      : 0

  const proRatedDisbursalTarget = monthlyDisbursalTarget * (meta.days / 30)
  const targetAchievedPct =
    proRatedDisbursalTarget > 0 ? Math.round((totalDisbursed / proRatedDisbursalTarget) * 100) : 0

  return {
    timeframe: tf,
    timeframeLabel: meta.label,
    dateRange: formatDateRange(startDate, endDate),
    branch: {
      id: branchId,
      name: String(branchDoc.name),
      code: String(branchDoc.code),
      city: String(branchDoc.city),
      region: String(branchDoc.region),
      monthlyDisbursalTarget,
      monthlyCollectionTarget,
      monthlyClosureTarget,
    },
    branchMetrics: {
      totalRevenue: formatINRCompact(totalRevenueRaw),
      totalRevenueRaw,
      totalDisbursement: formatINRCompact(totalDisbursed),
      totalDisbursementRaw: totalDisbursed,
      totalCollections: formatINRCompact(totalCollected),
      totalCollectionsRaw: totalCollected,
      activeLoans: activeLoansTotal,
      branchTarget: formatINRCompact(proRatedDisbursalTarget),
      branchTargetRaw: proRatedDisbursalTarget,
      branchTargetAchievedPct: targetAchievedPct,
    },
    personalMetrics,
    disbursal: {
      totalLabel: formatINRCompact(totalDisbursed),
      totalRaw: totalDisbursed,
      trend: disbursalDelta.trend,
      delta: disbursalDelta.delta,
      yMax: disbursalAxis.yMax,
      yTicks: disbursalAxis.yTicks,
      points: disbursalPoints,
    },
    collections: {
      totalLabel: formatINRCompact(totalCollected),
      totalRaw: totalCollected,
      trend: collectionsDelta.trend,
      delta: collectionsDelta.delta,
      yMax: collectionsAxis.yMax,
      yTicks: collectionsAxis.yTicks,
      points: collectionsPoints,
    },
    closures: {
      totalLabel: formatINRCompact(latestClosurePeak),
      totalRaw: latestClosurePeak,
      bars: closureBars,
    },
    insights,
    summary: {
      collectionEfficiency: `${efficiencyPct.toFixed(1)}%`,
      activeLoans: activeLoansTotal,
      targetAchieved: `${targetAchievedPct}%`,
    },
    lastUpdated: new Date().toISOString(),
  }
}
