import { db } from "@/server/db";
import { v2 as cloudinary } from "cloudinary";

export const mediaFields = [
  "imageUrl",
  "videoUrl",
  "pdfUrl",
  "photoUrl",
  "cvUrl",
] as const;
type Media = Partial<Record<(typeof mediaFields)[number], string | null>>;
export function identify(url: string, cloud: string) {
  const match =
    /^https:\/\/res\.cloudinary\.com\/([\w-]+)\/(image|video)\/upload\/(?:v\d+\/)?(syaqilla\/(imageUrl|photoUrl|cvUrl|pdfUrl|videoUrl)\/[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})\.(png|jpg|jpeg|webp|pdf|mp4|webm)$/.exec(
      url,
    );
  if (
    !match ||
    match[1] !== cloud ||
    (match[2] === "video") !== (match[4] === "videoUrl")
  )
    return null;
  return { publicId: match[3], type: match[2] };
}
async function referenced(publicId: string) {
  const contains = publicId.split("/").pop()!;
  const entry = await db.entry.findFirst({
    where: {
      OR: [
        { imageUrl: { contains } },
        { videoUrl: { contains } },
        { pdfUrl: { contains } },
        { link: { contains } },
      ],
    },
    select: { id: true },
  });
  if (entry) return true;
  return Boolean(
    await db.profile.findFirst({
      where: {
        OR: [
          { photoUrl: { contains } },
          { cvUrl: { contains } },
          { githubUrl: { contains } },
          { linkedinUrl: { contains } },
        ],
      },
      select: { id: true },
    }),
  );
}
// Only called after the transaction commits. Never use submitted URLs as deletion targets.
export async function cleanup(old: Media | null, next: Media) {
  if (!old) return true;
  const changed = mediaFields
    .map((k) => (old[k] !== next[k] ? old[k] : null))
    .filter(
      (v): v is string => !!v && v.startsWith("https://res.cloudinary.com/"),
    );
  if (!changed.length) return true;
  try {
    const config = process.env.CLOUDINARY_URL
      ? new URL(process.env.CLOUDINARY_URL)
      : undefined;
    const cloud_name = process.env.CLOUDINARY_CLOUD_NAME || config?.hostname;
    const api_key =
      process.env.CLOUDINARY_API_KEY ||
      decodeURIComponent(config?.username || "");
    const api_secret =
      process.env.CLOUDINARY_API_SECRET ||
      decodeURIComponent(config?.password || "");
    if (!cloud_name || !api_key || !api_secret) return false;
    const results = await Promise.allSettled(
      changed.map(async (url) => {
        const asset = identify(url, cloud_name);
        if (!asset) return false;
        if (await referenced(asset.publicId)) return true;
        const options = {
          cloud_name,
          api_key,
          api_secret,
          resource_type: asset.type as "image" | "video",
          type: "upload",
          invalidate: true,
          timeout: 10000,
        } as const;
        const result = await cloudinary.uploader.destroy(asset.publicId, options);
        return result.result === "ok" || result.result === "not found";
      }),
    );
    return results.every((r) => r.status === "fulfilled" && r.value);
  } catch {
    return false;
  }
}
