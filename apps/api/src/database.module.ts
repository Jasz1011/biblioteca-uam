import { Global, Module } from "@nestjs/common";
import { createPrismaClient, type PrismaClient } from "@biblioteca-uam/database";

export const PRISMA = Symbol("PRISMA");

@Global()
@Module({
  providers: [
    {
      provide: PRISMA,
      useFactory: (): PrismaClient => createPrismaClient()
    }
  ],
  exports: [PRISMA]
})
export class DatabaseModule {}
