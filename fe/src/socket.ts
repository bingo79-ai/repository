// src/socket.ts
import { io } from "socket.io-client";

export const socket = io("http://192.168.137.22:3000", {
  autoConnect: true,
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
});