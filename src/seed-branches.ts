import 'dotenv/config'
import pg from 'pg'
import { getPayload } from 'payload'
import config from './payload.config'

function daysAgo(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() - days)
  d.setHours(10, 30, 0, 0)
  return d.toISOString()
}

async function ensureColumns() {
  const client = new pg.Client({
    connectionString:
      process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.DATABASE_URI,
  })
  await client.connect()
  await client.query(`
    ALTER TABLE branches
    ADD COLUMN IF NOT EXISTS branch_login_email varchar,
    ADD COLUMN IF NOT EXISTS branch_login_password varchar;
  `)
  await client.end()
  console.log('Verified branches login columns in PostgreSQL.')
}

async function seedMultiBranches() {
  await ensureColumns()

  const payload = await getPayload({ config })

  // Fetch existing products
  const productsRes = await payload.find({ collection: 'loan-products', limit: 20 })
  const productsByCode: Record<string, number> = {}
  for (const p of productsRes.docs) {
    productsByCode[String(p.code)] = Number(p.id)
  }

  const branchSpecs = [
    {
      name: 'Biharsharif Branch',
      code: 'BHS-001',
      city: 'Biharsharif',
      region: 'Bihar Zone',
      email: 'biharsharif@bank.com',
      password: '123456789',
      monthlyDisbursalTarget: 9_500_000, // ₹95L
      monthlyCollectionTarget: 5_200_000, // ₹52L
      monthlyClosureTarget: 1_500_000, // ₹15L
      loans: [
        { acct: 'LN-BHS-2001', borrower: 'Ravi Shankar Prasad', phone: '+91 9431011001', prod: 'HOME', amt: 2_400_000, days: 26, status: 'active' as const },
        { acct: 'LN-BHS-2002', borrower: 'Nalanda Agro Traders', phone: '+91 9431011002', prod: 'BIZ', amt: 1_800_000, days: 20, status: 'active' as const },
        { acct: 'LN-BHS-2003', borrower: 'Sunita Kumari', phone: '+91 9431011003', prod: 'PERS', amt: 650_000, days: 14, status: 'active' as const },
        { acct: 'LN-BHS-2004', borrower: 'Manoj Kumar Sinha', phone: '+91 9431011004', prod: 'VEH', amt: 850_000, days: 9, status: 'active' as const },
        { acct: 'LN-BHS-2005', borrower: 'Magadh Hardware Mart', phone: '+91 9431011005', prod: 'BIZ', amt: 1_450_000, days: 4, status: 'active' as const },
        { acct: 'LN-BHS-2006', borrower: 'Deepak Verma', phone: '+91 9431011006', prod: 'HOME', amt: 1_650_000, days: 2, status: 'pending' as const },
        { acct: 'LN-BHS-2007', borrower: 'Kishore Textiles', phone: '+91 9431011007', prod: 'BIZ', amt: 1_200_000, days: 48, status: 'closed' as const, closedDays: 19, closureAmt: 1_100_000 },
        { acct: 'LN-BHS-2008', borrower: 'Anita Devi', phone: '+91 9431011008', prod: 'HOME', amt: 1_500_000, days: 44, status: 'closed' as const, closedDays: 5, closureAmt: 1_500_000 },
      ],
      collections: [
        { rcp: 'RCP-BHS-3001', prod: 'HOME', amt: 1_400_000, days: 24, mode: 'nach' as const },
        { rcp: 'RCP-BHS-3002', prod: 'BIZ', amt: 1_250_000, days: 17, mode: 'neft' as const },
        { rcp: 'RCP-BHS-3003', prod: 'PERS', amt: 900_000, days: 10, mode: 'upi' as const },
        { rcp: 'RCP-BHS-3004', prod: 'VEH', amt: 650_000, days: 3, mode: 'nach' as const },
        { rcp: 'RCP-BHS-3005', prod: 'HOME', amt: 750_000, days: 1, mode: 'upi' as const },
      ],
    },
    {
      name: 'Patna Branch',
      code: 'PAT-002',
      city: 'Patna',
      region: 'Bihar Zone',
      email: 'patna@bank.com',
      password: '123456789',
      monthlyDisbursalTarget: 14_000_000, // ₹1.4Cr
      monthlyCollectionTarget: 7_800_000, // ₹78L
      monthlyClosureTarget: 2_200_000, // ₹22L
      loans: [
        { acct: 'LN-PAT-4001', borrower: 'Pataliputra Infra Pvt Ltd', phone: '+91 9934022001', prod: 'BIZ', amt: 3_200_000, days: 27, status: 'active' as const },
        { acct: 'LN-PAT-4002', borrower: 'Alok Kumar Jha', phone: '+91 9934022002', prod: 'HOME', amt: 2_900_000, days: 21, status: 'active' as const },
        { acct: 'LN-PAT-4003', borrower: 'Shweta Singh', phone: '+91 9934022003', prod: 'HOME', amt: 2_300_000, days: 15, status: 'active' as const },
        { acct: 'LN-PAT-4004', borrower: 'Kankarbagh Motors', phone: '+91 9934022004', prod: 'VEH', amt: 1_400_000, days: 11, status: 'active' as const },
        { acct: 'LN-PAT-4005', borrower: 'Prashant Thakur', phone: '+91 9934022005', prod: 'PERS', amt: 1_100_000, days: 6, status: 'active' as const },
        { acct: 'LN-PAT-4006', borrower: 'Boring Road Diagnostics', phone: '+91 9934022006', prod: 'BIZ', amt: 1_900_000, days: 2, status: 'active' as const },
        { acct: 'LN-PAT-4007', borrower: 'Rameshwar Traders', phone: '+91 9934022007', prod: 'BIZ', amt: 1_800_000, days: 46, status: 'closed' as const, closedDays: 22, closureAmt: 1_600_000 },
        { acct: 'LN-PAT-4008', borrower: 'Nidhi Mishra', phone: '+91 9934022008', prod: 'HOME', amt: 2_200_000, days: 40, status: 'closed' as const, closedDays: 4, closureAmt: 2_200_000 },
      ],
      collections: [
        { rcp: 'RCP-PAT-5001', prod: 'HOME', amt: 2_100_000, days: 25, mode: 'nach' as const },
        { rcp: 'RCP-PAT-5002', prod: 'BIZ', amt: 1_950_000, days: 18, mode: 'neft' as const },
        { rcp: 'RCP-PAT-5003', prod: 'PERS', amt: 1_300_000, days: 11, mode: 'upi' as const },
        { rcp: 'RCP-PAT-5004', prod: 'VEH', amt: 1_150_000, days: 5, mode: 'nach' as const },
        { rcp: 'RCP-PAT-5005', prod: 'HOME', amt: 1_100_000, days: 2, mode: 'neft' as const },
      ],
    },
  ]

  for (const spec of branchSpecs) {
    let branch = (
      await payload.find({
        collection: 'branches',
        where: { code: { equals: spec.code } },
        limit: 1,
        overrideAccess: true,
      })
    ).docs[0]

    if (!branch) {
      branch = await payload.create({
        collection: 'branches',
        data: {
          name: spec.name,
          code: spec.code,
          city: spec.city,
          region: spec.region,
          branchLoginEmail: spec.email,
          branchLoginPassword: spec.password,
          monthlyDisbursalTarget: spec.monthlyDisbursalTarget,
          monthlyCollectionTarget: spec.monthlyCollectionTarget,
          monthlyClosureTarget: spec.monthlyClosureTarget,
          isActive: true,
        },
        overrideAccess: true,
      })
      console.log(`Created ${spec.name} (${spec.code}) -> Login: ${spec.email} / ${spec.password}`)
    }

    // Fetch the auto-created branch manager user
    const mgr = (
      await payload.find({
        collection: 'users',
        where: { email: { equals: spec.email } },
        limit: 1,
        overrideAccess: true,
      })
    ).docs[0]

    const mgrId = mgr ? Number(mgr.id) : undefined
    const loanIdsByProd: Record<string, number[]> = { HOME: [], BIZ: [], PERS: [], VEH: [] }

    for (const l of spec.loans) {
      let existingLoan = (
        await payload.find({
          collection: 'loans',
          where: { loanAccountNumber: { equals: l.acct } },
          limit: 1,
          overrideAccess: true,
        })
      ).docs[0]

      if (!existingLoan) {
        existingLoan = await payload.create({
          collection: 'loans',
          data: {
            loanAccountNumber: l.acct,
            borrowerName: l.borrower,
            borrowerPhone: l.phone,
            branch: branch.id,
            product: productsByCode[l.prod],
            officer: mgrId,
            principalAmount: l.amt,
            interestRate: l.prod === 'HOME' ? 8.9 : 12.2,
            tenureMonths: l.prod === 'HOME' ? 180 : 48,
            disbursalDate: daysAgo(l.days),
            status: l.status,
            closureDate: l.closedDays ? daysAgo(l.closedDays) : undefined,
            closureAmount: l.closureAmt,
          },
          overrideAccess: true,
        })
      }
      loanIdsByProd[l.prod].push(Number(existingLoan.id))
    }

    for (const c of spec.collections) {
      const existingCol = (
        await payload.find({
          collection: 'collections',
          where: { receiptNumber: { equals: c.rcp } },
          limit: 1,
          overrideAccess: true,
        })
      ).docs[0]

      if (!existingCol) {
        const pool = loanIdsByProd[c.prod]
        const loanId = pool[0]
        if (loanId) {
          await payload.create({
            collection: 'collections',
            data: {
              receiptNumber: c.rcp,
              loan: loanId,
              branch: branch.id,
              product: productsByCode[c.prod],
              collectedBy: mgrId,
              amount: c.amt,
              collectionDate: daysAgo(c.days),
              paymentMode: c.mode,
              status: 'verified',
            },
            overrideAccess: true,
          })
        }
      }
    }
    console.log(`Synced loans & collections for ${spec.name}.`)
  }

  console.log('Multi-branch seed complete!')
  process.exit(0)
}

seedMultiBranches().catch((err) => {
  console.error('Multi-branch seed failed:', err)
  process.exit(1)
})
