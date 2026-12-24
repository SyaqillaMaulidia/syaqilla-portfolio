import hero from "./hero.module.css";
import orbit from "./Orbit.module.css";
import { ArrowDown } from "lucide-react";
import { getPortfolio, safeUrl } from "./data";

function HeroTitle() {
  return (
    <svg viewBox="0 0 1000 320" aria-hidden="true" className={hero.title}>
      <text x="500" y="136" textLength="975" lengthAdjust="spacingAndGlyphs">
        FRONTEND
      </text>

      <text x="500" y="301" textLength="975" lengthAdjust="spacingAndGlyphs">
        DEVELOPER
      </text>
    </svg>
  );
}

function Orbit({ front = false }: { front?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={`${orbit.ring} ${front ? orbit.front : orbit.back}`}
      viewBox="0 0 600 160"
    >
      <path
        d={
          front ? "M12 80 A288 68 0 0 0 588 80" : "M12 80 A288 68 0 0 1 588 80"
        }
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />

      <circle
        className={`${orbit.dot} ${front ? orbit.dotFront : orbit.dotBack}`}
        r="9"
        fill="currentColor"
      />
    </svg>
  );
}

export default async function Hero() {
  const { profile } = await getPortfolio();
  const photo = safeUrl(profile.photoUrl);

  return (
    <section
      className={hero.stage}
      style={
        photo
          ? ({
              "--foto": `url("${photo}")`,
            } as React.CSSProperties)
          : undefined
      }
    >
      <h1 className={hero.hidden}>
        {profile.name} — {profile.role}
      </h1>

      <Orbit />

      <HeroTitle />

      <div className={hero.photo} role="img" aria-label={profile.name} />

      <div className={hero.outline}>
        <HeroTitle />
      </div>

      <Orbit front />

      <a className={hero.scroll} href="#about" aria-label="Scroll to About me">
        <ArrowDown />
      </a>
    </section>
  );
}
