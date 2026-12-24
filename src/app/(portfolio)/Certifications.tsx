import CertificatePreview from "./CertificatePreview";
import { ArrowUpRight, Award } from "lucide-react";
import { getPortfolio, safeUrl, sections } from "./data";
import s from "./Certifications.module.css";

export default async function Certifications() {
  const { entries } = await getPortfolio();
  const certificates = entries.filter(
    (entry) => entry.category === "CERTIFICATE",
  );
  if (!certificates.length) return null;
  const { name, subtitle } = sections.CERTIFICATE;
  return (
    <section
      className={s.archive}
      id="certifications"
      aria-labelledby="cert-title"
    >
      <div className={s.heading}>
        <small>{subtitle}</small>
        <h2 id="cert-title">
          {name}
          <span>.</span>
        </h2>
      </div>
      <ul role="list">
        {certificates.map((item) => {
          const files = [
            ["View PDF", safeUrl(item.pdfUrl)],
            ["Image", safeUrl(item.imageUrl)],
            ["Website", safeUrl(item.link)],
          ] as const;
          return (
            <li key={item.id}>
              <Award
                className={s.seal}
                size={23}
                strokeWidth={1.65}
                aria-hidden="true"
              />
              <div className={s.info}>
                <h3>{item.title}</h3>
                {item.label && <small>{item.label}</small>}
                {item.description && (
                  <details>
                    <summary>Details</summary>
                    <p>{item.description}</p>
                  </details>
                )}
              </div>
              <div className={s.links}>
                {files.map(
                  ([label, url]) =>
                    url &&
                    (label !== "Website" ? (
                      <CertificatePreview
                        key={label}
                        url={url}
                        title={item.title}
                        label={label}
                      />
                    ) : (
                      <a
                        key={label}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={label + " — " + item.title}
                      >
                        {label}
                        <ArrowUpRight size={16} aria-hidden="true" />
                      </a>
                    )),
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
