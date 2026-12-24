import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { randomBytes } from "node:crypto";

const prisma = new PrismaClient();

const email = process.argv[2]?.trim().toLowerCase();

async function main() {
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    throw new Error("Masukkan email yang valid.");
  }

  const existingAdmin = await prisma.portfolioAdmin.findUnique({
    where: { id: 1 },
  });

  if (existingAdmin) {
    console.log("Akun admin sudah tersedia.");
    return;
  }

  const password = randomBytes(21).toString("base64url");

  const passwordHash = await hash(password, 12);

  await prisma.$transaction([
    prisma.portfolioAdmin.create({
      data: {
        id: 1,
        email,
        passwordHash,
      },
    }),

    prisma.profile.upsert({
      where: { id: 1 },
      update: {},
      create: {
        id: 1,
        name: "Syaqilla Maulidia",
        role: "Frontend Developer & Research Enthusiast",
      },
    }),
  ]);

  console.log("Akun admin berhasil dibuat!");
  console.log("Email:", email);
  console.log("Password:", password);
  console.log("Simpan password ini dengan aman.");
}

main()
  .catch((error) => {
    console.error("Gagal membuat admin:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
