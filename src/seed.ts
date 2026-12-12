import 'dotenv/config'
import { getPayload } from 'payload'
import config from './payload.config'

function daysAgo(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() - days)
  d.setHours(10, 30, 0, 0)
  return d.toISOString()
}

async function seed() {
  console.log('Initializing Payload CMS for seeding PostgreSQL...')
  const payload = await getPayload({ config })

  // 1. Seed Branch (Mumbai Main Branch)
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

  // 2. Seed Admin & Branch Staff Users (for realistic Branch vs Personal Performance split)
  const staffSeeds = [
    {
      name: 'Branch Administrator',
      email: 'bank@gmail.com',
      password: '123456789',
      employeeId: 'EMP-1001',
      role: 'admin' as const,
      monthlyDisbursalTarget: 8_000_000, // ₹80L personal target
      monthlyCollectionTarget: 4_000_000,
    },
    {
      name: 'Rohan Deshpande',
      email: 'rohan.officer@bank.local',
      password: 'Password@123',
      employeeId: 'EMP-1002',
      role: 'loan_officer' as const,
      monthlyDisbursalTarget: 4_500_000,
      monthlyCollectionTarget: 2_300_000,
    },
    {
      name: 'Priya Nair',
      email: 'priya.officer@bank.local',
      password: 'Password@123',
      employeeId: 'EMP-1003',
      role: 'loan_officer' as const,
      monthlyDisbursalTarget: 4_000_000,
      monthlyCollectionTarget: 2_100_000,
    },
  ]

  const staffUsers: Record<string, number> = {}
  for (const staff of staffSeeds) {
    let existing = (
      await payload.find({
        collection: 'users',
        where: { email: { equals: staff.email } },
        limit: 1,
      })
    ).docs[0]

    if (!existing) {
      existing = await payload.create({
        collection: 'users',
        data: {
          ...staff,
          branch: branch.id,
          isActive: true,
        },
      })
      console.log(`Created staff user: ${staff.name} (${staff.email})`)
    } else if (staff.email === 'bank@gmail.com') {
      await payload.update({
        collection: 'users',
        id: existing.id,
        data: {
          monthlyDisbursalTarget: staff.monthlyDisbursalTarget,
          monthlyCollectionTarget: staff.monthlyCollectionTarget,
        },
      })
    }
    staffUsers[staff.employeeId] = Number(existing.id)
  }

  const adminId = staffUsers['EMP-1001']
  const officer1Id = staffUsers['EMP-1002']
  const officer2Id = staffUsers['EMP-1003']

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

  // 4. Seed Rich Loans across ALL statuses (active, closed, overdue, pending) & multiple officers
  const loanDefinitions: Array<{
    accountNumber: string
    borrowerName: string
    borrowerPhone: string
    productCode: string
    officerId: number
    amount: number
    disbursedDaysAgo: number
    status: 'pending' | 'active' | 'closed' | 'overdue'
    closedDaysAgo?: number
    closureAmount?: number
  }> = [
    // Current 30 days — Home Loans
    { accountNumber: 'LN-2026-100100', borrowerName: 'Rajesh Sharma', borrowerPhone: '+91 9820100100', productCode: 'HOME', officerId: adminId, amount: 1_800_000, disbursedDaysAgo: 27, status: 'active' },
    { accountNumber: 'LN-2026-100101', borrowerName: 'Priya Deshmukh', borrowerPhone: '+91 9820100137', productCode: 'HOME', officerId: officer1Id, amount: 1_500_000, disbursedDaysAgo: 21, status: 'active' },
    { accountNumber: 'LN-2026-100102', borrowerName: 'Vikram Kulkarni', borrowerPhone: '+91 9820100174', productCode: 'HOME', officerId: adminId, amount: 1_400_000, disbursedDaysAgo: 12, status: 'active' },
    { accountNumber: 'LN-2026-100103', borrowerName: 'Sneha Joshi', borrowerPhone: '+91 9820100211', productCode: 'HOME', officerId: officer2Id, amount: 1_500_000, disbursedDaysAgo: 3, status: 'active' },

    // Current 30 days — Business Loans
    { accountNumber: 'LN-2026-100104', borrowerName: 'Apex Textiles Pvt Ltd', borrowerPhone: '+91 9820100248', productCode: 'BIZ', officerId: adminId, amount: 1_200_000, disbursedDaysAgo: 25, status: 'active' },
    { accountNumber: 'LN-2026-100105', borrowerName: 'Mehta Logistics', borrowerPhone: '+91 9820100285', productCode: 'BIZ', officerId: officer1Id, amount: 1_100_000, disbursedDaysAgo: 16, status: 'active' },
    { accountNumber: 'LN-2026-100106', borrowerName: 'Shree Sai Traders', borrowerPhone: '+91 9820100322', productCode: 'BIZ', officerId: adminId, amount: 1_200_000, disbursedDaysAgo: 9, status: 'active' },
    { accountNumber: 'LN-2026-100107', borrowerName: 'Navkar Pharma', borrowerPhone: '+91 9820100359', productCode: 'BIZ', officerId: officer2Id, amount: 900_000, disbursedDaysAgo: 2, status: 'active' },

    // Current 30 days — Personal Loans
    { accountNumber: 'LN-2026-100108', borrowerName: 'Ananya Verma', borrowerPhone: '+91 9820100396', productCode: 'PERS', officerId: adminId, amount: 800_000, disbursedDaysAgo: 24, status: 'active' },
    { accountNumber: 'LN-2026-100109', borrowerName: 'Rohan Malhotra', borrowerPhone: '+91 9820100433', productCode: 'PERS', officerId: officer1Id, amount: 700_000, disbursedDaysAgo: 15, status: 'active' },
    { accountNumber: 'LN-2026-100110', borrowerName: 'Kavita Nair', borrowerPhone: '+91 9820100470', productCode: 'PERS', officerId: officer2Id, amount: 700_000, disbursedDaysAgo: 7, status: 'active' },
    { accountNumber: 'LN-2026-100111', borrowerName: 'Siddharth Rao', borrowerPhone: '+91 9820100507', productCode: 'PERS', officerId: adminId, amount: 600_000, disbursedDaysAgo: 1, status: 'active' },

    // Current 30 days — Vehicle Loans
    { accountNumber: 'LN-2026-100112', borrowerName: 'Deepak Patil', borrowerPhone: '+91 9820100544', productCode: 'VEH', officerId: officer1Id, amount: 500_000, disbursedDaysAgo: 22, status: 'active' },
    { accountNumber: 'LN-2026-100113', borrowerName: 'Neha Kapoor', borrowerPhone: '+91 9820100581', productCode: 'VEH', officerId: adminId, amount: 600_000, disbursedDaysAgo: 11, status: 'active' },
    { accountNumber: 'LN-2026-100114', borrowerName: 'Arjun Menon', borrowerPhone: '+91 9820100618', productCode: 'VEH', officerId: officer2Id, amount: 500_000, disbursedDaysAgo: 4, status: 'active' },

    // Pending approval & Overdue & Multi-loan repeat customers (so EVERY tab in Loans & Customers shines)
    { accountNumber: 'LN-2026-100201', borrowerName: 'Rajesh Sharma', borrowerPhone: '+91 9820100100', productCode: 'VEH', officerId: adminId, amount: 450_000, disbursedDaysAgo: 2, status: 'pending' },
    { accountNumber: 'LN-2026-100202', borrowerName: 'Omkar Builders', borrowerPhone: '+91 9820100880', productCode: 'BIZ', officerId: officer1Id, amount: 950_000, disbursedDaysAgo: 1, status: 'pending' },
    { accountNumber: 'LN-2026-100203', borrowerName: 'Apex Textiles Pvt Ltd', borrowerPhone: '+91 9820100248', productCode: 'PERS', officerId: officer2Id, amount: 550_000, disbursedDaysAgo: 19, status: 'overdue' },
    { accountNumber: 'LN-2026-100204', borrowerName: 'Sameer Gokhale', borrowerPhone: '+91 9820100912', productCode: 'VEH', officerId: officer1Id, amount: 420_000, disbursedDaysAgo: 28, status: 'overdue' },

    // Previous 31–60 days loans (including loans closed across W1–W4 of current 30 days)
    { accountNumber: 'LN-2026-100115', borrowerName: 'Suresh Iyer', borrowerPhone: '+91 9820100655', productCode: 'HOME', officerId: adminId, amount: 1_500_000, disbursedDaysAgo: 52, status: 'closed', closedDaysAgo: 26, closureAmount: 1_000_000 },
    { accountNumber: 'LN-2026-100116', borrowerName: 'Global Packaging Co', borrowerPhone: '+91 9820100692', productCode: 'BIZ', officerId: officer1Id, amount: 1_600_000, disbursedDaysAgo: 48, status: 'closed', closedDaysAgo: 18, closureAmount: 1_500_000 },
    { accountNumber: 'LN-2026-100117', borrowerName: 'Manish Gupta', borrowerPhone: '+91 9820100729', productCode: 'HOME', officerId: adminId, amount: 1_800_000, disbursedDaysAgo: 45, status: 'closed', closedDaysAgo: 11, closureAmount: 1_800_000 },
    { accountNumber: 'LN-2026-100118', borrowerName: 'Kiran Enterprises', borrowerPhone: '+91 9820100766', productCode: 'BIZ', officerId: officer2Id, amount: 2_500_000, disbursedDaysAgo: 40, status: 'closed', closedDaysAgo: 3, closureAmount: 2_500_000 },
    { accountNumber: 'LN-2026-100119', borrowerName: 'Pooja Shetty', borrowerPhone: '+91 9820100803', productCode: 'HOME', officerId: officer1Id, amount: 1_900_000, disbursedDaysAgo: 55, status: 'active' },
    { accountNumber: 'LN-2026-100120', borrowerName: 'Nitin Sawant', borrowerPhone: '+91 9820100840', productCode: 'BIZ', officerId: officer2Id, amount: 1_200_000, disbursedDaysAgo: 49, status: 'overdue' },
    { accountNumber: 'LN-2026-100121', borrowerName: 'Meera Krishnan', borrowerPhone: '+91 9820100877', productCode: 'PERS', officerId: adminId, amount: 900_000, disbursedDaysAgo: 44, status: 'active' },
    { accountNumber: 'LN-2026-100122', borrowerName: 'Tarun Bhatia', borrowerPhone: '+91 9820100914', productCode: 'VEH', officerId: officer1Id, amount: 700_000, disbursedDaysAgo: 38, status: 'active' },

    // 61–85 days ago loans (for 90-day view)
    { accountNumber: 'LN-2026-100123', borrowerName: 'Ashok Agarwal', borrowerPhone: '+91 9820100951', productCode: 'HOME', officerId: adminId, amount: 2_200_000, disbursedDaysAgo: 80, status: 'closed', closedDaysAgo: 42, closureAmount: 1_900_000 },
    { accountNumber: 'LN-2026-100124', borrowerName: 'Zenith Engineering', borrowerPhone: '+91 9820100988', productCode: 'BIZ', officerId: officer1Id, amount: 1_800_000, disbursedDaysAgo: 74, status: 'active' },
    { accountNumber: 'LN-2026-100125', borrowerName: 'Ritu Saxena', borrowerPhone: '+91 9820101025', productCode: 'PERS', officerId: officer2Id, amount: 850_000, disbursedDaysAgo: 68, status: 'active' },
    { accountNumber: 'LN-2026-100126', borrowerName: 'Harshvardhan Kale', borrowerPhone: '+91 9820101062', productCode: 'VEH', officerId: adminId, amount: 650_000, disbursedDaysAgo: 64, status: 'active' },
  ]

  const createdLoansByProduct: Record<string, number[]> = {
    HOME: [],
    BIZ: [],
    PERS: [],
    VEH: [],
  }

  let newLoansCount = 0
  for (const def of loanDefinitions) {
    const existing = (
      await payload.find({
        collection: 'loans',
        where: { loanAccountNumber: { equals: def.accountNumber } },
        limit: 1,
      })
    ).docs[0]

    if (existing) {
      // Ensure officer assignment reflects realistic branch vs personal split
      await payload.update({
        collection: 'loans',
        id: existing.id,
        data: { officer: def.officerId },
      })
      createdLoansByProduct[def.productCode].push(Number(existing.id))
    } else {
      const doc = await payload.create({
        collection: 'loans',
        data: {
          loanAccountNumber: def.accountNumber,
          borrowerName: def.borrowerName,
          borrowerPhone: def.borrowerPhone,
          branch: branch.id,
          product: productsByCode[def.productCode],
          officer: def.officerId,
          principalAmount: def.amount,
          interestRate:
            def.productCode === 'HOME' ? 8.85 : def.productCode === 'BIZ' ? 12.5 : 11.2,
          tenureMonths: def.productCode === 'HOME' ? 180 : 48,
          disbursalDate: daysAgo(def.disbursedDaysAgo),
          status: def.status,
          closureDate: def.closedDaysAgo !== undefined ? daysAgo(def.closedDaysAgo) : undefined,
          closureAmount: def.closureAmount,
        },
      })
      createdLoansByProduct[def.productCode].push(Number(doc.id))
      newLoansCount++
    }
  }
  console.log(`Loans synced (${newLoansCount} newly added, ${loanDefinitions.length} total).`)

  // 5. Seed Collections across ALL payment modes & statuses (verified, pending, bounced)
  const collectionSeeds: Array<{
    receiptNumber: string
    productCode: string
    amount: number
    daysAgo: number
    mode: 'nach' | 'upi' | 'neft' | 'cheque' | 'cash'
    status: 'verified' | 'pending' | 'bounced'
    collectorId: number
  }> = [
    // Current 30 days — Home Loans (₹32L verified)
    { receiptNumber: 'RCP-2026-500100', productCode: 'HOME', amount: 800_000, daysAgo: 28, mode: 'nach', status: 'verified', collectorId: adminId },
    { receiptNumber: 'RCP-2026-500101', productCode: 'HOME', amount: 800_000, daysAgo: 20, mode: 'neft', status: 'verified', collectorId: officer1Id },
    { receiptNumber: 'RCP-2026-500102', productCode: 'HOME', amount: 800_000, daysAgo: 12, mode: 'nach', status: 'verified', collectorId: adminId },
    { receiptNumber: 'RCP-2026-500103', productCode: 'HOME', amount: 800_000, daysAgo: 4, mode: 'nach', status: 'verified', collectorId: officer2Id },

    // Current 30 days — Business Loans (₹22L verified)
    { receiptNumber: 'RCP-2026-500104', productCode: 'BIZ', amount: 550_000, daysAgo: 26, mode: 'neft', status: 'verified', collectorId: adminId },
    { receiptNumber: 'RCP-2026-500105', productCode: 'BIZ', amount: 550_000, daysAgo: 18, mode: 'neft', status: 'verified', collectorId: officer1Id },
    { receiptNumber: 'RCP-2026-500106', productCode: 'BIZ', amount: 550_000, daysAgo: 10, mode: 'cheque', status: 'verified', collectorId: adminId },
    { receiptNumber: 'RCP-2026-500107', productCode: 'BIZ', amount: 550_000, daysAgo: 2, mode: 'neft', status: 'verified', collectorId: officer2Id },

    // Current 30 days — Personal Loans (₹16L verified)
    { receiptNumber: 'RCP-2026-500108', productCode: 'PERS', amount: 400_000, daysAgo: 25, mode: 'upi', status: 'verified', collectorId: adminId },
    { receiptNumber: 'RCP-2026-500109', productCode: 'PERS', amount: 400_000, daysAgo: 17, mode: 'nach', status: 'verified', collectorId: officer1Id },
    { receiptNumber: 'RCP-2026-500110', productCode: 'PERS', amount: 400_000, daysAgo: 9, mode: 'upi', status: 'verified', collectorId: officer2Id },
    { receiptNumber: 'RCP-2026-500111', productCode: 'PERS', amount: 400_000, daysAgo: 1, mode: 'nach', status: 'verified', collectorId: adminId },

    // Current 30 days — Vehicle Loans (₹10L verified)
    { receiptNumber: 'RCP-2026-500112', productCode: 'VEH', amount: 250_000, daysAgo: 23, mode: 'nach', status: 'verified', collectorId: officer1Id },
    { receiptNumber: 'RCP-2026-500113', productCode: 'VEH', amount: 250_000, daysAgo: 15, mode: 'upi', status: 'verified', collectorId: adminId },
    { receiptNumber: 'RCP-2026-500114', productCode: 'VEH', amount: 250_000, daysAgo: 7, mode: 'nach', status: 'verified', collectorId: officer2Id },
    { receiptNumber: 'RCP-2026-500115', productCode: 'VEH', amount: 250_000, daysAgo: 3, mode: 'upi', status: 'verified', collectorId: adminId },

    // Extra Pending & Bounced & Cash receipts for realistic Collections Ledger
    { receiptNumber: 'RCP-2026-500201', productCode: 'BIZ', amount: 320_000, daysAgo: 1, mode: 'cheque', status: 'pending', collectorId: officer1Id },
    { receiptNumber: 'RCP-2026-500202', productCode: 'PERS', amount: 145_000, daysAgo: 2, mode: 'cash', status: 'pending', collectorId: adminId },
    { receiptNumber: 'RCP-2026-500203', productCode: 'VEH', amount: 85_000, daysAgo: 5, mode: 'cheque', status: 'bounced', collectorId: officer2Id },

    // Previous 31–60 days verified collections
    { receiptNumber: 'RCP-2026-500116', productCode: 'HOME', amount: 2_900_000, daysAgo: 45, mode: 'nach', status: 'verified', collectorId: adminId },
    { receiptNumber: 'RCP-2026-500117', productCode: 'BIZ', amount: 2_400_000, daysAgo: 42, mode: 'neft', status: 'verified', collectorId: officer1Id },
    { receiptNumber: 'RCP-2026-500118', productCode: 'PERS', amount: 1_450_000, daysAgo: 40, mode: 'upi', status: 'verified', collectorId: officer2Id },
    { receiptNumber: 'RCP-2026-500119', productCode: 'VEH', amount: 1_150_000, daysAgo: 38, mode: 'nach', status: 'verified', collectorId: adminId },
  ]

  let newCollsCount = 0
  for (let i = 0; i < collectionSeeds.length; i++) {
    const c = collectionSeeds[i]
    const existing = (
      await payload.find({
        collection: 'collections',
        where: { receiptNumber: { equals: c.receiptNumber } },
        limit: 1,
      })
    ).docs[0]

    if (existing) {
      await payload.update({
        collection: 'collections',
        id: existing.id,
        data: { collectedBy: c.collectorId },
      })
    } else {
      const loanPool = createdLoansByProduct[c.productCode]
      const loanId = loanPool[i % loanPool.length]
      await payload.create({
        collection: 'collections',
        data: {
          receiptNumber: c.receiptNumber,
          loan: loanId,
          branch: branch.id,
          product: productsByCode[c.productCode],
          collectedBy: c.collectorId,
          amount: c.amount,
          collectionDate: daysAgo(c.daysAgo),
          paymentMode: c.mode,
          status: c.status,
        },
      })
      newCollsCount++
    }
  }
  console.log(`Collections synced (${newCollsCount} newly added, ${collectionSeeds.length} total).`)
  console.log('Seed complete! Admin login: bank@gmail.com / 123456789')
  process.exit(0)
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
