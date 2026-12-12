import type { CollectionConfig } from 'payload'

export const Loans: CollectionConfig = {
  slug: 'loans',
  admin: {
    useAsTitle: 'loanAccountNumber',
    group: 'Loan Operations',
    defaultColumns: [
      'loanAccountNumber',
      'borrowerName',
      'product',
      'principalAmount',
      'status',
      'disbursalDate',
    ],
  },
  access: {
    read: ({ req: { user } }) => {
      if (!user || user.role === 'admin') return true
      const branchId = typeof user.branch === 'object' ? user.branch?.id : user.branch
      return branchId ? { branch: { equals: branchId } } : false
    },
    create: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => {
      if (!user) return false
      if (user.role === 'admin') return true
      const branchId = typeof user.branch === 'object' ? user.branch?.id : user.branch
      return branchId ? { branch: { equals: branchId } } : false
    },
    delete: ({ req: { user } }) => Boolean(user && user.role === 'admin'),
  },
  hooks: {
    beforeValidate: [
      ({ data, req }) => {
        if (!data) return data
        const next = { ...data }

        // Auto-stamp branch & officer for non-admin branch staff
        if (req.user && req.user.role !== 'admin') {
          const userBranch =
            typeof req.user.branch === 'object' ? req.user.branch?.id : req.user.branch
          if (userBranch) next.branch = userBranch
          if (!next.officer) next.officer = req.user.id
        }

        if (!next.loanAccountNumber) {
          const rand = Math.floor(100000 + Math.random() * 900000)
          next.loanAccountNumber = `LN-${new Date().getFullYear()}-${rand}`
        }

        if (next.status === 'closed') {
          if (!next.closureDate) {
            next.closureDate = new Date().toISOString()
          }
          if (!next.closureAmount && next.principalAmount) {
            next.closureAmount = next.principalAmount
          }
        }

        return next
      },
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'loanAccountNumber',
          type: 'text',
          unique: true,
          index: true,
          admin: {
            description: 'Auto-generated if left blank (e.g. LN-2026-482910)',
          },
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'active',
          index: true,
          options: [
            { label: 'Pending Approval', value: 'pending' },
            { label: 'Active', value: 'active' },
            { label: 'Closed', value: 'closed' },
            { label: 'Overdue', value: 'overdue' },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'borrowerName',
          type: 'text',
          required: true,
        },
        {
          name: 'borrowerPhone',
          type: 'text',
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'branch',
          type: 'relationship',
          relationTo: 'branches',
          required: true,
          index: true,
        },
        {
          name: 'product',
          type: 'relationship',
          relationTo: 'loan-products',
          required: true,
          index: true,
        },
        {
          name: 'officer',
          type: 'relationship',
          relationTo: 'users',
          index: true,
          admin: {
            description: 'Assigned loan officer (optional)',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'principalAmount',
          type: 'number',
          required: true,
          min: 1000,
          admin: {
            description: 'Disbursed principal in INR (e.g. 1500000 for ₹15L)',
          },
        },
        {
          name: 'interestRate',
          type: 'number',
          required: true,
          defaultValue: 10.5,
          min: 0,
          max: 100,
          admin: {
            description: 'Annual interest rate (%)',
          },
        },
        {
          name: 'tenureMonths',
          type: 'number',
          required: true,
          defaultValue: 36,
          min: 1,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'disbursalDate',
          type: 'date',
          required: true,
          index: true,
          admin: {
            date: {
              pickerAppearance: 'dayOnly',
            },
          },
        },
        {
          name: 'closureDate',
          type: 'date',
          index: true,
          admin: {
            date: {
              pickerAppearance: 'dayOnly',
            },
            description: 'Populated when loan status is Closed',
          },
        },
        {
          name: 'closureAmount',
          type: 'number',
          min: 0,
          admin: {
            description: 'Final closure settlement in INR (defaults to principal)',
          },
        },
      ],
    },
    {
      name: 'notes',
      type: 'textarea',
    },
  ],
}
