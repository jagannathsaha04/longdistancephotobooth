"use client";

import { FormEvent, useState } from "react";
import { motion } from "framer-motion";
import { Camera } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export function JoinGate({
  roomCode,
  onJoin,
}: {
  roomCode: string;
  onJoin: (name: string) => void;
}) {
  const [name, setName] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onJoin(name.trim() || "Guest");
  }

  return (
    <div className="flex-1 flex items-center justify-center px-6 py-16 grain-overlay paper-texture">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="max-w-sm w-full p-8 text-center">
          <div className="mx-auto mb-5 h-14 w-14 rounded-full bg-curtain/10 flex items-center justify-center">
            <Camera className="h-6 w-6 text-curtain" />
          </div>
          <h1 className="font-display text-2xl text-ink mb-1">Step into the booth</h1>
          <p className="text-sm text-ink-soft mb-6 font-mono">room {roomCode}</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="What should we call you?"
              maxLength={20}
              className="w-full rounded-full border-2 border-brass/40 bg-cream-white px-4 py-2.5 text-sm text-ink text-center focus:border-curtain outline-none"
            />
            <Button type="submit" size="lg">
              Enter the booth
            </Button>
          </form>
          <p className="text-xs text-ink-soft/70 mt-4">
            We&rsquo;ll ask for camera (and optional mic) access next.
          </p>
        </Card>
      </motion.div>
    </div>
  );
}
