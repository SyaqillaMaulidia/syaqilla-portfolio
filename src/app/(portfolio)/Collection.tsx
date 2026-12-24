import archive from "./archive.module.css";
import { ArrowUpRight, Award, CalendarDays, Sprout } from "lucide-react";
import {
  getPortfolio,
  safeUrl,
  sections,
  type PortfolioEntry,
  type Category,
} from "./data";
export default async function Collection({ type }: { type: Category }) {
  const { entries } = await getPortfolio();
  const items = entries.filter((entry) => entry.category === type);
  if (!items.length) return null;
  const { name, subtitle } = sections[type];
  return (
    <div className={archive.archive}>
      <section id={name.toLowerCase()}>
        <small>{subtitle}</small>
        <h2>
          {name}
          <span>.</span>
        </h2>
        <div className={type === "PROJECT" ? archive.grid : archive.list}>
          {items.map((entry) => {
            return <ArchiveItem key={entry.id} entry={entry} />;
          })}
        </div>
      </section>
    </div>
  );
}
function ArchiveItem({ entry }: { entry: PortfolioEntry }) {
  const type = entry.category;
  const pdf = safeUrl(entry.pdfUrl);
  const video = type === "PROJECT" ? safeUrl(entry.videoUrl) : undefined;
  const image = type === "RESEARCH" ? undefined : safeUrl(entry.imageUrl),
    link = safeUrl(entry.link);
  const Icon =
    type === "CERTIFICATE" ? Award : entry.id % 2 ? CalendarDays : Sprout;
  return (
    <article>
      {image ? (
        <a
          href={image}
          aria-label={"Open " + entry.title + " image"}
          target="_blank"
          rel="noreferrer"
          className={archive.image}
          style={{ backgroundImage: 'url("' + image + '")' }}
        />
      ) : type === "PROJECT" ? (
        <div className={archive.cover}>
          <Icon size={54} />
          {entry.title}
        </div>
      ) : type === "RESEARCH" ? null : (
        <Icon size={36} />
      )}
      <div>
        <small>{entry.label}</small>
        <h3>{entry.title}</h3>
        {entry.description && <p>{entry.description}</p>}
        {video && (
          <video
            controls
            playsInline
            preload="none"
            aria-label={entry.title}
            style={{ width: "100%", marginTop: 16, borderRadius: 12 }}
            src={video}
          />
        )}
        {link && (
          <a href={link} target="_blank" rel="noreferrer">
            {type === "RESEARCH" ? "Read paper" : "View details"}{" "}
            <ArrowUpRight size={16} />
          </a>
        )}
        {pdf && (
          <a href={pdf} target="_blank" rel="noreferrer">
            View PDF ↗
          </a>
        )}
        {image && type === "CERTIFICATE" && (
          <a href={image} target="_blank" rel="noreferrer">
            Preview certificate ↗
          </a>
        )}
      </div>
    </article>
  );
}
