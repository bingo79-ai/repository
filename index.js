// server/index.js
const express = require("express");
const http = require("http");
const cors = require("cors");
const { signup, signin } = require('./controllers/auth_controller');
const { getRoooms } = require("./controllers/room_controller");
const { getIo } = require("./sockets");


// 192.168.137.xxx: RegExp(regular expression)

const app = express();

app.use(cors());
app.use(express.json());

const server = http.createServer(app);
getIo(server);


/**
 * REST API - Signup
*/
app.post("/signup", signup);

/**
 * REST API - Signin
*/
app.post("/signin", signin);

/**
 * REST API - Get list of rooms
*/
app.get("/rooms", getRoooms);

/**
 * Socket.IO - Real-time multiplayer
*/
// ===== Socket.IO =====

server.listen(3000, () => console.log("Server running on port 3000"));