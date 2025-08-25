const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const gameRoutes = require("./routes/game");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/game", gameRoutes);

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

// Store game rooms in-memory
let rooms = {};

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("joinRoom", ({ roomCode, playerName }) => {
    if (!rooms[roomCode]) {
      rooms[roomCode] = { players: [], imposter: null, word: null };
    }

    rooms[roomCode].players.push({ id: socket.id, name: playerName });

    socket.join(roomCode);
    io.to(roomCode).emit("updatePlayers", rooms[roomCode].players);
  });

  socket.on("startGame", ({ roomCode }) => {
  if (!rooms[roomCode]) return;

  const players = rooms[roomCode].players;
  if (players.length < 3) {
    io.to(roomCode).emit("gameError", "Need at least 3 players to start.");
    return;
  }

  // Pick a random word and random imposter
  const words = ["Apple", "Banana", "Tiger", "Elephant", "Football"];
  const chosenWord = words[Math.floor(Math.random() * words.length)];
  const imposter = players[Math.floor(Math.random() * players.length)];
  rooms[roomCode].word = chosenWord;
  rooms[roomCode].imposter = imposter.id;

  // Assign roles
  players.forEach((player) => {
    if (player.id === imposter.id) {
      io.to(player.id).emit("assignRole", { role: "imposter" });
    } else {
      io.to(player.id).emit("assignRole", { role: "player", word: chosenWord });
    }
  });

  io.to(roomCode).emit("gameStarted");
});


  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
    for (let roomCode in rooms) {
      rooms[roomCode].players = rooms[roomCode].players.filter(
        (p) => p.id !== socket.id
      );
      io.to(roomCode).emit("updatePlayers", rooms[roomCode].players);
    }
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
