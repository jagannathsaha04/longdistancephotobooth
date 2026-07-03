"use client";

import { RefObject } from "react";
import { motion } from "framer-motion";
import { Heart, MicOff, Video, VideoOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface CameraTileProps {
  videoRef?: RefObject<HTMLVideoElement | null>;
  stream?: MediaStream | null;
  label: string;
  mirrored?: boolean;
  ready?: boolean;
  connected?: boolean;
  cssFilter?: string;
  micMuted?: boolean;
  errorMessage?: string | null;
  onRetry?: () => void;
}

export function CameraTile({
  videoRef,
  label,
  mirrored,
  ready,
  connected = true,
  cssFilter = "none",
  micMuted,
  errorMessage,
  onRetry,
}: CameraTileProps) {
  return (
    <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-film border-4 border-cream-white shadow-[var(--shadow-strip)]">
      {connected && !errorMessage ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={mirrored}
          className={cn("h-full w-full object-cover", mirrored && "scale-x-[-1]")}
          style={{ filter: cssFilter }}
        />
      ) : (
        <div className="h-full w-full flex flex-col items-center justify-center gap-2 text-brass-light bg-film-soft px-4 text-center">
          <VideoOff className="h-8 w-8" />
          <p className="text-sm font-mono">
            {errorMessage || "waiting to connect…"}
          </p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="mt-1 text-xs underline underline-offset-2 text-blush hover:text-cream-white"
            >
              try again
            </button>
          )}
        </div>
      )}

      <div className="absolute top-3 left-3 flex items-center gap-2">
        <span className="bg-film/70 text-cream-white text-xs font-mono px-2 py-1 rounded-full backdrop-blur-sm flex items-center gap-1">
          <Video className="h-3 w-3" /> {label}
        </span>
        {micMuted && (
          <span className="bg-film/70 text-cream-white text-xs px-1.5 py-1 rounded-full">
            <MicOff className="h-3 w-3" />
          </span>
        )}
      </div>

      {typeof ready === "boolean" && (
        <motion.div
          initial={false}
          animate={{
            backgroundColor: ready ? "var(--color-curtain)" : "rgba(23,17,12,0.6)",
          }}
          className="absolute bottom-3 right-3 text-xs font-mono text-cream-white px-3 py-1 rounded-full flex items-center gap-1"
        >
          {ready ? (
            <>
              <Heart className="h-3 w-3 fill-cream-white" /> ready
            </>
          ) : (
            "waiting…"
          )}
        </motion.div>
      )}
    </div>
  );
}
