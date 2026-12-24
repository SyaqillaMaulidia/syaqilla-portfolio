"use server";
import { cleanup, mediaFields } from "./cleanup";
import { skillIcons } from "@/server/skillIcons";
import { auth, signIn, signOut } from "@/auth";
import { AuthError } from "next-auth";
import { db } from "@/server/db";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export async function login(form: FormData) {
  try {
    await signIn("credentials", {
      email: form.get("email"),
      password: form.get("password"),
      redirectTo: "/admin",
    });
  } catch (e) {
    if (e instanceof AuthError) redirect("/admin?msg=login");
    throw e;
  }
}
export async function logout() {
  await signOut({ redirectTo: "/admin" });
}
async function guard() {
  const session = await auth();
  if (!session?.user?.email) redirect("/admin");
  const admin = await db.portfolioAdmin.findUnique({
    where: { id: 1 },
    select: { email: true },
  });
  if (!admin || admin.email !== session.user.email) redirect("/admin");
}
function checkOriginal(
  form: FormData,
  old: Partial<Record<(typeof mediaFields)[number], string | null>>,
  tab: string,
) {
  for (const key of mediaFields) {
    if (key in old && (old[key] ?? "") !== (form.get("original_" + key) ?? ""))
      redirect("/admin?msg=stale&tab=" + tab);
  }
}
function finish(tab: string, clean = true) {
  revalidatePath("/");
  revalidatePath("/admin");
  redirect("/admin?msg=" + (clean ? "saved" : "cleanup") + "&tab=" + tab);
}
const url = z
  .string()
  .trim()
  .max(2048)
  .refine(
    (v) =>
      !v ||
      (/^https:\/\/[^\s"()]+$/.test(v) && URL.canParse(v)) ||
      /^\/(images|sya)\/[\w./-]+$/.test(v),
  )
  .transform((v) => v || null);
const short = z.string().trim().min(1).max(180);
const body = z.string().trim().min(1).max(10000);
const id = z.coerce.number().int().positive();
export async function saveProfile(form: FormData) {
  await guard();
  const result = z
    .object({
      name: short,
      role: short,
      bio: body,
      email: z.union([z.email(), z.literal("")]).transform((v) => v || null),
      githubUrl: url,
      linkedinUrl: url,
      cvUrl: url,
      photoUrl: url,
    })
    .safeParse(Object.fromEntries(form));
  if (!result.success) redirect("/admin?msg=invalid&tab=profile");
  const old = await db.$transaction(
    async (tx) => {
      const before = await tx.profile.findUnique({ where: { id: 1 } });
      if (before) checkOriginal(form, before, "profile");
      await tx.profile.upsert({
        where: { id: 1 },
        create: { id: 1, ...result.data },
        update: result.data,
      });
      return before;
    },
    { isolationLevel: "Serializable" },
  );
  finish("profile", await cleanup(old, result.data));
}
export async function saveEntry(form: FormData) {
  await guard();
  const result = z
    .object({
      category: z.enum(["PROJECT", "RESEARCH", "CERTIFICATE"]),
      title: short,
      description: z.string().trim().max(10000),
      label: z.string().trim().max(180),
      position: z.coerce.number().int().min(0).max(99999),
      imageUrl: url.default(""),
      videoUrl: url.default(""),
      pdfUrl: url.optional().transform((v) => v ?? null),
      link: url,
      published: z
        .literal("on")
        .optional()
        .transform((v) => v === "on"),
    })
    .safeParse(Object.fromEntries(form));
  if (!result.success) redirect("/admin?msg=invalid");
  const data = result.data;
  if (
    (data.category === "PROJECT" && !data.imageUrl) ||
    (data.category !== "CERTIFICATE" && !data.description) ||
    (data.category === "CERTIFICATE" && !data.pdfUrl && !data.imageUrl) ||
    (data.pdfUrl &&
      !/^https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\/(?:v\d+\/)?syaqilla\/pdfUrl\/[\w-]+\.pdf$/i.test(
        data.pdfUrl,
      )) ||
    (data.category === "RESEARCH" &&
      !data.pdfUrl &&
      !data.link?.startsWith("https://"))
  )
    redirect("/admin?msg=invalid&tab=" + data.category);
  if (data.category !== "PROJECT") data.videoUrl = null;
  if (data.category === "RESEARCH") data.imageUrl = null;
  if (!form.has("id")) {
    await db.entry.create({ data });
    return finish(data.category);
  }
  const where = { id: id.parse(form.get("id")) };
  const old = await db.$transaction(
    async (tx) => {
      const before = await tx.entry.findUniqueOrThrow({ where });
      if (before.category !== data.category) redirect("/admin?msg=invalid");
      checkOriginal(form, before, data.category);
      await tx.entry.update({ where, data });
      return before;
    },
    { isolationLevel: "Serializable" },
  );
  finish(data.category, await cleanup(old, data));
}
export async function remove(form: FormData) {
  await guard();
  if (form.get("confirm") !== "on") redirect("/admin");
  const removed = await db.entry.delete({
    where: { id: id.parse(form.get("id")) },
  });
  finish(removed.category);
}

export async function saveSkill(form: FormData) {
  await guard();
  const result = z
    .object({
      category: z.enum(["technical", "office", "professional"]),
      name: z.string().trim().min(1).max(60),
      icon: z
        .string()
        .trim()
        .toLowerCase()
        .refine((key) => skillIcons.has(key)),
      position: z.coerce.number().int().min(0).max(99999),
      published: z
        .literal("on")
        .optional()
        .transform((v) => v === "on"),
    })
    .safeParse(Object.fromEntries(form));
  if (!result.success) redirect("/admin?tab=skills&msg=skillError");
  try {
    if (form.has("id"))
      await db.skill.update({
        where: { id: id.parse(form.get("id")) },
        data: result.data,
      });
    else await db.skill.create({ data: result.data });
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "P2002")
      redirect("/admin?tab=skills&msg=duplicate");
    throw error;
  }
  finish("skills");
}
export async function deleteSkill(form: FormData) {
  await guard();
  if (form.get("confirm") !== "on") redirect("/admin?tab=skills");
  await db.skill.delete({ where: { id: id.parse(form.get("id")) } });
  finish("skills");
}

export async function signMedia(slot: string, bytes: number, mime: string) {
  await guard();
  const formats: Record<string, string[]> = {
    photoUrl: ["image/png"],
    imageUrl: ["image/jpeg", "image/png", "image/webp"],
    videoUrl: ["video/mp4", "video/webm"],
    cvUrl: ["application/pdf"],
    pdfUrl: ["application/pdf"],
  };
  if (
    !Object.hasOwn(formats, slot) ||
    !formats[slot].includes(mime) ||
    !Number.isSafeInteger(bytes) ||
    bytes < 1 ||
    bytes > (slot === "videoUrl" ? 50 : 10) * 1024 * 1024
  )
    return { error: "File tidak sesuai." };
  try {
    const { v2: cloudinary } = await import("cloudinary");
    const config = process.env.CLOUDINARY_URL
      ? new URL(process.env.CLOUDINARY_URL)
      : null;
    const cloud = process.env.CLOUDINARY_CLOUD_NAME || config?.hostname;
    const api_key =
      process.env.CLOUDINARY_API_KEY ||
      decodeURIComponent(config?.username ?? "");
    const secret =
      process.env.CLOUDINARY_API_SECRET ||
      decodeURIComponent(config?.password ?? "");
    if (
      !cloud ||
      !api_key ||
      !secret ||
      !/^cloudinary:$/.test(config?.protocol ?? "cloudinary:") ||
      !/^[-\w]+$/.test(cloud)
    )
      return { error: "Periksa CLOUDINARY_URL di .env lalu restart server." };
    const resource = slot === "videoUrl" ? "video" : "image";
    const params = {
      timestamp: String(Math.floor(Date.now() / 1000)),
      public_id: "syaqilla/" + slot + "/" + crypto.randomUUID(),
      overwrite: "false",
      allowed_formats: mime === "image/jpeg" ? "jpg,jpeg" : mime.split("/")[1],
    };
    const signature = cloudinary.utils.api_sign_request(params, secret);
    return {
      endpoint:
        "https://api.cloudinary.com/v1_1/" + cloud + "/" + resource + "/upload",
      fields: { ...params, api_key, signature },
    };
  } catch {
    return { error: "Konfigurasi Cloudinary belum valid." };
  }
}
