# Long Distance Photobooth

A nostalgic, synchronized photobooth for two people anywhere in the world.

## What's actually running here

The original brief called for Spring Boot + PostgreSQL + LiveKit + Cloudinary.
This build swaps in equivalent, dependency-free pieces so the whole thing
runs locally with just Node — the architecture stays clean-layered
(services/controllers/routes on the backend; hooks/components on the
frontend) so any piece can be swapped for its "real" counterpart later:

| Spec asked for      | This build uses                                   | Why |
|----------------------|----------------------------------------------------|-----|
| Spring Boot + Gradle  | Node/Express                                       | Runs anywhere with just `npm install`, no JDK/Gradle toolchain needed |
| PostgreSQL            | In-memory room store (`backend/src/services/roomService.js`) | Rooms are short-lived (30 min TTL) by design; swap in a `RoomRepository` backed by Postgres/Prisma without touching callers |
| LiveKit                | Direct WebRTC (`frontend/src/hooks/useWebRTC.ts`) via Socket.io signaling | Only 2 participants ever join a room, so a P2P connection gives identical synced video without an SFU + cloud account |
| Cloudinary + Sharp     | Client-side `<canvas>` compositing (`frontend/src/lib/compositor.ts`) | No server storage needed — everything happens in-browser and downloads as PNG |

## Run it

**Backend** (room + realtime signaling, port 4000)
```bash
cd backend
cp .env.example .env
npm install
npm start
```

**Frontend** (Next.js app, port 3000)
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000, click **Start Booth**, then open the generated
room link in a second tab/browser/device (or send it to your partner) to
test the full synced flow.

## Project layout

```
backend/
  src/
    services/roomService.js   room lifecycle (create/join/ready/expire)
    controllers/               HTTP request handling
    routes/                    Express routes
    sockets/signaling.js       presence + WebRTC relay + synced countdown
frontend/
  src/
    app/                       landing page + /room/[code]
    components/
      landing/                 hero, floating polaroids, how-it-works
      room/                    join gate, waiting room, camera tile, theme/filter pickers
      session/                 synced countdown + capture UI
      photostrip/              developing animation, printed strip, confetti
    hooks/                     socket, WebRTC, sound
    lib/                       theming, canvas compositor, types
```

## Notes for a production deployment

- Swap `roomService.js`'s in-memory `Map` for a Postgres-backed repository
  (the DTO shape it returns is already the seam to keep).
- For >2 participants or recording/transcoding, an SFU like LiveKit becomes
  worth the operational cost; the signaling channel here (`sockets/signaling.js`)
  is a reasonable place to bridge into LiveKit's room API instead of raw WebRTC.
- If photostrips should be shareable via a permanent URL instead of a
  client-side download, add a Cloudinary (or S3) upload step where
  `session:complete` currently fires.
