"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Download, Copy, Share2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ThemeSelector } from "@/components/room/ThemeSelector";
import { Confetti } from "./Confetti";
import { ThemeId } from "@/lib/types";

interface PhotostripPreviewProps {
  stripDataUrl: string;
  nameA: string;
  nameB: string;
  caption: string;
  onCaptionChange: (v: string) => void;
  theme: ThemeId;
  onThemeChange: (id: ThemeId) => void;
  regenerating: boolean;
}

export function PhotostripPreview({
  stripDataUrl,
  caption,
  onCaptionChange,
  theme,
  onThemeChange,
  regenerating,
}: PhotostripPreviewProps) {
  const [showConfetti, setShowConfetti] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShowConfetti(false), 2600);
    return () => clearTimeout(t);
  }, []);

  function download() {
    const a = document.createElement("a");
    a.href = stripDataUrl;
    a.download = `long-distance-photobooth-${Date.now()}.png`;
    a.click();
  }

  async function copyImage() {
    try {
      const res = await fetch(stripDataUrl);
      const blob = await res.blob();
      await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard image write unsupported in this browser
    }
  }

  async function shareLink() {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Our photostrip", url: window.location.href });
      } catch {
        // cancelled
      }
    }
  }

  return (
    <div className="flex-1 flex flex-col items-center px-6 py-16 grain-overlay">
      {showConfetti && <Confetti />}

      <h2 className="font-display text-3xl sm:text-4xl text-ink mb-1 text-center">
        Fresh out of the machine
      </h2>
      <p className="text-ink-soft mb-8 text-center text-sm">your photostrip is ready to keep</p>

      <div className="relative overflow-hidden mb-10" style={{ height: 420, width: 260 }}>
        {/* printer slot chrome */}
        <div className="absolute top-0 left-0 right-0 h-6 bg-film rounded-t-md z-20 perforated-edge" />
        <motion.div
          initial={{ y: -420 }}
          animate={{ y: 20 }}
          transition={{ duration: 1.4, ease: [0.2, 0.8, 0.2, 1], delay: 0.2 }}
          className="absolute left-0 right-0"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={stripDataUrl}
            alt="Your photostrip"
            className="w-[260px] rounded-b-xl shadow-[var(--shadow-strip)]"
          />
        </motion.div>
      </div>

      <div className="w-full max-w-sm flex flex-col gap-5">
        <div>
          <label htmlFor="caption" className="text-xs font-mono text-ink-soft mb-1.5 block uppercase tracking-wide">
            Caption
          </label>
          <input
            id="caption"
            value={caption}
            maxLength={60}
            onChange={(e) => onCaptionChange(e.target.value)}
            placeholder="miles apart, together anyway"
            className="w-full rounded-full border-2 border-brass/40 bg-cream-white px-4 py-2 text-sm text-ink focus:border-curtain outline-none"
          />
        </div>

        <ThemeSelector value={theme} onChange={onThemeChange} />

        <div className="flex flex-wrap gap-3 justify-center mt-2">
          <Button onClick={download} disabled={regenerating}>
            <Download className="h-4 w-4" />
            Download PNG
          </Button>
          <Button variant="outline" onClick={copyImage} disabled={regenerating}>
            <Copy className="h-4 w-4" />
            {copied ? "Copied" : "Copy image"}
          </Button>
          <Button variant="ghost" onClick={shareLink}>
            <Share2 className="h-4 w-4" />
            Share link
          </Button>
        </div>
        {regenerating && (
          <p className="text-xs text-center text-ink-soft font-mono">updating your strip…</p>
        )}
      </div>
    </div>
  );
}
