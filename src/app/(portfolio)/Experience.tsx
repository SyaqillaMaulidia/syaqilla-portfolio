import { db } from "@/server/db";
import { Plus } from "lucide-react";
import s from "./Experience.module.css";
function date(month: string) {
  return new Intl.DateTimeFormat("id-ID", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(month + "-01T00:00:00Z"));
}
export default async function Experience() {
  if (process.env.PORTFOLIO_DB !== "true") return null;
  const items = await db.experience.findMany({
    where: { published: true },
    orderBy: [{ start: "desc" }, { id: "desc" }],
  });
  if (!items.length) return null;
  return (
    <section
      className={s.section}
      id="experience"
      aria-labelledby="experience-heading"
    >
      <h2 id="experience-heading">
        Experience<span>.</span>
      </h2>
      {items.map((item) => {
        const row = (
          <>
            <span className={s.date}>
              <time dateTime={item.start}>{date(item.start)}</time> –{" "}
              {item.end ? (
                <time dateTime={item.end}>{date(item.end)}</time>
              ) : (
                "Sekarang"
              )}
            </span>
            <span className={s.job}>
              <strong>{item.role}</strong>
              <span>{item.organization}</span>
            </span>
            <span className={s.kind}>{item.kind}</span>
            {item.description && <Plus aria-hidden="true" size={21} />}
          </>
        );
        return item.description ? (
          <details key={item.id}>
            <summary className={s.row}>{row}</summary>
            <p>{item.description}</p>
          </details>
        ) : (
          <div key={item.id} className={s.row}>
            {row}
          </div>
        );
      })}
    </section>
  );
}
