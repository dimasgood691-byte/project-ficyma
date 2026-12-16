import 'dotenv/config';
import 'temporal-polyfill/full/global';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './contract.d.js';
import contractJson from './contract.json' with { type: 'json' };

export const contract = contractFromJson<Contract>(contractJson);

const globalForPrisma = globalThis as unknown as {
  ficymaDb?: ReturnType<typeof postgres<typeof contract>>;
};

export const db =
  globalForPrisma.ficymaDb ??
  postgres({
    contract,
    url: process.env['DATABASE_URL']!,
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.ficymaDb = db;
}
