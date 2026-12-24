"use client";

import { useEffect, useState } from "react";
import { Asterisk, ArrowUpRight, Menu, X } from "lucide-react";
import styles from "./Navbar.module.css";

const navigation = [
  { name: "Home", href: "#home" },
  { name: "Skills", href: "#skills" },
  { name: "Projects", href: "#projects" },
  { name: "Research", href: "#research" },
  { name: "Certifications", href: "#certifications" },
  { name: "Experience", href: "#experience" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("#home");

  const [links, setLinks] = useState(navigation);

  useEffect(() => {
    const availableLinks = navigation.filter((item) =>
      document.getElementById(item.href.slice(1)),
    );

    const frame = requestAnimationFrame(() => {
      setLinks(availableLinks);
    });

    const handleScroll = () => {
      setScrolled(window.scrollY > 40);

      let current = "#home";

      availableLinks.forEach((item) => {
        const section = document.getElementById(item.href.slice(1));

        if (section && section.getBoundingClientRect().top <= 160) {
          current = item.href;
        }
      });

      setActive(current);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div className={styles.wrapper}>
      <div className={`${styles.navbar} ${scrolled ? styles.scrolled : ""}`}>
        {/* Logo */}
        <a
          href="#home"
          className={styles.logo}
          onClick={() => setMenuOpen(false)}
        >
          <Asterisk size={30} strokeWidth={3.5} />
          Syaqilla.
        </a>

        {/* Desktop navigation */}
        <nav className={styles.navigation}>
          {links.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`${styles.link} ${
                active === item.href ? styles.active : ""
              }`}
              aria-current={active === item.href ? "location" : undefined}
            >
              {item.name}
            </a>
          ))}
        </nav>

        {/* Action */}
        <a href="#about" className={styles.cta}>
          About me
          <ArrowUpRight size={16} />
        </a>

        {/* Mobile toggle */}
        <button
          type="button"
          className={styles.menuButton}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile navigation */}
      <div
        id="mobile-navigation"
        className={`${styles.mobileMenu} ${menuOpen ? styles.open : ""}`}
        hidden={!menuOpen}
      >
        {[...links, { name: "About me", href: "#about" }].map((item) => (
          <a
            key={item.href}
            href={item.href}
            onClick={() => setMenuOpen(false)}
          >
            {item.name}
            <ArrowUpRight size={18} />
          </a>
        ))}
      </div>
    </div>
  );
}
