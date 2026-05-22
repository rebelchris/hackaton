"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

// Full-screen retro-style intro overlay that plays for ~1.6s on page mount.
export function CapsuleIntro({ year, headline }: { year: string; headline: string }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setVisible(false), 1700);
    return () => clearTimeout(t);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-bg"
        >
          <div className="absolute inset-0 bg-grid [background-size:48px_48px] opacity-[0.12] mask-fade-b" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-full overflow-hidden">
            <motion.div
              initial={{ y: "-100%" }}
              animate={{ y: "100%" }}
              transition={{ duration: 1.5, ease: "linear" }}
              className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-accent-cyan/60 to-transparent"
            />
          </div>
          <div className="relative text-center">
            <motion.div
              initial={{ opacity: 0, letterSpacing: "0.5em", scale: 0.92 }}
              animate={{ opacity: 1, letterSpacing: "0em", scale: 1 }}
              transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
              className="font-mono text-[14vw] sm:text-[10vw] font-semibold tracking-tighter leading-none text-gradient"
            >
              {year}
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="mt-4 text-sm uppercase tracking-[0.4em] text-ink-muted"
            >
              {headline}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
