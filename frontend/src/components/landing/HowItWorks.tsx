"use client";

import { motion } from "framer-motion";
import { Link2, Users, Timer, Download } from "lucide-react";

const STEPS = [
  {
    icon: Link2,
    title: "Open the booth",
    body: "Start a booth and get a private link — no sign-up, no app to install.",
  },
  {
    icon: Users,
    title: "Send it to them",
    body: "Your partner opens the link from anywhere in the world and steps in beside you.",
  },
  {
    icon: Timer,
    title: "Strike a pose, together",
    body: "A synced 3‑2‑1‑flash countdown captures four shots of you both, side by side.",
  },
  {
    icon: Download,
    title: "Take it home",
    body: "Watch your photostrip develop, then download it in high resolution.",
  },
];

export function HowItWorks() {
  return (
    <section className="relative py-24 bg-paper" aria-labelledby="how-it-works">
      <div className="max-w-5xl mx-auto px-6">
        <h2
          id="how-it-works"
          className="font-display text-3xl sm:text-4xl text-center text-ink mb-14"
        >
          Four steps, one strip of memories
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {STEPS.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="relative bg-cream-white rounded-2xl border border-brass/30 p-6 shadow-[var(--shadow-soft)]"
            >
              <span className="font-mono text-xs text-brass block mb-3">
                0{i + 1}
              </span>
              <step.icon className="h-7 w-7 text-curtain mb-4" />
              <h3 className="font-display text-lg text-ink mb-2">{step.title}</h3>
              <p className="text-sm text-ink-soft leading-relaxed">{step.body}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
