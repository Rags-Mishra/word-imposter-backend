const words = require("../utils/wordList");

exports.createRoom = (req, res) => {
  const roomCode = Math.random().toString(36).substring(2, 7).toUpperCase();
  res.json({ roomCode });
};

exports.getWordList = (req, res) => {
  res.json(words);
};
