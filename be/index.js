// server/index.js
const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
const { createUser, getUserByUsername, saveGameResult } = require("./models");
const bcrypt = require("bcrypt");

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// In-memory rooms structure
const rooms = {};

/**
 * REST API - Signup
 */
app.post("/signup", async (req, res) => {
  const { username, password } = req.body;
  try {
    const exists = await getUserByUsername(username);
    if (exists) return res.json({ success: false, message: "Username exists" });
    const id = await createUser(username, password);
    res.json({ success: true, id, username });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/**
 * REST API - Signin
 */
app.post("/signin", async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = await getUserByUsername(username);
    if (!user) return res.json({ success: false, message: "User not found" });
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.json({ success: false, message: "Wrong password" });
    res.json({ success: true, id: user.id, username: user.username });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/**
 * REST API - Get list of rooms
 */
app.get("/rooms", (req, res) => {
  res.json(Object.values(rooms));
});

/**
 * Socket.IO - Real-time multiplayer
 */
// ===== Socket.IO =====
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // JOIN ROOM
  socket.on("joinRoom", ({ roomId, userId, username }) => {
    if (!rooms[roomId]) {
      rooms[roomId] = {
        id: roomId,
        players: [],
        spectators: [],
        board: Array(9).fill(null),
        turn: "X",
        gameOver: false,
        winner: null
      };
    }

    const room = rooms[roomId];

    if (room.players.length < 2) {
      const symbol = room.players.length === 0 ? "X" : "O";
      room.players.push({ socketId: socket.id, userId, username, symbol });
    } else {
      room.spectators.push({ socketId: socket.id, userId, username });
    }

    socket.join(roomId);

    // ✅ send full state
    io.to(roomId).emit("updateRoom", room);
  });

  // ✅ MOVE (SERVER CONTROLS TURN)
  socket.on("move", ({ roomId, index, userId }) => {
    const room = rooms[roomId];
    if (!room) return;

    const player = room.players.find(p => p.userId === userId);
    if (!player) return;

    // ❗ validate turn
    if (room.turn !== player.symbol) return;

    // ❗ prevent overwrite
    if (room.board[index]) return;

    // ✅ apply move
    room.board[index] = player.symbol;

    // ✅ switch turn
    room.turn = room.turn === "X" ? "O" : "X";

    // ✅ broadcast authoritative update
    io.to(roomId).emit("move", {
      index,
      symbol: player.symbol,
      turn: room.turn
    });
  });

  // LEAVE ROOM
  socket.on("leaveRoom", ({ roomId, userId }) => {
    const room = rooms[roomId];
    if (!room) return;

    room.players = room.players.filter(p => p.userId !== userId);
    room.spectators = room.spectators.filter(s => s.userId !== userId);

    io.to(roomId).emit("updateRoom", room);
  });

  // DISCONNECT CLEANUP
  socket.on("disconnect", () => {
    for (const roomId in rooms) {
      const room = rooms[roomId];

      room.players = room.players.filter(p => p.socketId !== socket.id);
      room.spectators = room.spectators.filter(s => s.socketId !== socket.id);

      io.to(roomId).emit("updateRoom", room);
    }
  });
});

server.listen(3000, () => console.log("Server running on port 3000"));