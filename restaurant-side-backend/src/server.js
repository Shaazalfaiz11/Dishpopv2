require("dotenv").config();

/* ======================
   IMPORTS
====================== */
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const http = require("http");
const { Server } = require("socket.io");

/* ======================
   ROUTES (ONLY EXISTING)
====================== */
const authRoutes = require("./routes/auth.routes.js");
const menuRoutes = require("./routes/menuRoutes.js");
const dishRoutes = require("./routes/dishRoutes.js");
const orderRoutes = require("./routes/orderRoutes.js");
const restaurantRoutes = require("./routes/restaurant.routes.js");
const arStatsRoutes = require("./routes/arStats.routes.js");
const feedbackRoutes = require("./routes/feedback.routes.js");

/* ======================
   MIDDLEWARES
====================== */
const errorMiddleware = require("./middlewares/error.js");

/* ======================
   SOCKET HANDLER
====================== */
const socketHandler = require("./config/socket.js");

/* ======================
   EXPRESS APP
====================== */
const app = express();

/* ======================
   CORS CONFIG
====================== */
app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:5174"],
    credentials: true,
  })
);

/* ======================
   GLOBAL MIDDLEWARES
====================== */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

/* ======================
   MONGO CONNECTION
====================== */
mongoose
  .connect(process.env.MONGO_URL)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Error:", err));

/* ======================
   HTTP + SOCKET SERVER
====================== */
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "http://localhost:5174"],
    credentials: true,
  },
});

// make io available in controllers
app.set("io", io);

// init sockets
socketHandler(io);

/* ======================
   ROUTES
====================== */

// AUTH
app.use("/api/auth", authRoutes);

// RESTAURANT
app.use("/api/v1/restaurant", restaurantRoutes);

// MENU / DISH / ORDER
app.use("/api/v1", menuRoutes);
app.use("/api/v1", dishRoutes);
app.use("/api/v1", orderRoutes);

// ANALYTICS & FEEDBACK
app.use("/api/ar-stats", arStatsRoutes);
app.use("/api/feedback", feedbackRoutes);

// HEALTH CHECK
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Backend running successfully",
  });
});

/* ======================
   404 HANDLER
====================== */
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

/* ======================
   GLOBAL ERROR HANDLER
====================== */
app.use(errorMiddleware);

/* ======================
   START SERVER
====================== */
const PORT = process.env.PORT || 5001;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
