import styles from "./About.module.css";
import hero from "./hero.module.css";
import { CodeXml, ScanSearch, ArrowUpRight } from "lucide-react";
import { getPortfolio, safeUrl } from "./data";
export default async function About() {
  const { profile } = await getPortfolio();
  const cv = safeUrl(profile.cvUrl) || "/images/cv.pdf";
  return (
    <section className={hero.about} id="about">
      <div>
        <small>A little about me</small>
        <h2>
          I’m {profile.name}
          <span>.</span>
        </h2>
        <p>{profile.bio}</p>
        {cv && (
          <a
            href={cv}
            className={styles.cv}
            target="_blank"
            rel="noopener noreferrer"
          >
            View CV <ArrowUpRight size={18} />
          </a>
        )}
      </div>
      <div>
        <article id="frontend">
          <CodeXml />
          <h3>Frontend development</h3>
          <p>
            I’m interested in responsive layouts, typography and the small
            details that make a page easier to navigate.
          </p>
        </article>
        <article id="interests">
          <ScanSearch />
          <h3>Research interests</h3>
          <p>
            How do people decide where to click next? Questions like this draw
            me to user experience and human–computer interaction.
          </p>
        </article>
      </div>
    </section>
  );
}
