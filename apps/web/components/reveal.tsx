"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

export function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const reduced = useReducedMotion();
  const safeDelay = Math.min(Math.max(delay, 0), 0.15);
  return (
    <motion.div
      className="content-reveal"
      initial={{ opacity: 0, transform: "translate3d(0, 12px, 0)" }}
      whileInView={{ opacity: 1, transform: "translate3d(0, 0, 0)" }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: reduced ? 0.12 : 0.48,
        delay: reduced ? 0 : safeDelay,
        ease: [0.23, 1, 0.32, 1]
      }}
    >
      {children}
    </motion.div>
  );
}
