"use client";

import { RefObject } from "react";
import { motion } from "framer-motion";
import { Countdown } from "./Countdown";
import { CameraTile } from "@/components/room/CameraTile";
import { CapturedShot } from "@/lib/types";

interface PhotoSessionProps {
  localVideoRef: RefObject<HTMLVideoElement | null>;
  remoteVideoRef: RefObject<HTMLVideoElement | null>;
  selfName: string;
  partnerName: string;
  peerConnected: boolean;
  cssFilter: string;
  shots: CapturedShot[];
  countdown: { shotIndex: number; captureAt: number; prompt: string } | null;
  onBeep: () => void;
  onFlash: () => void;
}

export function PhotoSession({
  localVideoRef,
  remoteVideoRef,
  selfName,
  partnerName,
  peerConnected,
  cssFilter,
  shots,
  countdown,
  onBeep,
  onFlash,
}: PhotoSessionProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 grain-overlay">
      <div className="flex items-center gap-2 mb-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className={`h-2.5 w-10 rounded-full transition-colors ${
              i < shots.length ? "bg-curtain" : "bg-brass/30"
            }`}
          />
        ))}
      </div>

      <p className="font-mono text-xs text-ink-soft mb-6 uppercase tracking-widest">
        shot {Math.min(shots.length + 1, 4)} of 4
      </p>

      <div className="relative w-full max-w-3xl grid grid-cols-2 gap-4 sm:gap-8">
        <CameraTile videoRef={localVideoRef} label={selfName} mirrored cssFilter={cssFilter} />
        <CameraTile
          videoRef={remoteVideoRef}
          label={partnerName}
          cssFilter={cssFilter}
          connected={peerConnected}
          errorMessage={peerConnected ? null : "reconnecting…"}
        />
        {countdown && (
          <Countdown
            key={countdown.shotIndex}
            captureAt={countdown.captureAt}
            prompt={countdown.prompt}
            onBeep={onBeep}
            onFlash={onFlash}
          />
        )}
      </div>

      {shots.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex gap-3 mt-8"
        >
          {shots.map((shot) => (
            <div
              key={shot.index}
              className="w-16 h-10 rounded-md overflow-hidden border-2 border-cream-white shadow-md"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={shot.dataUrl} alt={`Shot ${shot.index + 1}`} className="w-full h-full object-cover" />
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
