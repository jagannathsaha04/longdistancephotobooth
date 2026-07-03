"use client";

import { MutableRefObject, useCallback, useEffect, useRef, useState } from "react";
import type { Socket } from "socket.io-client";

const ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
};

export type CameraErrorKind = "permission-denied" | "not-found" | "unknown" | null;

interface UseWebRTCArgs {
  socketRef: MutableRefObject<Socket | null>;
  enabled: boolean;
  micEnabled: boolean;
}

/**
 * Peer-to-peer camera/mic call between exactly two participants. This
 * stands in for the LiveKit SFU in the spec: with only two people, a
 * direct WebRTC connection gives identical synchronized video without a
 * media-server dependency, signaled over the same socket used for room
 * presence (see backend/src/sockets/signaling.js).
 */
export function useWebRTC({ socketRef, enabled, micEnabled }: UseWebRTCArgs) {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [peerConnected, setPeerConnected] = useState(false);
  const [cameraError, setCameraError] = useState<CameraErrorKind>(null);

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const makingOfferRef = useRef(false);

  const ensureLocalMedia = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
        audio: true,
      });
      stream.getAudioTracks().forEach((t) => (t.enabled = micEnabled));
      setLocalStream(stream);
      setCameraError(null);
      return stream;
    } catch (err: unknown) {
      const name = (err as { name?: string })?.name;
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        setCameraError("permission-denied");
      } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
        setCameraError("not-found");
      } else {
        setCameraError("unknown");
      }
      return null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const buildPeerConnection = useCallback(
    (stream: MediaStream) => {
      const pc = new RTCPeerConnection(ICE_SERVERS);
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      pc.ontrack = (event) => {
        setRemoteStream(event.streams[0]);
        setPeerConnected(true);
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === "disconnected" || pc.connectionState === "failed") {
          setPeerConnected(false);
        }
      };

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          socketRef.current?.emit("webrtc:ice-candidate", { candidate: event.candidate });
        }
      };

      pcRef.current = pc;
      return pc;
    },
    [socketRef]
  );

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;

    (async () => {
      const stream = await ensureLocalMedia();
      if (!stream || cancelled) return;
      const socket = socketRef.current;
      if (!socket) return;

      const pc = buildPeerConnection(stream);

      const createAndSendOffer = async () => {
        try {
          makingOfferRef.current = true;
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          socket.emit("webrtc:offer", { sdp: pc.localDescription });
        } finally {
          makingOfferRef.current = false;
        }
      };

      const onPeerJoined = () => {
        createAndSendOffer();
      };

      const onOffer = async ({ sdp }: { sdp: RTCSessionDescriptionInit }) => {
        await pc.setRemoteDescription(new RTCSessionDescription(sdp));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit("webrtc:answer", { sdp: pc.localDescription });
      };

      const onAnswer = async ({ sdp }: { sdp: RTCSessionDescriptionInit }) => {
        if (pc.signalingState !== "stable") {
          await pc.setRemoteDescription(new RTCSessionDescription(sdp));
        }
      };

      const onIceCandidate = async ({ candidate }: { candidate: RTCIceCandidateInit }) => {
        try {
          await pc.addIceCandidate(candidate);
        } catch {
          // benign if it arrives before remote description is set
        }
      };

      const onPeerLeft = () => {
        setRemoteStream(null);
        setPeerConnected(false);
      };

      socket.on("peer:joined", onPeerJoined);
      socket.on("webrtc:offer", onOffer);
      socket.on("webrtc:answer", onAnswer);
      socket.on("webrtc:ice-candidate", onIceCandidate);
      socket.on("peer:left", onPeerLeft);

      return () => {
        socket.off("peer:joined", onPeerJoined);
        socket.off("webrtc:offer", onOffer);
        socket.off("webrtc:answer", onAnswer);
        socket.off("webrtc:ice-candidate", onIceCandidate);
        socket.off("peer:left", onPeerLeft);
      };
    })();

    return () => {
      cancelled = true;
      pcRef.current?.close();
      pcRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled]);

  useEffect(() => {
    localStream?.getAudioTracks().forEach((t) => (t.enabled = micEnabled));
  }, [micEnabled, localStream]);

  const retryCamera = useCallback(() => {
    setCameraError(null);
    ensureLocalMedia();
  }, [ensureLocalMedia]);

  return { localStream, remoteStream, peerConnected, cameraError, retryCamera };
}
