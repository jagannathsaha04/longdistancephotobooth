"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface CountdownProps {
  captureAt: number;
  prompt: string;
  onBeep: () => void;
  onFlash: () => void;
}

/** Renders 3‑2‑1‑FLASH counting down to a shared absolute timestamp so both
 * participants' browsers land on the same number at (approximately) the
 * same instant, regardless of when each client received the event. */
export function Countdown({ captureAt, prompt, onBeep, onFlash }: CountdownProps) {
  const [remaining, setRemaining] = useState(() => Math.max(0, captureAt - Date.now()));
  const [flashed, setFlashed] = useState(false);
  const firedTicksRef = useRef(new Set<number>());
  const firedFlashRef = useRef(false);

  useEffect(() => {
    let raf: number;
    const tick = () => {
      const msLeft = captureAt - Date.now();
      setRemaining(Math.max(0, msLeft));

      const secLeft = Math.ceil(msLeft / 1000);
      if (secLeft <= 3 && secLeft >= 1 && !firedTicksRef.current.has(secLeft)) {
        firedTicksRef.current.add(secLeft);
        onBeep();
      }
      if (msLeft <= 0 && !firedFlashRef.current) {
        firedFlashRef.current = true;
        setFlashed(true);
        onFlash();
        setTimeout(() => setFlashed(false), 350);
      } else {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [captureAt]);

  const secondsLeft = Math.ceil(remaining / 1000);

  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center pointer-events-none">
      <motion.div
        key={prompt}
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute top-6 bg-film/80 text-cream-white font-display text-xl sm:text-2xl px-6 py-2 rounded-full"
      >
        {prompt}
      </motion.div>

      <AnimatePresence mode="wait">
        {remaining > 0 ? (
          <motion.span
            key={secondsLeft}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1.15, opacity: 1 }}
            exit={{ scale: 1.6, opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="font-display text-[7rem] sm:text-[10rem] font-bold text-cream-white drop-shadow-[0_6px_20px_rgba(0,0,0,0.5)]"
          >
            {secondsLeft}
          </motion.span>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {flashed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 bg-white z-50"
          />
        )}
      </AnimatePresence>
    </div>
  );
}
