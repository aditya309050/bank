import type { CollectionConfig } from 'payload'

export const Branches: CollectionConfig = {
  slug: 'branches',
  admin: {
    useAsTitle: 'name',
    group: 'Organization',
    defaultColumns: ['name', 'code', 'city', 'monthlyDisbursalTarget', 'isActive'],
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
        },
        {
          name: 'code',
          type: 'text',
          required: true,
          unique: true,
          index: true,
          admin: {
            description: 'Unique branch code (e.g. MUM-004)',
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
