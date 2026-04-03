import React, { useEffect, useState } from "react";
import axios from "axios";
import "./RoomList.css";

interface Props {
  onJoin: (roomId: string) => void;
}

const RoomList: React.FC<Props> = ({ onJoin }) => {
  const [rooms, setRooms] = useState<any[]>([]);
  const [roomId, setRoomId] = useState("");

  const fetchRooms = async () => {
    const res = await axios.get("http://192.168.137.22:3000/rooms");
    setRooms(res.data);
  };

  useEffect(() => {
    fetchRooms();
    const interval = setInterval(fetchRooms, 2000);
    return () => clearInterval(interval);
  }, []);

  const joinRoom = (id: string) => {
    if (!id) return alert("Enter room ID");
    onJoin(id);
  };

  return (
    <div className="room-container">
      <div className="room-card">
        <h2>🎮 Game Lobby</h2>

        <div className="room-list">
          {rooms.length === 0 && <p className="empty">No rooms available</p>}

          {rooms.map((r) => (
            <div key={r.id} className="room-item">
              <div>
                <strong>{r.id}</strong>
                <p>{r.players.length}/2 players</p>
              </div>

              <button
                className="join-btn"
                onClick={() => joinRoom(r.id)}
                disabled={r.players.length >= 2}
              >
                {r.players.length >= 2 ? "Full" : "Join"}
              </button>
            </div>
          ))}
        </div>

        <div className="create-section">
          <h3>Create / Join Room</h3>
          <input
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            placeholder="Enter Room ID"
          />
          <button className="create-btn" onClick={() => joinRoom(roomId)}>
            Enter Room
          </button>
        </div>
      </div>
    </div>
  );
};

export default RoomList;