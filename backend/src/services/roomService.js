const { nanoid } = require("nanoid");

/**
 * Room lifecycle states.
 * WAITING   -> only one participant has ever joined
 * PAIRED    -> both participants connected
 * READY     -> both participants pressed "I'm ready"
 * ACTIVE    -> photo session in progress
 * COMPLETE  -> photostrip generated
 * EXPIRED   -> ttl elapsed, room + media purged
 */
const ROOM_STATES = Object.freeze({
  WAITING: "WAITING",
  PAIRED: "PAIRED",
  READY: "READY",
  ACTIVE: "ACTIVE",
  COMPLETE: "COMPLETE",
  EXPIRED: "EXPIRED",
});

const ROOM_TTL_MS = 30 * 60 * 1000; // 30 minutes of inactivity -> expire
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no ambiguous chars

/**
 * In-memory Room repository.
 * In a production deployment this would be backed by PostgreSQL (see
 * README notes) but the interface below is the seam you'd swap out --
 * everything above this file only talks to createRoom/getRoom/etc.
 */
class RoomService {
  constructor() {
    /** @type {Map<string, Room>} */
    this.rooms = new Map();
    setInterval(() => this._sweepExpired(), 60 * 1000).unref?.();
  }

  createRoom({ hostName } = {}) {
    const code = this._generateUniqueCode();
    const now = Date.now();
    const room = {
      code,
      state: ROOM_STATES.WAITING,
      createdAt: now,
      expiresAt: now + ROOM_TTL_MS,
      participants: {}, // socketId -> { id, name, ready, connectedAt }
      theme: "classic",
      filter: "none",
      capturesTaken: 0,
      photostripUrl: null,
    };
    this.rooms.set(code, room);
    return this._toDto(room);
  }

  getRoom(code) {
    const room = this.rooms.get(this._normalize(code));
    if (!room) return null;
    if (room.expiresAt < Date.now()) {
      this.rooms.delete(room.code);
      return null;
    }
    return this._toDto(room);
  }

  _getRaw(code) {
    return this.rooms.get(this._normalize(code)) || null;
  }

  joinRoom(code, participant) {
    const room = this._getRaw(code);
    if (!room) return { error: "ROOM_NOT_FOUND" };
    const count = Object.keys(room.participants).length;
    if (count >= 2 && !room.participants[participant.id]) {
      return { error: "ROOM_FULL" };
    }
    room.participants[participant.id] = {
      ...participant,
      ready: false,
      connectedAt: Date.now(),
    };
    room.expiresAt = Date.now() + ROOM_TTL_MS;
    room.state =
      Object.keys(room.participants).length === 2
        ? ROOM_STATES.PAIRED
        : ROOM_STATES.WAITING;
    return { room: this._toDto(room) };
  }

  leaveRoom(code, participantId) {
    const room = this._getRaw(code);
    if (!room) return null;
    delete room.participants[participantId];
    room.state = ROOM_STATES.WAITING;
    // reset readiness for whoever remains
    Object.values(room.participants).forEach((p) => (p.ready = false));
    return this._toDto(room);
  }

  setReady(code, participantId, ready) {
    const room = this._getRaw(code);
    if (!room || !room.participants[participantId]) return null;
    room.participants[participantId].ready = ready;
    const all = Object.values(room.participants);
    if (all.length === 2 && all.every((p) => p.ready)) {
      room.state = ROOM_STATES.READY;
    } else if (room.state === ROOM_STATES.READY) {
      room.state = ROOM_STATES.PAIRED;
    }
    return this._toDto(room);
  }

  setState(code, state) {
    const room = this._getRaw(code);
    if (!room) return null;
    room.state = state;
    return this._toDto(room);
  }

  setPreferences(code, { theme, filter }) {
    const room = this._getRaw(code);
    if (!room) return null;
    if (theme) room.theme = theme;
    if (filter) room.filter = filter;
    return this._toDto(room);
  }

  incrementCaptures(code) {
    const room = this._getRaw(code);
    if (!room) return null;
    room.capturesTaken += 1;
    return this._toDto(room);
  }

  completeSession(code, photostripUrl) {
    const room = this._getRaw(code);
    if (!room) return null;
    room.state = ROOM_STATES.COMPLETE;
    room.photostripUrl = photostripUrl;
    return this._toDto(room);
  }

  _sweepExpired() {
    const now = Date.now();
    for (const [code, room] of this.rooms) {
      if (room.expiresAt < now) {
        this.rooms.delete(code);
      }
    }
  }

  _generateUniqueCode() {
    let code;
    do {
      code = Array.from(
        { length: 8 },
        () => CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)]
      ).join("");
    } while (this.rooms.has(code));
    return code;
  }

  _normalize(code) {
    return String(code || "").toUpperCase().trim();
  }

  _toDto(room) {
    return {
      code: room.code,
      state: room.state,
      theme: room.theme,
      filter: room.filter,
      capturesTaken: room.capturesTaken,
      photostripUrl: room.photostripUrl,
      createdAt: room.createdAt,
      expiresAt: room.expiresAt,
      participants: Object.values(room.participants).map((p) => ({
        id: p.id,
        name: p.name,
        ready: p.ready,
      })),
    };
  }
}

module.exports = { RoomService, ROOM_STATES };
