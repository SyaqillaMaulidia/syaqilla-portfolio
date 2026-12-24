import type { Profile, Entry } from "@prisma/client";
import { db } from "./db";

const base: Profile = {
  id: 1,
  name: "Syaqilla Maulidia",
  role: "Frontend Developer & Research Enthusiast",
  bio: "I’m an Informatics student exploring how people use the web. I love building interfaces and asking what makes them easier to use.",
  email: null,
  photoUrl: null,
  cvUrl: null,
  githubUrl: null,
  linkedinUrl: null,
};

export async function portfolio() {
  if (process.env.PORTFOLIO_DB !== "true") {
    const demo = process.env.NODE_ENV === "development";

    const entries: Entry[] = demo
      ? [
          {
            id: 1,
            category: "PROJECT",
            title: "Studyspace",
            description:
              "A semester planner that puts the next deadline beside today’s study list.",
            label: "Next.js · TypeScript",
            imageUrl: null,
            videoUrl: null,
            pdfUrl: null,
            link: null,
            published: false,
            position: 0,
          },
          {
            id: 2,
            category: "PROJECT",
            title: "Leaf & Co.",
            description:
              "A plant catalog that filters by sunlight, watering schedule and room size.",
            label: "React · UI design",
            imageUrl: null,
            videoUrl: null,
            pdfUrl: null,
            link: null,
            published: false,
            position: 1,
          },
          {
            id: 3,
            category: "RESEARCH",
            title: "When do students pause during sign-up?",
            description:
              "A proposed usability study comparing how students interpret two versions of a registration form.",
            label: "Study idea · HCI",
            imageUrl: null,
            videoUrl: null,
            pdfUrl: null,
            link: null,
            published: false,
            position: 2,
          },
          {
            id: 4,
            category: "CERTIFICATE",
            title: "Accessible Web Design",
            description: "Sample certificate for previewing the layout.",
            label: "Demo Academy",
            imageUrl: "/sya/sample.svg",
            videoUrl: null,
            pdfUrl: null,
            link: null,
            published: false,
            position: 3,
          },
        ]
      : [];

    return { profile: base, entries, demo };
  }

  const [profile, entries] = await Promise.all([
    db.profile.findUnique({
      where: { id: 1 },
    }),

    db.entry.findMany({
      where: { published: true },
      orderBy: [{ position: "asc" }, { id: "desc" }],
    }),
  ]);

  return {
    profile: profile ?? base,
    entries,
    demo: false,
  };
}
