"use client";

import Link from "next/link";
import { Camera, Volume2, VolumeX, Wifi, WifiOff } from "lucide-react";
import { IconButton } from "@/components/ui/IconButton";

export function RoomHeader({
  roomCode,
  connected,
  muted,
  onToggleMute,
}: {
  roomCode: string;
  connected: boolean;
  muted: boolean;
  onToggleMute: () => void;
}) {
  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-brass/20 bg-paper/80 backdrop-blur-sm sticky top-0 z-40">
      <Link href="/" className="flex items-center gap-2 font-display text-lg text-ink">
        <Camera className="h-5 w-5 text-curtain" />
        Long Distance Photobooth
      </Link>
      <div className="flex items-center gap-3">
        <span className="hidden sm:flex items-center gap-1.5 text-xs font-mono text-ink-soft">
          {connected ? (
            <Wifi className="h-3.5 w-3.5 text-curtain" />
          ) : (
            <WifiOff className="h-3.5 w-3.5 text-ink-soft" />
          )}
          {roomCode}
        </span>
        <IconButton
          label={muted ? "Unmute sound effects" : "Mute sound effects"}
          onClick={onToggleMute}
          active={muted}
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </IconButton>
      </div>
    </header>
  );
}
