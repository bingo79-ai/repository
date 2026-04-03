import React, { useEffect, useState } from "react";
import { socket } from "../socket";
import type { User, Player } from "../types";
import './Game.css'; // Import the CSS file

interface Props {
  user: User;
  roomId: string;
  onLeave: () => void;
  onLogout: () => void;
}

const Game: React.FC<Props> = ({ user, roomId, onLeave, onLogout }) => {
  const [board, setBoard] = useState<(null | "X" | "O")[]>(Array(9).fill(null));
  const [players, setPlayers] = useState<Player[]>([]);
  const [mySymbol, setMySymbol] = useState<"X" | "O" | null>(null);
  const [turn, setTurn] = useState<"X" | "O">("X");
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<"X" | "O" | "Draw" | null>(null);

  const checkWinner = (b: (null | "X" | "O")[]) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];
    for (let [a, b1, c] of lines) {
      if (b[a] && b[a] === b[b1] && b[a] === b[c]) {
        return b[a];
      }
    }
    return null;
  };

  useEffect(() => {
    const joinRoom = () => {
      socket.emit("joinRoom", {
        roomId,
        userId: user.id,
        username: user.username
      });
    };

    if (!socket.connected) socket.connect();
    joinRoom();

    socket.on("connect", joinRoom);
    socket.on("updateRoom", (room: any) => {
      setPlayers(room.players);
      setBoard(room.board);
      setTurn(room.turn);

      const me = room.players.find((p: any) => p.userId === user.id);
      setMySymbol(me ? me.symbol : null);
    });

    return () => {
      socket.off("connect", joinRoom);
      socket.off("updateRoom");
    };
  }, [roomId, user.id]);

  useEffect(() => {
    const handleMove = ({ index, symbol, turn }: any) => {
      setBoard(prev => {
        const b = [...prev];
        b[index] = symbol;

        const win = checkWinner(b);

        if (win) {
          setGameOver(true);
          setWinner(win);
        } else if (!b.includes(null)) {
          setGameOver(true);
          setWinner("Draw");
        }

        return b;
      });

      setTurn(turn);
    };

    socket.on("move", handleMove);
    return () => {
      socket.off("move", handleMove);
    };
  }, []);

  const handleClick = (i: number) => {
    if (board[i] || gameOver || mySymbol !== turn) return;

    socket.emit("move", {
      roomId,
      index: i,
      userId: user.id
    });
  };

  const leaveRoom = () => {
    socket.emit("leaveRoom", { roomId, userId: user.id });
    localStorage.removeItem("roomId");
    onLeave();
  };

  const logout = () => {
    socket.emit("leaveRoom", { roomId, userId: user.id });
    localStorage.clear();
    onLogout();
  };

  return (
    <div className="game-container">
      <h2 className="room-title">Room: {roomId}</h2>
      <h3 className="status">You are {mySymbol} | Turn: {turn}</h3>

      <div className="board">
        {board.map((cell, i) => (
          <button
            key={i}
            onClick={() => handleClick(i)}
            disabled={cell !== null || gameOver || mySymbol !== turn}
            className={`cell ${cell ? cell : ''}`}
          >
            {cell}
          </button>
        ))}
      </div>

      {gameOver && (
        <h3 className={`result ${winner === "Draw" ? "draw" : winner === mySymbol ? "win" : "lose"}`}>
          {winner === "Draw"
            ? "Draw"
            : winner === mySymbol
              ? "You Win 🎉"
              : "You Lose 😢"}
        </h3>
      )}

      <div className="controls">
        <button className="control-button" onClick={leaveRoom}>Leave Room</button>
        <button className="control-button" onClick={logout}>Logout</button>
      </div>
    </div>
  );
};

export default Game;