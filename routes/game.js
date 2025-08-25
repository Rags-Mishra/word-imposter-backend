const express = require("express");
const { createRoom, getWordList } = require("../controllers/gameController");

const router = express.Router();

router.post("/create", createRoom);
router.get("/words", getWordList);

module.exports = router;
