"use client";

import { RefObject } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart } from "lucide-react";
import { CameraTile } from "./CameraTile";
import { ShareInvite } from "./ShareInvite";
import { Button } from "@/components/ui/Button";
import { CameraErrorKind } from "@/hooks/useWebRTC";
import { Room } from "@/lib/types";

interface WaitingRoomProps {
  room: Room;
  selfId: string | null;
  localVideoRef: RefObject<HTMLVideoElement | null>;
  remoteVideoRef: RefObject<HTMLVideoElement | null>;
  peerConnected: boolean;
  cameraError: CameraErrorKind;
  onRetryCamera: () => void;
  selfReady: boolean;
  onToggleReady: () => void;
}

const ERROR_MESSAGES: Record<NonNullable<CameraErrorKind>, string> = {
  "permission-denied": "Camera access denied — enable it in your browser settings",
  "not-found": "No camera found on this device",
  unknown: "Couldn't access your camera",
};

export function WaitingRoom({
  room,
  selfId,
  localVideoRef,
  remoteVideoRef,
  peerConnected,
  cameraError,
  onRetryCamera,
  selfReady,
  onToggleReady,
}: WaitingRoomProps) {
  const self = room.participants.find((p) => p.id === selfId);
  const partner = room.participants.find((p) => p.id !== selfId);
  const partnerReady = partner?.ready ?? false;

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 py-16 grain-overlay">
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-display text-3xl sm:text-4xl text-ink mb-2 text-center"
      >
        The Waiting Room
      </motion.h1>
      <p className="text-ink-soft mb-10 text-center">
        {partner ? "Your partner is here. Press ready when you are." : "Share your link to bring them in."}
      </p>

      <div className="relative w-full max-w-3xl grid grid-cols-2 gap-4 sm:gap-8 items-center mb-10">
        <CameraTile
          videoRef={localVideoRef}
          label={self?.name || "You"}
          mirrored
          ready={self?.ready}
          connected={!cameraError}
          errorMessage={cameraError ? ERROR_MESSAGES[cameraError] : null}
          onRetry={cameraError ? onRetryCamera : undefined}
        />
        <CameraTile
          videoRef={remoteVideoRef}
          label={partner?.name || "Partner"}
          ready={partner?.ready}
          connected={peerConnected}
          errorMessage={!partner ? "waiting for partner to join…" : peerConnected ? null : "connecting…"}
        />

        <AnimatePresence>
          {partner && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{
                opacity: 1,
                scale: partnerReady && selfReady ? [1, 1.25, 1] : 1,
              }}
              transition={{
                scale: { duration: 0.9, repeat: partnerReady && selfReady ? Infinity : 0 },
              }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10"
            >
              <div className="h-12 w-12 rounded-full bg-cream-white border-2 border-curtain shadow-lg flex items-center justify-center">
                <Heart className="h-6 w-6 text-curtain fill-curtain" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {!partner && <ShareInvite roomCode={room.code} />}

      {partner && (
        <div className="flex flex-col items-center gap-3">
          <Button size="lg" onClick={onToggleReady} variant={selfReady ? "secondary" : "primary"}>
            <Heart className="h-5 w-5" />
            {selfReady ? "You're ready — waiting on them" : "I'm Ready"}
          </Button>
          <p className="text-xs text-ink-soft font-mono">
            {partnerReady ? "they're ready too 💛" : "waiting for your partner to press ready"}
          </p>
        </div>
      )}
    </div>
  );
}
