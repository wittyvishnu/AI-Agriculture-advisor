// =========================
// Load Environment Variables FIRST
// =========================
require("dotenv").config();

// =========================
// Core Imports
// =========================
const express = require("express");
const cors = require("cors");

// =========================
// Config Imports
// =========================
const connectDB = require("./config/mongodb");
const mqttClient = require("./config/mqtt"); // MQTT connects automatically
const startIotController = require("./controllers/mqttIotController");

// =========================
// App Initialization
// =========================
const app = express();

// =========================
// GLOBAL DEBUG LOGGER
// =========================
// app.use((req, res, next) => {
//   console.log(`➡️ ${req.method} ${req.url}`);
//   next();
// });

// =========================
// Middleware
// =========================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =========================
// Database Connection
// =========================
connectDB();

// =========================
// MQTT Health Log
// =========================
mqttClient.on("connect", () => {
  console.log("📡 MQTT Ready for publishing...");
  startIotController();
});

// =========================
// Load Routes
// =========================
try {
  console.log("🔹 Loading Auth Routes...");
  app.use("/api/auth", require("./routes/authRoutes"));

  console.log("🔹 Loading Crop Routes...");
  app.use("/api/crops", require("./routes/cropRoutes"));

  console.log("🔹 Loading API Key Routes...");
  app.use("/api/apikeys", require("./routes/apiKeyRoutes"));

  // console.log("🔹 Loading IoT Routes...");
  // app.use("/api/iot", require("./routes/iotRoutes"));

} catch (err) {
  console.error("❌ Error loading routes:", err);
}

// =========================
// Health Check
// =========================
app.get("/", (req, res) => {
  res.json({
    status: "Server Running 🚀",
    mqtt: mqttClient.connected ? "Connected" : "Disconnected",
  });
});

// =========================
// 404 Handler
// =========================
app.use((req, res) => {
  console.log("❌ 404 Route Not Found:", req.url);
  res.status(404).json({ message: "Route not found" });
});

// =========================
// Global Error Handler
// =========================
app.use((err, req, res, next) => {
  console.error("🔥 GLOBAL ERROR CAUGHT:");
  console.error(err.stack);

  res.status(500).json({
    message: err.message || "Internal Server Error",
  });
});

// =========================
// Start Server
// =========================
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("=================================");
  console.log("🚀 Server Started Successfully");
  console.log(`🌐 URL: http://localhost:${PORT}`);
  console.log(`📡 MQTT Status: ${mqttClient.connected ? "Connected" : "Connecting..."}`);
  console.log("=================================");
});