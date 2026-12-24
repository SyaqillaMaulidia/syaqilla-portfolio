import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
const initial = [
  "Next.js",
  "JavaScript",
  "TypeScript",
  "Tailwind CSS",
  "Bootstrap",
  "Flutter",
  "Dart",
  "PHP",
  "MongoDB",
  "PostgreSQL",
  "GitHub",
  "GitLab",
];
try {
  if (await db.skill.count())
    console.log("Tabel Skill sudah berisi data. Tidak ada perubahan.");
  else {
    const result = await db.skill.createMany({
      data: initial.map((name, index) => ({
        name,
        icon: name.toLowerCase().replace(".", "dot").replaceAll(" ", ""),
        position: (index + 1) * 10,
        published: true,
      })),
      skipDuplicates: true,
    });
    console.log(result.count, "skill ditambahkan.");
  }
} finally {
  await db.$disconnect();
}
