import { ArrowUp, ArrowUpRight, Mail } from "lucide-react";
import { FaGithub, FaInstagram, FaLinkedinIn } from "react-icons/fa6";
import FooterText from "./FooterText";
import { getPortfolio, safeUrl } from "./data";
import styles from "./Footer.module.css";

export default async function Footer() {
  const { profile } = await getPortfolio();

  const email = profile.email || "syaqillamaulidia@gmail.com";

  const socials = [
    {
      name: "Instagram",
      href: "https://www.instagram.com/syaqilla.mld",
      icon: FaInstagram,
    },
    {
      name: "LinkedIn",
      href:
        safeUrl(profile.linkedinUrl) ||
        "https://www.linkedin.com/in/syaqilla-maulidia",
      icon: FaLinkedinIn,
    },
    {
      name: "GitHub",
      href: safeUrl(profile.githubUrl) || "https://github.com/SyaqillaMaulidia",
      icon: FaGithub,
    },
  ];

  return (
    <footer className={styles.footer} id="contact">
      <div className={styles.container}>
        {/* Contact */}
        <div className={styles.top}>
          <div className={styles.intro}>
            <p className={styles.subtitle}>Have something in mind?</p>

            <h2 className={styles.heading}>
              Let’s get <em>in touch.</em>
            </h2>
          </div>

          <a
            href={`mailto:${email}`}
            className={styles.contactButton}
            aria-label="Send me an email"
          >
            <ArrowUpRight size={48} strokeWidth={1.5} />
          </a>
        </div>

        {/* Social media */}
        <div className={styles.socials}>
          <a href={`mailto:${email}`} className={styles.socialLink}>
            <Mail size={21} />
            <span>Email</span>
            <ArrowUpRight size={15} className={styles.arrow} />
          </a>

          {socials.map(({ name, href, icon: Icon }) => (
            <a
              key={name}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialLink}
            >
              <Icon size={21} />
              <span>{name}</span>
              <ArrowUpRight size={15} className={styles.arrow} />
            </a>
          ))}
        </div>

        {/* Divider */}
        <div className={styles.divider} />

        {/* Signature */}
        <FooterText />

        {/* Bottom footer */}
        <div className={styles.bottom}>
          <p>© {new Date().getFullYear()} Syaqilla Maulidia</p>

          <a href="#home" className={styles.backTop}>
            Back to top
            <ArrowUp size={17} />
          </a>
        </div>
      </div>
    </footer>
  );
}
