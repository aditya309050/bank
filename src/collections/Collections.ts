import type { CollectionConfig } from 'payload'

export const Collections: CollectionConfig = {
  slug: 'collections',
  admin: {
    useAsTitle: 'receiptNumber',
    group: 'Loan Operations',
    defaultColumns: [
      'receiptNumber',
      'loan',
      'amount',
      'collectionDate',
      'paymentMode',
      'status',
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
      ({ data }) => {
        if (!data) return data
        const next = { ...data }
        if (!next.receiptNumber) {
          const rand = Math.floor(100000 + Math.random() * 900000)
          next.receiptNumber = `RCP-${new Date().getFullYear()}-${rand}`
        }
        return next
      },
    ],
    beforeChange: [
      async ({ data, req }) => {
        if (!data?.loan) return data
        const next = { ...data }

        // Automatically sync branch & product from the linked Loan
        if (!next.branch || !next.product) {
          const loanId = typeof next.loan === 'object' ? next.loan.id : next.loan
          if (loanId) {
            try {
              const loanDoc = await req.payload.findByID({
                collection: 'loans',
                id: loanId,
                depth: 0,
              })
              if (loanDoc) {
                if (!next.branch && loanDoc.branch) next.branch = loanDoc.branch
                if (!next.product && loanDoc.product) next.product = loanDoc.product
              }
            } catch {
              // Ignore lookup errors during bulk seed
            }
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
          name: 'receiptNumber',
          type: 'text',
          unique: true,
          index: true,
          admin: {
            description: 'Auto-generated if left blank (e.g. RCP-2026-839201)',
          },
        },
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'verified',
          index: true,
          options: [
            { label: 'Verified', value: 'verified' },
            { label: 'Pending Clearance', value: 'pending' },
            { label: 'Bounced', value: 'bounced' },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'loan',
          type: 'relationship',
          relationTo: 'loans',
          required: true,
          index: true,
        },
        {
          name: 'amount',
          type: 'number',
          required: true,
          min: 1,
          admin: {
            description: 'Collected amount in INR (e.g. 500000 for ₹5L)',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'collectionDate',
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
          name: 'paymentMode',
          type: 'select',
          required: true,
          defaultValue: 'nach',
          options: [
            { label: 'NACH Auto-Debit', value: 'nach' },
            { label: 'UPI', value: 'upi' },
            { label: 'NEFT / RTGS', value: 'neft' },
            { label: 'Cheque', value: 'cheque' },
            { label: 'Cash', value: 'cash' },
          ],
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
          index: true,
          admin: {
            description: 'Auto-filled from Loan if left blank',
          },
        },
        {
          name: 'product',
          type: 'relationship',
          relationTo: 'loan-products',
          index: true,
          admin: {
            description: 'Auto-filled from Loan if left blank',
          },
        },
        {
          name: 'collectedBy',
          type: 'relationship',
          relationTo: 'users',
          index: true,
        },
      ],
    },
    {
      name: 'remarks',
      type: 'text',
    },
  ],
}
