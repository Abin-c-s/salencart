
const express = require("express");
const router = express.Router();

const {
  createConversation,
  getConversations,
  getConversationById,
  getMessages,
  sendMessage,
} = require("../controllers/chatController");

const authMiddleware = require("../middlewares/authMiddleware");
const upload = require("../middlewares/uploadMiddleware");

// All chat routes require login
router.use(authMiddleware);

// Start or retrieve a conversation
router.post("/conversations", createConversation);

// Get buyer/seller inbox
router.get("/conversations", getConversations);

// Get a single conversation by ID (or listing ID)
router.get("/conversations/:id", getConversationById);

// Get messages in a conversation
router.get("/conversations/:id/messages", getMessages);

// Send a message (optional photo attachment)
router.post("/conversations/:id/messages", upload.single("image"), sendMessage);

module.exports = router;
