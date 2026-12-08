import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: {
    useAsTitle: 'name',
    group: 'Organization',
    defaultColumns: ['name', 'email', 'role', 'branch', 'isActive'],
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'employeeId',
      type: 'text',
      unique: true,
      index: true,
      admin: {
        description: 'Unique staff identifier (e.g. EMP-1024)',
      },
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'branch_manager',
      options: [
        { label: 'Administrator', value: 'admin' },
        { label: 'Branch Manager', value: 'branch_manager' },
        { label: 'Loan Officer', value: 'loan_officer' },
      ],
    },
    {
      name: 'branch',
      type: 'relationship',
      relationTo: 'branches',
      index: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'monthlyDisbursalTarget',
          type: 'number',
          min: 0,
          admin: {
            description: 'Personal monthly disbursal target (INR)',
          },
        },
        {
          name: 'monthlyCollectionTarget',
          type: 'number',
          min: 0,
          admin: {
            description: 'Personal monthly collection target (INR)',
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
