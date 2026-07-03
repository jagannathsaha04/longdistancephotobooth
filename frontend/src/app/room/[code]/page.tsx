"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { useSocket } from "@/hooks/useSocket";
import { useWebRTC } from "@/hooks/useWebRTC";
import { useSound } from "@/hooks/useSound";
import { RoomHeader } from "@/components/room/RoomHeader";
import { JoinGate } from "@/components/room/JoinGate";
import { WaitingRoom } from "@/components/room/WaitingRoom";
import { FilterSelector } from "@/components/room/FilterSelector";
import { PhotoSession } from "@/components/session/PhotoSession";
import { DevelopingAnimation } from "@/components/photostrip/DevelopingAnimation";
import { PhotostripPreview } from "@/components/photostrip/PhotostripPreview";
import { Button } from "@/components/ui/Button";
import { captureCombinedFrame, assemblePhotostrip } from "@/lib/compositor";
import { getFilter, getTheme } from "@/lib/theming";
import { CapturedShot, FilterId, Room, ThemeId } from "@/lib/types";

type Phase = "join" | "connecting" | "waiting" | "session" | "developing" | "strip" | "error";

interface CountdownTarget {
  shotIndex: number;
  captureAt: number;
  prompt: string;
}

export default function RoomPage() {
  const params = useParams<{ code: string }>();
  const roomCode = (params.code || "").toUpperCase();
  const searchParams = useSearchParams();
  const isHost = searchParams.get("host") === "1";
  const router = useRouter();

  const { socket: socketRef, connected } = useSocket();
  const { play, muted, toggleMute } = useSound();

  const [phase, setPhase] = useState<Phase>("join");
  const [errorMessage, setErrorMessage] = useState("");
  const [room, setRoom] = useState<Room | null>(null);
  const [selfId, setSelfId] = useState<string | null>(null);
  const [selfName, setSelfName] = useState("You");
  const [webrtcEnabled, setWebrtcEnabled] = useState(false);

  const [filter, setFilter] = useState<FilterId>("none");
  const [theme, setTheme] = useState<ThemeId>("classic");
  const [caption, setCaption] = useState("miles apart, together anyway");

  const [countdown, setCountdown] = useState<CountdownTarget | null>(null);
  const [shots, setShots] = useState<CapturedShot[]>([]);
  const [stripUrl, setStripUrl] = useState<string | null>(null);
  const [regenerating, setRegenerating] = useState(false);

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const shotsRef = useRef<CapturedShot[]>([]);

  const { localStream, remoteStream, peerConnected, cameraError, retryCamera } = useWebRTC({
    socketRef,
    enabled: webrtcEnabled,
    micEnabled: true,
  });

  // attach streams to <video> elements
  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);
  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  // join the room once socket is connected + name chosen
  const joinRoom = useCallback(
    (name: string) => {
      setSelfName(name);
      setWebrtcEnabled(true);
      setPhase("connecting");

      const trySend = () => {
        const socket = socketRef.current;
        if (!socket) return;
        if (!socket.connected) {
          socket.once("connect", trySend);
          return;
        }
        socket.emit("room:join", { code: roomCode, name }, (res: { room?: Room; selfId?: string; error?: string }) => {
          if (res?.error) {
            setErrorMessage(
              res.error === "ROOM_NOT_FOUND"
                ? "This booth doesn't exist anymore — links expire after a while."
                : res.error === "ROOM_FULL"
                ? "This booth already has two people in it."
                : "Couldn't join this booth."
            );
            setPhase("error");
            return;
          }
          if (res?.room && res.selfId) {
            setRoom(res.room);
            setSelfId(res.selfId);
            setPhase(res.room.state === "ACTIVE" ? "session" : "waiting");
          }
        });
      };
      trySend();
    },
    [roomCode, socketRef]
  );

  // socket event wiring
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;

    const onRoomUpdate = (updated: Room) => {
      setRoom(updated);
      setFilter((f) => (updated.filter as FilterId) || f);
      setTheme((t) => (updated.theme as ThemeId) || t);
    };

    const onSessionStarting = ({
      startAt,
      firstPrompt,
    }: {
      startAt: number;
      firstPrompt: string;
    }) => {
      setShots([]);
      shotsRef.current = [];
      setPhase("session");
      setCountdown({ shotIndex: 0, captureAt: startAt, prompt: firstPrompt });
    };

    const onSessionCountdown = (payload: CountdownTarget) => {
      setCountdown(payload);
    };

    socket.on("room:update", onRoomUpdate);
    socket.on("session:starting", onSessionStarting);
    socket.on("session:countdown", onSessionCountdown);

    return () => {
      socket.off("room:update", onRoomUpdate);
      socket.off("session:starting", onSessionStarting);
      socket.off("session:countdown", onSessionCountdown);
    };
  }, [socketRef]);

  function handleToggleReady() {
    const socket = socketRef.current;
    if (!socket || !room || !selfId) return;
    const self = room.participants.find((p) => p.id === selfId);
    socket.emit("room:ready", { ready: !self?.ready });
  }

  function handleFilterChange(id: FilterId) {
    setFilter(id);
    socketRef.current?.emit("room:preferences", { filter: id });
  }

  function handleFlash() {
    play("shutter");
    if (!localVideoRef.current || !countdown) return;
    const dataUrl = captureCombinedFrame(
      localVideoRef.current,
      remoteVideoRef.current,
      getFilter(filter).cssFilter,
      true
    );
    const shot: CapturedShot = { index: countdown.shotIndex, dataUrl, prompt: countdown.prompt };
    const next = [...shotsRef.current, shot];
    shotsRef.current = next;
    setShots(next);

    if (isHost) socketRef.current?.emit("session:shotCaptured");

    setTimeout(() => {
      if (next.length >= 4) {
        finishSession(next);
      } else if (isHost) {
        play("advance");
        socketRef.current?.emit("session:requestNextShot");
      }
    }, 1000);
  }

  async function finishSession(finalShots: CapturedShot[]) {
    setCountdown(null);
    setPhase("developing");
    play("print");
    const partner = room?.participants.find((p) => p.id !== selfId);
    const url = await assemblePhotostrip({
      shots: finalShots,
      theme: getTheme(theme),
      caption,
      nameA: selfName,
      nameB: partner?.name || "Partner",
    });
    setTimeout(() => {
      setStripUrl(url);
      setPhase("strip");
      if (isHost) socketRef.current?.emit("session:complete", { photostripUrl: null });
    }, 2400);
  }

  async function regenerateStrip(nextCaption: string, nextTheme: ThemeId) {
    if (shotsRef.current.length === 0) return;
    setRegenerating(true);
    const partner = room?.participants.find((p) => p.id !== selfId);
    const url = await assemblePhotostrip({
      shots: shotsRef.current,
      theme: getTheme(nextTheme),
      caption: nextCaption,
      nameA: selfName,
      nameB: partner?.name || "Partner",
    });
    setStripUrl(url);
    setRegenerating(false);
  }

  function handleCaptionChange(v: string) {
    setCaption(v);
    regenerateStrip(v, theme);
  }
  function handleThemeChangeOnStrip(id: ThemeId) {
    setTheme(id);
    regenerateStrip(caption, id);
  }

  useEffect(() => {
    if (countdown) play("beep");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (phase === "error") {
    return (
      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-4">
        <AlertTriangle className="h-10 w-10 text-curtain" />
        <h1 className="font-display text-2xl text-ink">{errorMessage}</h1>
        <Button onClick={() => router.push("/")}>Back to start</Button>
      </main>
    );
  }

  if (phase === "join") {
    return (
      <main className="flex-1 flex flex-col">
        <JoinGate roomCode={roomCode} onJoin={joinRoom} />
      </main>
    );
  }

  return (
    <main className="flex-1 flex flex-col">
      <RoomHeader roomCode={roomCode} connected={connected} muted={muted} onToggleMute={toggleMute} />

      {phase === "connecting" && (
        <div className="flex-1 flex items-center justify-center">
          <p className="font-mono text-ink-soft animate-pulse">stepping into the booth…</p>
        </div>
      )}

      {phase === "waiting" && room && (
        <>
          <WaitingRoom
            room={room}
            selfId={selfId}
            localVideoRef={localVideoRef}
            remoteVideoRef={remoteVideoRef}
            peerConnected={peerConnected}
            cameraError={cameraError}
            onRetryCamera={retryCamera}
            selfReady={room.participants.find((p) => p.id === selfId)?.ready ?? false}
            onToggleReady={handleToggleReady}
          />
          <div className="flex justify-center pb-10 -mt-4">
            <FilterSelector value={filter} onChange={handleFilterChange} />
          </div>
        </>
      )}

      {phase === "session" && room && (
        <PhotoSession
          localVideoRef={localVideoRef}
          remoteVideoRef={remoteVideoRef}
          selfName={selfName}
          partnerName={room.participants.find((p) => p.id !== selfId)?.name || "Partner"}
          peerConnected={peerConnected}
          cssFilter={getFilter(filter).cssFilter}
          shots={shots}
          countdown={countdown}
          onBeep={() => play("beep")}
          onFlash={handleFlash}
        />
      )}

      {phase === "developing" && <DevelopingAnimation />}

      {phase === "strip" && stripUrl && room && (
        <PhotostripPreview
          stripDataUrl={stripUrl}
          nameA={selfName}
          nameB={room.participants.find((p) => p.id !== selfId)?.name || "Partner"}
          caption={caption}
          onCaptionChange={handleCaptionChange}
          theme={theme}
          onThemeChange={handleThemeChangeOnStrip}
          regenerating={regenerating}
        />
      )}
    </main>
  );
}
