require("dotenv").config();
const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const { RoomService } = require("./services/roomService");
const { makeRoomController } = require("./controllers/roomController");
const { roomRoutes } = require("./routes/roomRoutes");
const { registerSignaling } = require("./sockets/signaling");

const PORT = process.env.PORT || 4000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:3000";

const app = express();
app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(express.json());

const roomService = new RoomService();
const roomController = makeRoomController(roomService);
app.use("/api", roomRoutes(roomController));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "INTERNAL_ERROR" });
});

const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: { origin: CLIENT_ORIGIN, credentials: true },
});

registerSignaling(io, roomService);

httpServer.listen(PORT, () => {
  console.log(`📸 Photobooth signaling server listening on :${PORT}`);
});
