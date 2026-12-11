
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const userRoutes = require("./routes/userRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const listingRoutes = require("./routes/listingRoutes");
const chatRoutes = require("./routes/chatRoutes");
const jwt = require("jsonwebtoken");
const prisma = require("./config/prisma");
const wishlistRoutes = require("./routes/wishlistRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const offerRoutes = require("./routes/offerRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();
const server = http.createServer(app);

// Server refreshed for updated environment configuration
const PORT = process.env.PORT || 5000;

// Add your deployed frontend URL(s) in CLIENT_URL, separated by commas
const allowedOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  ...(process.env.CLIENT_URL || "")
    .split(",")
    .map((url) => url.trim().replace(/\/$/, ""))
    .filter(Boolean),
];

// Socket.IO setup
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Make Socket.IO available inside Express controllers
app.set("io", io);

// Socket.IO JWT Authentication
io.use((socket, next) => {
  try {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error("Authentication required"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    socket.userId = decoded.userId;

    next();
  } catch (error) {
    next(new Error("Invalid or expired token"));
  }
});

// Socket connection
// Track online users and their socket connections
const onlineUsers = new Map();

io.on("connection", (socket) => {
  const userId = String(socket.userId);

  console.log("QUBO user connected:", userId);

  // Track multiple tabs/devices for the same user
  if (!onlineUsers.has(userId)) {
    onlineUsers.set(userId, new Set());
  }

  onlineUsers.get(userId).add(socket.id);

  // Send currently online users to the newly connected user
  socket.emit("online-users", Array.from(onlineUsers.keys()));

  // Notify everyone that this user is online
  io.emit("user-online", userId);

  socket.on("join-conversation", async (conversationId) => {
    try {
      const id = Number(conversationId);

      if (!Number.isInteger(id)) return;

      let conversation = await prisma.conversation.findFirst({
        where: {
          id,
          OR: [
            { buyerId: socket.userId },
            { sellerId: socket.userId },
            { listing: { userId: socket.userId } },
          ],
        },
      });

      // Fallback: check if id matches a listingId for this user
      if (!conversation) {
        conversation = await prisma.conversation.findFirst({
          where: {
            listingId: id,
            OR: [
              { buyerId: socket.userId },
              { sellerId: socket.userId },
              { listing: { userId: socket.userId } },
            ],
          },
          orderBy: {
            updatedAt: "desc",
          },
        });
      }

      if (!conversation) {
        socket.emit("socket-error", {
          message: "You are not authorized to join this conversation.",
        });
        return;
      }

      socket.join(`conversation-${conversation.id}`);
      socket.emit("online-users", Array.from(onlineUsers.keys()));

      console.log(`User ${userId} joined conversation ${conversation.id}`);
    } catch (error) {
      console.error("Join conversation error:", error);
    }
  });

  socket.on("get-online-users", () => {
    socket.emit("online-users", Array.from(onlineUsers.keys()));
  });

  socket.on("leave-conversation", (conversationId) => {
    socket.leave(`conversation-${conversationId}`);
  });

  socket.on("disconnect", () => {
    const userSockets = onlineUsers.get(userId);

    if (userSockets) {
      userSockets.delete(socket.id);

      // Mark offline only when all tabs/devices disconnect
      if (userSockets.size === 0) {
        onlineUsers.delete(userId);
        io.emit("user-offline", userId);
      }
    }

    console.log("QUBO user disconnected:", userId);
  });
});


// Express CORS
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

// Body parser middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "QUBO backend is running!",
  });
});

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "QUBO API is live!",
  });
});

// API Routes
app.use("/api/users", userRoutes);
app.use("/api/auth", userRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/listings", listingRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/wishlist", wishlistRoutes); 
app.use("/api/notifications", notificationRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/offers", offerRoutes);
app.use("/api/admin", adminRoutes);

// Contact / Support endpoint
app.post("/api/contact", async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const saved = await prisma.contactMessage.create({
      data: {
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      },
    });

    return res.status(201).json({
      success: true,
      message: "Message sent! Our support team will reach out soon.",
      contact: saved,
    });
  } catch (error) {
    console.error("Contact form error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to send message",
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error",
  });
});

// Start HTTP + Socket.IO server
server.listen(PORT, async () => {
  console.log(`QUBO server is listening on port ${PORT}`);
  console.log("QUBO Socket.IO server is ready!");

  try {
    await prisma.$connect();
    console.log("TiDB Cloud Database connected successfully!");
  } catch (dbError) {
    console.error("Database connection failed:", dbError.message);
  }
});

server.on("error", (error) => {
  console.error("SERVER ERROR:", error);
});

module.exports = { app, server, io };
