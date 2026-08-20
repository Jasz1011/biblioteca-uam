import "dotenv/config";
import { defineConfig } from "prisma/config";

const developmentUrl =
  "postgresql://biblioteca_dev:development-only@localhost:55433/biblioteca_uam?schema=public";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts"
  },
  datasource: {
    url: process.env.DATABASE_URL ?? developmentUrl
  }
});
