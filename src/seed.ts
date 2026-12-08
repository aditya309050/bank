import 'dotenv/config'
import fs from 'fs'
import path from 'path'
import { getPayload } from 'payload'
import config from './payload.config'

function daysAgo(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() - days)
  d.setHours(10, 30, 0, 0)
  return d.toISOString()
}

async function seed() {
  // Ensure ./data directory exists for SQLite
  const dataDir = path.resolve(process.cwd(), 'data')
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true })
  }

  console.log('Initializing Payload CMS for seeding...')
  const payload = await getPayload({ config })

  // 1. Seed Branch (single branch: Mumbai Main Branch)
  let branch = (
    await payload.find({
      collection: 'branches',
      where: { code: { equals: 'MUM-004' } },
      limit: 1,
    })
  ).docs[0]

  if (!branch) {
    branch = await payload.create({
      collection: 'branches',
      data: {
        name: 'Mumbai Main Branch',
        code: 'MUM-004',
        city: 'Mumbai',
        region: 'West Zone',
        monthlyDisbursalTarget: 16_000_000, // ₹1.6Cr
        monthlyCollectionTarget: 8_600_000, // ₹86L
        monthlyClosureTarget: 2_500_000, // ₹25L
        isActive: true,
      },
    })
    console.log('Created branch: Mumbai Main Branch (MUM-004)')
  }

  // 2. Seed Admin User
  const existingAdmin = (
    await payload.find({
      collection: 'users',
      where: { email: { equals: 'bank@gmail.com' } },
      limit: 1,
    })
  ).docs[0]

  let adminUser = existingAdmin
  if (!adminUser) {
    adminUser = await payload.create({
      collection: 'users',
      data: {
        name: 'Branch Administrator',
        email: 'bank@gmail.com',
        password: '123456789',
        employeeId: 'EMP-1001',
        role: 'admin',
        branch: branch.id,
        monthlyDisbursalTarget: 5_000_000,
        monthlyCollectionTarget: 2_500_000,
        isActive: true,
      },
    })
    console.log('Created admin user: bank@gmail.com / 123456789')
  }

  // 3. Seed Loan Products
  const productSeeds = [
    {
      name: 'Home Loans',
      code: 'HOME',
      interestRateMin: 8.5,
      interestRateMax: 10.2,
      maxTenureMonths: 240,
      displayOrder: 1,
    },
    {
      name: 'Business Loans',
      code: 'BIZ',
      interestRateMin: 11.5,
      interestRateMax: 15.0,
      maxTenureMonths: 60,
      displayOrder: 2,
    },
    {
      name: 'Personal Loans',
      code: 'PERS',
      interestRateMin: 10.8,
      interestRateMax: 16.5,
      maxTenureMonths: 60,
      displayOrder: 3,
    },
    {
      name: 'Vehicle Loans',
      code: 'VEH',
      interestRateMin: 9.2,
      interestRateMax: 12.5,
      maxTenureMonths: 84,
      displayOrder: 4,
    },
  ]

  const productsByCode: Record<string, number> = {}
  for (const prod of productSeeds) {
    let existing = (
      await payload.find({
        collection: 'loan-products',
        where: { code: { equals: prod.code } },
        limit: 1,
      })
    ).docs[0]

    if (!existing) {
      existing = await payload.create({
        collection: 'loan-products',
        data: { ...prod, isActive: true },
      })
      console.log(`Created product: ${prod.name}`)
    }
    productsByCode[prod.code] = Number(existing.id)
  }

  // Check if loans already seeded
  const existingLoans = await payload.find({
    collection: 'loans',
    where: { branch: { equals: branch.id } },
    limit: 1,
  })

  if (existingLoans.totalDocs > 0) {
    console.log('Loans & Collections already seeded. Skipping duplicate creation.')
    process.exit(0)
  }

  // 4. Seed Realistic Loans across 90 days (30-day total ≈ ₹1.5Cr matching reference UI!)
  const loanDefinitions: Array<{
    borrowerName: string
    productCode: string
    amount: number
    disbursedDaysAgo: number
    status: 'active' | 'closed' | 'overdue'
    closedDaysAgo?: number
    closureAmount?: number
  }> = [
    // Current 30 days — Home Loans (Total = ₹62L)
    { borrowerName: 'Rajesh Sharma', productCode: 'HOME', amount: 1_800_000, disbursedDaysAgo: 27, status: 'active' },
    { borrowerName: 'Priya Deshmukh', productCode: 'HOME', amount: 1_500_000, disbursedDaysAgo: 21, status: 'active' },
    { borrowerName: 'Vikram Kulkarni', productCode: 'HOME', amount: 1_400_000, disbursedDaysAgo: 12, status: 'active' },
    { borrowerName: 'Sneha Joshi', productCode: 'HOME', amount: 1_500_000, disbursedDaysAgo: 3, status: 'active' },

    // Current 30 days — Business Loans (Total = ₹44L)
    { borrowerName: 'Apex Textiles Pvt Ltd', productCode: 'BIZ', amount: 1_200_000, disbursedDaysAgo: 25, status: 'active' },
    { borrowerName: 'Mehta Logistics', productCode: 'BIZ', amount: 1_100_000, disbursedDaysAgo: 16, status: 'active' },
    { borrowerName: 'Shree Sai Traders', productCode: 'BIZ', amount: 1_200_000, disbursedDaysAgo: 9, status: 'active' },
    { borrowerName: 'Navkar Pharma', productCode: 'BIZ', amount: 900_000, disbursedDaysAgo: 2, status: 'active' },

    // Current 30 days — Personal Loans (Total = ₹28L)
    { borrowerName: 'Ananya Verma', productCode: 'PERS', amount: 800_000, disbursedDaysAgo: 24, status: 'active' },
    { borrowerName: 'Rohan Malhotra', productCode: 'PERS', amount: 700_000, disbursedDaysAgo: 15, status: 'active' },
    { borrowerName: 'Kavita Nair', productCode: 'PERS', amount: 700_000, disbursedDaysAgo: 7, status: 'active' },
    { borrowerName: 'Siddharth Rao', productCode: 'PERS', amount: 600_000, disbursedDaysAgo: 1, status: 'active' },

    // Current 30 days — Vehicle Loans (Total = ₹16L)
    { borrowerName: 'Deepak Patil', productCode: 'VEH', amount: 500_000, disbursedDaysAgo: 22, status: 'active' },
    { borrowerName: 'Neha Kapoor', productCode: 'VEH', amount: 600_000, disbursedDaysAgo: 11, status: 'active' },
    { borrowerName: 'Arjun Menon', productCode: 'VEH', amount: 500_000, disbursedDaysAgo: 4, status: 'active' },

    // Previous 31–60 days loans (including loans closed across W1–W4 of current 30 days!)
    { borrowerName: 'Suresh Iyer', productCode: 'HOME', amount: 1_500_000, disbursedDaysAgo: 52, status: 'closed', closedDaysAgo: 26, closureAmount: 1_000_000 },
    { borrowerName: 'Global Packaging Co', productCode: 'BIZ', amount: 1_600_000, disbursedDaysAgo: 48, status: 'closed', closedDaysAgo: 18, closureAmount: 1_500_000 },
    { borrowerName: 'Manish Gupta', productCode: 'HOME', amount: 1_800_000, disbursedDaysAgo: 45, status: 'closed', closedDaysAgo: 11, closureAmount: 1_800_000 },
    { borrowerName: 'Kiran Enterprises', productCode: 'BIZ', amount: 2_500_000, disbursedDaysAgo: 40, status: 'closed', closedDaysAgo: 3, closureAmount: 2_500_000 },
    { borrowerName: 'Pooja Shetty', productCode: 'HOME', amount: 1_900_000, disbursedDaysAgo: 55, status: 'active' },
    { borrowerName: 'Nitin Sawant', productCode: 'BIZ', amount: 1_200_000, disbursedDaysAgo: 49, status: 'overdue' },
    { borrowerName: 'Meera Krishnan', productCode: 'PERS', amount: 900_000, disbursedDaysAgo: 44, status: 'active' },
    { borrowerName: 'Tarun Bhatia', productCode: 'VEH', amount: 700_000, disbursedDaysAgo: 38, status: 'active' },

    // 61–85 days ago loans (for 90-day view)
    { borrowerName: 'Ashok Agarwal', productCode: 'HOME', amount: 2_200_000, disbursedDaysAgo: 80, status: 'closed', closedDaysAgo: 42, closureAmount: 1_900_000 },
    { borrowerName: 'Zenith Engineering', productCode: 'BIZ', amount: 1_800_000, disbursedDaysAgo: 74, status: 'active' },
    { borrowerName: 'Ritu Saxena', productCode: 'PERS', amount: 850_000, disbursedDaysAgo: 68, status: 'active' },
    { borrowerName: 'Harshvardhan Kale', productCode: 'VEH', amount: 650_000, disbursedDaysAgo: 64, status: 'active' },
  ]

  const createdLoansByProduct: Record<string, number[]> = {
    HOME: [],
    BIZ: [],
    PERS: [],
    VEH: [],
  }

  for (let i = 0; i < loanDefinitions.length; i++) {
    const def = loanDefinitions[i]
    const doc = await payload.create({
      collection: 'loans',
      data: {
        loanAccountNumber: `LN-2026-${String(100100 + i)}`,
        borrowerName: def.borrowerName,
        borrowerPhone: `+91 9820${String(100000 + i * 37).slice(0, 6)}`,
        branch: branch.id,
        product: productsByCode[def.productCode],
        officer: adminUser.id,
        principalAmount: def.amount,
        interestRate: def.productCode === 'HOME' ? 8.85 : def.productCode === 'BIZ' ? 12.5 : 11.2,
        tenureMonths: def.productCode === 'HOME' ? 180 : 48,
        disbursalDate: daysAgo(def.disbursedDaysAgo),
        status: def.status,
        closureDate: def.closedDaysAgo !== undefined ? daysAgo(def.closedDaysAgo) : undefined,
        closureAmount: def.closureAmount,
      },
    })
    createdLoansByProduct[def.productCode].push(Number(doc.id))
  }
  console.log(`Seeded ${loanDefinitions.length} loans for Mumbai Main Branch`)

  // 5. Seed Verified Collections across 60 days (Current 30 days = ₹80L: Home 32L, Biz 22L, Pers 16L, Veh 10L)
  const collectionSeeds: Array<{
    productCode: string
    amount: number
    daysAgo: number
    mode: 'nach' | 'upi' | 'neft' | 'cheque'
  }> = [
    // Current 30 days — Home Loans (₹32L)
    { productCode: 'HOME', amount: 800_000, daysAgo: 28, mode: 'nach' },
    { productCode: 'HOME', amount: 800_000, daysAgo: 20, mode: 'neft' },
    { productCode: 'HOME', amount: 800_000, daysAgo: 12, mode: 'nach' },
    { productCode: 'HOME', amount: 800_000, daysAgo: 4, mode: 'nach' },

    // Current 30 days — Business Loans (₹22L)
    { productCode: 'BIZ', amount: 550_000, daysAgo: 26, mode: 'neft' },
    { productCode: 'BIZ', amount: 550_000, daysAgo: 18, mode: 'neft' },
    { productCode: 'BIZ', amount: 550_000, daysAgo: 10, mode: 'cheque' },
    { productCode: 'BIZ', amount: 550_000, daysAgo: 2, mode: 'neft' },

    // Current 30 days — Personal Loans (₹16L)
    { productCode: 'PERS', amount: 400_000, daysAgo: 25, mode: 'upi' },
    { productCode: 'PERS', amount: 400_000, daysAgo: 17, mode: 'nach' },
    { productCode: 'PERS', amount: 400_000, daysAgo: 9, mode: 'upi' },
    { productCode: 'PERS', amount: 400_000, daysAgo: 1, mode: 'nach' },

    // Current 30 days — Vehicle Loans (₹10L)
    { productCode: 'VEH', amount: 250_000, daysAgo: 23, mode: 'nach' },
    { productCode: 'VEH', amount: 250_000, daysAgo: 15, mode: 'upi' },
    { productCode: 'VEH', amount: 250_000, daysAgo: 7, mode: 'nach' },
    { productCode: 'VEH', amount: 250_000, daysAgo: 3, mode: 'upi' },

    // Previous 31–60 days collections (for authentic up/down comparisons)
    { productCode: 'HOME', amount: 2_900_000, daysAgo: 45, mode: 'nach' },
    { productCode: 'BIZ', amount: 2_400_000, daysAgo: 42, mode: 'neft' },
    { productCode: 'PERS', amount: 1_450_000, daysAgo: 40, mode: 'upi' },
    { productCode: 'VEH', amount: 1_150_000, daysAgo: 38, mode: 'nach' },
  ]

  for (let i = 0; i < collectionSeeds.length; i++) {
    const c = collectionSeeds[i]
    const loanPool = createdLoansByProduct[c.productCode]
    const loanId = loanPool[i % loanPool.length]
    await payload.create({
      collection: 'collections',
      data: {
        receiptNumber: `RCP-2026-${String(500100 + i)}`,
        loan: loanId,
        branch: branch.id,
        product: productsByCode[c.productCode],
        collectedBy: adminUser.id,
        amount: c.amount,
        collectionDate: daysAgo(c.daysAgo),
        paymentMode: c.mode,
        status: 'verified',
      },
    })
  }
  console.log(`Seeded ${collectionSeeds.length} verified collections.`)
  console.log('Seed complete! Admin login: bank@gmail.com / 123456789')
  process.exit(0)
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
