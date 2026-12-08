import type { CollectionConfig } from 'payload'

export const LoanProducts: CollectionConfig = {
  slug: 'loan-products',
  admin: {
    useAsTitle: 'name',
    group: 'Configuration',
    defaultColumns: ['name', 'code', 'interestRateMin', 'interestRateMax', 'displayOrder', 'isActive'],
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
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'interestRateMin',
          type: 'number',
          required: true,
          min: 0,
          max: 100,
          admin: { description: 'Min interest rate (% p.a.)' },
        },
        {
          name: 'interestRateMax',
          type: 'number',
          required: true,
          min: 0,
          max: 100,
          admin: { description: 'Max interest rate (% p.a.)' },
        },
        {
          name: 'maxTenureMonths',
          type: 'number',
          required: true,
          min: 1,
          defaultValue: 60,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'displayOrder',
          type: 'number',
          defaultValue: 1,
          admin: { description: 'Order in Branch Performance Insights' },
        },
        {
          name: 'isActive',
          type: 'checkbox',
          defaultValue: true,
        },
      ],
    },
  ],
}
