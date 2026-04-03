const { Server } = require("socket.io");
const { NEXT_TURN, BLANK_BOARD, FIRST_PLAYER, PLAYING } = require("../utils/util");

const rooms = {};

function getIo(server) {

  const io = new Server(server, { cors: { origin: "*" } });
  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);;

    // JOIN ROOM
    socket.on("joinRoom", ({ roomId, userId, username }) => {
      if (!rooms[roomId]) {
        rooms[roomId] = {
          id: roomId,
          players: [],
          spectators: [],
          board: BLANK_BOARD,
          turn: FIRST_PLAYER,
          gameOver: PLAYING,
          winner: null
        };
        console.log(rooms[roomId]);
      }

      const room = rooms[roomId];

      if (room.players.length < 2) {
        const symbol = room.players.length === 0 ? "X" : "O";
        room.players.push({ socketId: socket.id, userId, username, symbol });
      } else {
        room.spectators.push({ socketId: socket.id, userId, username });
      }

      socket.join(roomId);

      // send full state
      io.to(roomId).emit("updateRoom", room);
    });

    // MOVE (SERVER CONTROLS TURN)
    socket.on("move", ({ roomId, index, userId }) => {
      const room = rooms[roomId];
      if (!room) return;

      const player = room.players.find(p => p.userId === userId);
      if (!player) return;

      // validate turn
      if (room.turn !== player.symbol) return;

      // prevent overwrite
      if (room.board[index]) return;

      // apply move
      room.board[index] = player.symbol;

      // switch turn
      room.turn = NEXT_TURN[room.turn];

      // broadcast authoritative update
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

    socket.on("restartGame", ({ roomId }) => {
      const room = rooms[roomId];
      if (!room) return;

      room.board = Array(9).fill(null);
      room.turn = FIRST_PLAYER;
      room.gameOver = PLAYING;
      room.winner = null;

      io.to(roomId).emit("restartGame");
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
  return io;
}
module.exports = { getIo, rooms }