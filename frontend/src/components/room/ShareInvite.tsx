"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function ShareInvite({ roomCode }: { roomCode: string }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window !== "undefined" ? window.location.href : "";

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard may be unavailable; user can still select the text manually
    }
  }

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Join our photobooth",
          text: "Step into our long-distance photobooth with me 💌",
          url,
        });
      } catch {
        // user cancelled share sheet
      }
    } else {
      copyLink();
    }
  }

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <p className="text-sm text-ink-soft">
        Room code{" "}
        <span className="font-mono text-lg tracking-widest text-curtain">
          {roomCode}
        </span>
      </p>
      <div className="flex items-center gap-2 bg-paper-dark/60 border border-brass/40 rounded-full px-4 py-2 max-w-full">
        <span className="font-mono text-xs sm:text-sm truncate max-w-[220px] sm:max-w-xs text-ink-soft">
          {url}
        </span>
      </div>
      <div className="flex gap-3">
        <Button variant="outline" size="sm" onClick={copyLink}>
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied" : "Copy link"}
        </Button>
        <Button variant="secondary" size="sm" onClick={share}>
          <Share2 className="h-4 w-4" />
          Share
        </Button>
      </div>
    </div>
  );
}
