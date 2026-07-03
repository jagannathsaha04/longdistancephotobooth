"use client";

import { motion } from "framer-motion";

export function DevelopingAnimation() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 py-20 grain-overlay">
      <div className="relative w-40 h-56 rounded-lg bg-film shadow-[var(--shadow-strip)] overflow-hidden mb-8">
        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: "0%" }}
          transition={{ duration: 2.4, ease: "easeInOut" }}
          className="absolute inset-0 bg-gradient-to-t from-brass-light via-paper-dark to-transparent"
        />
        <motion.div
          animate={{ opacity: [0.15, 0.35, 0.15] }}
          transition={{ duration: 1.4, repeat: Infinity }}
          className="absolute inset-0 bg-white"
        />
        <div className="absolute inset-0 flex items-center justify-center text-3xl">
          🎞️
        </div>
      </div>
      <motion.p
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.6, repeat: Infinity }}
        className="font-display italic text-2xl text-ink"
      >
        Developing…
      </motion.p>
      <p className="text-sm text-ink-soft mt-2 font-mono">hold tight, memories take a moment</p>
    </div>
  );
}
