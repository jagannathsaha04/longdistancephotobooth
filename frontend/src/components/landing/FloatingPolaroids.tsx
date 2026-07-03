"use client";

import { motion } from "framer-motion";

interface Polaroid {
  emoji: string;
  top: string;
  left: string;
  rotate: number;
  delay: number;
  size: number;
}

const POLAROIDS: Polaroid[] = [
  { emoji: "💌", top: "12%", left: "8%", rotate: -8, delay: 0, size: 96 },
  { emoji: "✌️", top: "68%", left: "12%", rotate: 6, delay: 0.6, size: 84 },
  { emoji: "😊", top: "22%", left: "84%", rotate: 9, delay: 1.1, size: 92 },
  { emoji: "❤️", top: "72%", left: "82%", rotate: -6, delay: 0.3, size: 78 },
  { emoji: "✨", top: "45%", left: "3%", rotate: 4, delay: 1.6, size: 64 },
  { emoji: "😂", top: "8%", left: "45%", rotate: -4, delay: 0.9, size: 70 },
];

export function FloatingPolaroids() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {POLAROIDS.map((p, i) => (
        <motion.div
          key={i}
          className="absolute bg-cream-white rounded-md p-3 pb-6 shadow-[var(--shadow-soft)] border border-brass/30"
          style={{ top: p.top, left: p.left, rotate: `${p.rotate}deg` }}
          initial={{ opacity: 0, y: 30 }}
          animate={{
            opacity: 0.9,
            y: [0, -14, 0],
            rotate: [p.rotate, p.rotate + 3, p.rotate],
          }}
          transition={{
            opacity: { duration: 1, delay: p.delay },
            y: { duration: 5 + i, repeat: Infinity, ease: "easeInOut", delay: p.delay },
            rotate: { duration: 6 + i, repeat: Infinity, ease: "easeInOut", delay: p.delay },
          }}
        >
          <div
            className="rounded-sm bg-gradient-to-br from-paper-dark to-brass-light flex items-center justify-center"
            style={{ width: p.size, height: p.size }}
          >
            <span style={{ fontSize: p.size * 0.42 }}>{p.emoji}</span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
