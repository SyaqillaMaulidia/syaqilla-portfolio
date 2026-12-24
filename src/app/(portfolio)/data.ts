import { cache } from "react";
import { portfolio } from "@/server/sya";
export const getPortfolio = cache(portfolio);
export type PortfolioEntry = Awaited<
  ReturnType<typeof portfolio>
>["entries"][number];
export const sections = {
  PROJECT: { name: "Projects", subtitle: "Things I’ve built" },
  RESEARCH: { name: "Research", subtitle: "Things I’m exploring" },
  CERTIFICATE: { name: "Certifications", subtitle: "Things I’ve learned" },
} as const;
export type Category = keyof typeof sections;
export function safeUrl(value: string | null) {
  if (
    value &&
    (/^https:\/\/[^\s"()]+$/.test(value) ||
      /^\/(images|sya)\/[a-zA-Z0-9_./-]+$/.test(value))
  )
    return value;
}
