import type { CollectionConfig } from 'payload'

export const Branches: CollectionConfig = {
  slug: 'branches',
  admin: {
    useAsTitle: 'name',
    group: 'Organization',
    defaultColumns: ['name', 'code', 'city', 'branchLoginEmail', 'monthlyDisbursalTarget', 'isActive'],
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => Boolean(user && user.role === 'admin'),
    update: ({ req: { user } }) => {
      if (!user) return false
      if (user.role === 'admin') return true
      const branchId = typeof user.branch === 'object' ? user.branch?.id : user.branch
      return branchId ? { id: { equals: branchId } } : false
    },
    delete: ({ req: { user } }) => Boolean(user && user.role === 'admin'),
  },
  hooks: {
    afterChange: [
      async ({ doc, req }) => {
        const email = typeof doc.branchLoginEmail === 'string' ? doc.branchLoginEmail.trim().toLowerCase() : ''
        const password = typeof doc.branchLoginPassword === 'string' ? doc.branchLoginPassword.trim() : ''

        if (!email || !password) return doc

        try {
          const existing = await req.payload.find({
            collection: 'users',
            where: { email: { equals: email } },
            limit: 1,
            overrideAccess: true,
            req,
          })

          if (existing.docs.length > 0) {
            await req.payload.update({
              collection: 'users',
              id: existing.docs[0].id,
              data: {
                name: `${doc.name} Manager`,
                password,
                branch: doc.id,
                role: existing.docs[0].role === 'admin' ? 'admin' : 'branch_manager',
                isActive: true,
              },
              overrideAccess: true,
              req,
            })
          } else {
            await req.payload.create({
              collection: 'users',
              data: {
                name: `${doc.name} Manager`,
                email,
                password,
                employeeId: `MGR-${String(doc.code || doc.id).toUpperCase()}`,
                role: 'branch_manager',
                branch: doc.id,
                monthlyDisbursalTarget: Math.round(Number(doc.monthlyDisbursalTarget || 10_000_000) * 0.45),
                monthlyCollectionTarget: Math.round(Number(doc.monthlyCollectionTarget || 5_000_000) * 0.45),
                isActive: true,
              },
              overrideAccess: true,
              req,
            })
          }

          // Clear plaintext password from branch document once synced to hashed auth Users table
          await req.payload.update({
            collection: 'branches',
            id: doc.id,
            data: {
              branchLoginPassword: '',
            },
            overrideAccess: true,
            req,
          })
        } catch (err) {
          req.payload.logger.error(`[Branches.afterChange] Failed to sync branch login user: ${String(err)}`)
        }

        return doc
      },
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          admin: {
            description: 'e.g. Biharsharif Branch, Patna Branch',
          },
        },
        {
          name: 'code',
          type: 'text',
          required: true,
          unique: true,
          index: true,
          admin: {
            description: 'Unique branch code (e.g. BHS-001, PAT-002)',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'city',
          type: 'text',
          required: true,
        },
        {
          name: 'region',
          type: 'text',
          required: true,
          admin: {
            description: 'e.g. Bihar Zone, West Zone',
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Branch Login Credentials (Auto-creates Branch Login Account)',
      admin: {
        initCollapsed: false,
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'branchLoginEmail',
              type: 'email',
              admin: {
                description: 'Branch Login ID / Email (e.g. biharsharif@bank.com)',
              },
            },
            {
              name: 'branchLoginPassword',
              type: 'text',
              admin: {
                description: 'Set or reset password (auto-hashed into Users & cleared here on Save)',
              },
            },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'monthlyDisbursalTarget',
          type: 'number',
          required: true,
          defaultValue: 16000000,
          min: 0,
          admin: {
            description: 'Monthly disbursal target in INR (16000000 = ₹1.6Cr)',
          },
        },
        {
          name: 'monthlyCollectionTarget',
          type: 'number',
          required: true,
          defaultValue: 8600000,
          min: 0,
          admin: {
            description: 'Monthly collection target in INR (8600000 = ₹86L)',
          },
        },
        {
          name: 'monthlyClosureTarget',
          type: 'number',
          required: true,
          defaultValue: 2500000,
          min: 0,
          admin: {
            description: 'Weekly peak closure target in INR (2500000 = ₹25L)',
          },
        },
      ],
    },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
    },
  ],
}
