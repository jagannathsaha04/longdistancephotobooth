/**
 * Thin controllers: validate input, delegate to the service layer, shape
 * the HTTP response. No business logic lives here.
 */
function makeRoomController(roomService) {
  return {
    health(_req, res) {
      res.json({ status: "ok", service: "photobooth-backend", time: Date.now() });
    },

    create(req, res) {
      const { hostName } = req.body || {};
      if (hostName && typeof hostName !== "string") {
        return res.status(400).json({ error: "INVALID_HOST_NAME" });
      }
      const room = roomService.createRoom({ hostName });
      return res.status(201).json({ room });
    },

    get(req, res) {
      const room = roomService.getRoom(req.params.code);
      if (!room) return res.status(404).json({ error: "ROOM_NOT_FOUND" });
      return res.json({ room });
    },
  };
}

module.exports = { makeRoomController };
