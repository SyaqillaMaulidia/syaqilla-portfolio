"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Asterisk } from "lucide-react";
import styles from "./Footer.module.css";

const messages = [
  "Thanks for stopping by.",
  "See you around.",
  "Let’s build something together.",
  "Until next time.",
];

export default function FooterText() {
  const [index, setIndex] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [reducedMotion]);

  return (
    <div className={styles.rotatingText}>
      <Asterisk size={25} strokeWidth={2.5} className={styles.rotatingIcon} />

      <div className={styles.textWrapper}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={index}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18 }}
            transition={{
              duration: 0.45,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {messages[index]}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}
