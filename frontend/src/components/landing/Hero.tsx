"use client";

import { motion } from "framer-motion";
import { Camera, Heart } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { FloatingPolaroids } from "./FloatingPolaroids";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export function Hero() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStart() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/api/rooms`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      if (!res.ok) throw new Error("Could not create room");
      const { room } = await res.json();
      router.push(`/room/${room.code}?host=1`);
    } catch {
      setError("The booth couldn't start a room. Check the signaling server is running.");
      setLoading(false);
    }
  }

  return (
    <section
      className="relative min-h-[90vh] flex items-center justify-center overflow-hidden grain-overlay paper-texture"
      style={{
        background:
          "radial-gradient(ellipse 80% 60% at 50% 0%, var(--color-paper-dark), var(--color-paper))",
      }}
    >
      <FloatingPolaroids />

      <div className="relative z-10 max-w-2xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="inline-flex items-center gap-2 rounded-full bg-cream-white border border-brass/50 px-4 py-1.5 text-sm font-mono text-ink-soft mb-8 shadow-sm"
        >
          <Heart className="h-3.5 w-3.5 text-curtain fill-curtain" />
          made for two, from anywhere
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="font-display text-balance text-5xl sm:text-6xl md:text-7xl font-semibold text-ink leading-[1.05] mb-6"
        >
          <span className="inline-block mb-2">📸</span>
          <br />
          Long Distance
          <br />
          <span className="italic text-curtain">Photobooth</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          className="text-lg sm:text-xl text-ink-soft mb-10 text-balance"
        >
          Take memories together,
          <br className="hidden sm:block" /> even when you&rsquo;re miles apart.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="flex flex-col items-center gap-3"
        >
          <Button
            size="lg"
            onClick={handleStart}
            disabled={loading}
            className="shadow-xl"
          >
            <Camera className="h-5 w-5" />
            {loading ? "Opening the curtain…" : "Start Booth"}
          </Button>
          {error && <p className="text-sm text-curtain">{error}</p>}
          <p className="text-xs text-ink-soft/70 font-mono">
            no download, no account — just a link to share
          </p>
        </motion.div>
      </div>

      <div className="vignette absolute inset-0" />
    </section>
  );
}
