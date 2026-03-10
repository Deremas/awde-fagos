import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

import { env, flags } from "@/lib/env";
import { createPgPoolConfig } from "@/lib/pg-config";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient | null };

export function getPrismaClient() {
  if (!flags.hasDatabase) {
    return null;
  }

  if (!globalForPrisma.prisma) {
    const adapter = new PrismaPg(
      createPgPoolConfig(env.databaseUrl!, {
        rejectUnauthorized: env.databaseSslRejectUnauthorized,
      }),
    );

    globalForPrisma.prisma = new PrismaClient({
      adapter,
    });
  }

  return globalForPrisma.prisma;
}

export const prisma = getPrismaClient();
