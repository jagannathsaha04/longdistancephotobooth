const express = require("express");

function roomRoutes(roomController) {
  const router = express.Router();
  router.get("/health", roomController.health);
  router.post("/rooms", roomController.create);
  router.get("/rooms/:code", roomController.get);
  return router;
}

module.exports = { roomRoutes };
