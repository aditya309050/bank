import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Branches } from './collections/Branches'
import { LoanProducts } from './collections/LoanProducts'
import { Loans } from './collections/Loans'
import { Collections } from './collections/Collections'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: '— Loan Management Platform',
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Users, Branches, LoanProducts, Loans, Collections],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || 'dev-secret-change-me',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: sqliteAdapter({
    client: {
      url: process.env.DATABASE_URI || 'file:./data/bank.db',
    },
  }),
  sharp,
})
