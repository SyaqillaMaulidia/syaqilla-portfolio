import { PrismaClient } from "@prisma/client";
const local = globalThis as typeof globalThis & { syaDb?: PrismaClient };
export const db = (local.syaDb ??= new PrismaClient());
