const { ROOM_STATES } = require("../services/roomService");

const POSE_PROMPTS = [
  "Smile 😊",
  "Peace sign ✌️",
  "Make a funny face 😂",
  "Heart hands ❤️",
  "Look surprised 😲",
  "Pretend to laugh 😆",
  "Finger heart 🫰",
  "Wave 👋",
];

function pickPrompt(exclude) {
  const options = POSE_PROMPTS.filter((p) => p !== exclude);
  return options[Math.floor(Math.random() * options.length)];
}

/**
 * Wires all realtime events for the photobooth experience:
 *  - room presence (join/leave/ready)
 *  - WebRTC signaling relay (offer/answer/ice) for the peer video call
 *  - server-authoritative synchronized countdown + capture sequence
 *  - theme/filter sync so both booths always match
 *
 * Rooms only ever hold 2 participants, so a simple relay-by-room-code
 * pattern (no SFU) is sufficient and keeps the whole stack dependency-free.
 */
function registerSignaling(io, roomService) {
  // roomCode -> { sequenceIndex, prompt, capturing }
  const sessionState = new Map();

  io.on("connection", (socket) => {
    let currentRoomCode = null;
    let participantId = socket.id;

    socket.on("room:join", ({ code, name }, ack) => {
      const result = roomService.joinRoom(code, { id: participantId, name: name || "Guest" });
      if (result.error) {
        ack?.({ error: result.error });
        return;
      }
      currentRoomCode = result.room.code;
      socket.join(currentRoomCode);
      ack?.({ room: result.room, selfId: participantId });

      io.to(currentRoomCode).emit("room:update", result.room);
      socket.to(currentRoomCode).emit("peer:joined", { id: participantId, name: name || "Guest" });
    });

    socket.on("room:ready", ({ ready }) => {
      if (!currentRoomCode) return;
      const room = roomService.setReady(currentRoomCode, participantId, !!ready);
      if (!room) return;
      io.to(currentRoomCode).emit("room:update", room);

      if (room.state === ROOM_STATES.READY) {
        // Both ready -> kick off session after a short shared delay so
        // both clients render the "Get ready" transition identically.
        const startAt = Date.now() + 2500;
        sessionState.set(currentRoomCode, { sequenceIndex: 0, prompt: pickPrompt(), capturing: false });
        roomService.setState(currentRoomCode, ROOM_STATES.ACTIVE);
        io.to(currentRoomCode).emit("session:starting", {
          startAt,
          totalShots: 4,
          firstPrompt: sessionState.get(currentRoomCode).prompt,
        });
      }
    });

    socket.on("room:preferences", ({ theme, filter }) => {
      if (!currentRoomCode) return;
      const room = roomService.setPreferences(currentRoomCode, { theme, filter });
      if (room) io.to(currentRoomCode).emit("room:update", room);
    });

    // Client reports it has decoded a countdown tick locally; server just
    // rebroadcasts the canonical target so both sides trust one clock.
    socket.on("session:requestNextShot", () => {
      if (!currentRoomCode) return;
      const state = sessionState.get(currentRoomCode);
      if (!state) return;
      const captureAt = Date.now() + 3200; // matches 3-2-1-FLASH client animation
      const prompt = pickPrompt(state.prompt);
      state.prompt = prompt;
      io.to(currentRoomCode).emit("session:countdown", {
        shotIndex: state.sequenceIndex,
        captureAt,
        prompt,
      });
    });

    socket.on("session:shotCaptured", () => {
      if (!currentRoomCode) return;
      const room = roomService.incrementCaptures(currentRoomCode);
      const state = sessionState.get(currentRoomCode);
      if (state) state.sequenceIndex += 1;
      if (room) io.to(currentRoomCode).emit("room:update", room);
      io.to(currentRoomCode).emit("session:shotComplete", { capturesTaken: room?.capturesTaken });
    });

    socket.on("session:complete", ({ photostripUrl }) => {
      if (!currentRoomCode) return;
      const room = roomService.completeSession(currentRoomCode, photostripUrl || null);
      sessionState.delete(currentRoomCode);
      if (room) io.to(currentRoomCode).emit("room:update", room);
    });

    // --- WebRTC signaling relay (peer-to-peer, 2 participants only) ---
    socket.on("webrtc:offer", ({ sdp }) => {
      if (!currentRoomCode) return;
      socket.to(currentRoomCode).emit("webrtc:offer", { sdp, from: participantId });
    });
    socket.on("webrtc:answer", ({ sdp }) => {
      if (!currentRoomCode) return;
      socket.to(currentRoomCode).emit("webrtc:answer", { sdp, from: participantId });
    });
    socket.on("webrtc:ice-candidate", ({ candidate }) => {
      if (!currentRoomCode) return;
      socket.to(currentRoomCode).emit("webrtc:ice-candidate", { candidate, from: participantId });
    });

    socket.on("disconnect", () => {
      if (!currentRoomCode) return;
      const room = roomService.leaveRoom(currentRoomCode, participantId);
      sessionState.delete(currentRoomCode);
      if (room) {
        io.to(currentRoomCode).emit("room:update", room);
        socket.to(currentRoomCode).emit("peer:left", { id: participantId });
      }
    });
  });
}

module.exports = { registerSignaling, POSE_PROMPTS };
