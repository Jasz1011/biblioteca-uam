import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client.js";

const localDevelopmentUrl =
  "postgresql://biblioteca_dev:development-only@localhost:55433/biblioteca_uam?schema=public";

export function createPrismaClient(databaseUrl = process.env.DATABASE_URL): PrismaClient {
  const connectionString = databaseUrl ?? localDevelopmentUrl;
  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({ adapter });
}

export type { PrismaClient } from "./generated/prisma/client.js";
