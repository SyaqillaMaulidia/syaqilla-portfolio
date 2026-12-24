"use server";
import { auth } from "@/auth";
import { db } from "@/server/db";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
async function guard() {
  const session = await auth();
  if (!session?.user?.email) redirect("/admin");
  const admin = await db.portfolioAdmin.findUnique({
    where: { id: 1 },
    select: { email: true },
  });
  if (!admin || admin.email !== session.user.email) redirect("/admin");
}
function finish(tab: string) {
  revalidatePath("/");
  revalidatePath("/admin");
  redirect("/admin?msg=saved&tab=" + tab);
}
const month = z.string().regex(/^[1-9]\d{3}-(0[1-9]|1[0-2])$/);
const title = z.string().trim().min(1).max(160);
const id = z.coerce.number().int().positive();
const schema = z
  .object({
    id: id.optional(),
    role: title,
    organization: title,
    kind: title,
    start: month,
    end: z.union([month, z.literal("")]).transform((v) => v || null),
    description: z.string().trim().max(5000),
    published: z
      .literal("on")
      .optional()
      .transform((v) => v === "on"),
  })
  .refine((e) => !e.end || e.end >= e.start);
export async function saveExperience(form: FormData) {
  await guard();
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect("/admin?tab=experience&msg=invalid");
  const { id: key, ...data } = parsed.data;
  if (key) await db.experience.update({ where: { id: key }, data });
  else await db.experience.create({ data });
  finish("experience");
}
export async function removeExperience(form: FormData) {
  await guard();
  if (form.get("confirm") !== "on") redirect("/admin?tab=experience");
  await db.experience.delete({ where: { id: id.parse(form.get("id")) } });
  finish("experience");
}
