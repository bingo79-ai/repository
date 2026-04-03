// server/routes/rooms.js
/**
 * Room list API
 * Returns all active rooms with players & spectators
 */
import express from "express";

const router = express.Router();

// rooms object will be shared from main index.js
let rooms;

export const setRoomsReference = (roomsRef) => { rooms = roomsRef; };

router.get("/", (req, res) => {
  const roomList = Object.keys(rooms).map(roomId => ({
    id: roomId,
    players: rooms[roomId].players.map(p => p.username),
    spectators: rooms[roomId].spectators.map(s => s.username)
  }));
  res.json(roomList);
});

export default router;