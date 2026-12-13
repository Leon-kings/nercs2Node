
const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

dotenv.config();

/* ============================================================
   ROUTES
============================================================ */

const userRoutes = require("./routers/userRoutes");
const contactRoutes = require("./routers/contactRoutes");
const riskReportRoutes = require("./routers/riskReportRoutes");
const notificationRoutes = require("./routers/notificationRoutes");

/* ============================================================
   APP
============================================================ */

const app = express();

app.disable("x-powered-by");

/* ============================================================
   GLOBAL MIDDLEWARE
============================================================ */

app.use(helmet());

app.use(cors());

app.use(morgan("dev"));

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  })
);

/* ============================================================
   APPLICATION ROUTES
============================================================ */

app.use("/api/users", userRoutes);

app.use("/api/contact", contactRoutes);

app.use("/api/risk-reports", riskReportRoutes);

app.use("/api/notifications", notificationRoutes);

/* ============================================================
   HEALTH CHECK
============================================================ */

app.get("/health", (req, res) => {
  const dbState = mongoose.connection.readyState;

  const dbStatus = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };

  return res.status(200).json({
    success: true,
    application: "Neighbourhood Emergency Contact",
    status: "OK",
    server: "running",
    database: dbStatus[dbState] || "unknown",
    dbState,
    mongoDatabase: mongoose.connection.name || null,
    mongoHost: mongoose.connection.host || null,
    time: new Date().toISOString(),
  });
});

/* ============================================================
   ROOT
============================================================ */

app.get("/", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Neighbourhood Emergency Contact API is running",
    application: "Neighbourhood Emergency Contact",
    version: "1.0.0",

    database: {
      state: mongoose.connection.readyState,
      status:
        mongoose.connection.readyState === 1
          ? "connected"
          : "not connected",
    },

    time: new Date().toISOString(),
  });
});

/* ============================================================
   404 - KEEP THIS LAST
============================================================ */

app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
});

/* ============================================================
   GLOBAL ERROR HANDLER
============================================================ */

app.use((error, req, res, next) => {
  let statusCode = error.statusCode || 500;
  let message = error.message || "Internal server error";

  if (
    error instanceof SyntaxError &&
    error.status === 400 &&
    "body" in error
  ) {
    statusCode = 400;
    message = "Invalid JSON request body";
  }

  if (error.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource ID";
  }

  if (error.code === 11000) {
    statusCode = 409;
    message = "This record already exists";
  }

  if (error.name === "ValidationError") {
    statusCode = 400;

    message = Object.values(error.errors)
      .map((item) => item.message)
      .join(", ");
  }

  if (statusCode >= 500) {
    console.error("SERVER ERROR:", error);
  }

  return res.status(statusCode).json({
    success: false,
    message:
      process.env.NODE_ENV === "production" && statusCode >= 500
        ? "An unexpected server error occurred"
        : message,
  });
});

/* ============================================================
   MONGODB EVENTS
============================================================ */

mongoose.connection.on("connected", () => {
  console.log("================================================");
  console.log("MONGODB CONNECTION ESTABLISHED");
  console.log("Database:", mongoose.connection.name);
  console.log("Host:", mongoose.connection.host);
  console.log("Ready State:", mongoose.connection.readyState);
  console.log("================================================");
});

mongoose.connection.on("disconnected", () => {
  console.error("MONGODB DISCONNECTED");
  console.error("Ready State:", mongoose.connection.readyState);
});

mongoose.connection.on("reconnected", () => {
  console.log("MONGODB RECONNECTED");
  console.log("Ready State:", mongoose.connection.readyState);
});

mongoose.connection.on("error", (error) => {
  console.error("MONGODB ERROR:", error.message);
  console.error("Ready State:", mongoose.connection.readyState);
});

/* ============================================================
   CONNECT DATABASE
============================================================ */

const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is not configured");
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }

    console.log("CONNECTING TO MONGODB...");

    await mongoose.connect(process.env.MONGODB_URI);

    if (mongoose.connection.readyState !== 1) {
      throw new Error("MongoDB connection was not established");
    }

    console.log("MONGODB CONNECTED SUCCESSFULLY");
    console.log("Database:", mongoose.connection.name);

    return true;

  } catch (error) {
    console.error("MONGODB CONNECTION FAILED:", error.message);

    return false;
  }
};

/* ============================================================
   SERVER START
============================================================ */

const PORT = process.env.PORT || 5000;

let server;
let shuttingDown = false;

const startServer = async () => {
  console.log("STARTING NEIGHBOURHOOD EMERGENCY CONTACT API...");

  const dbConnected = await connectDB();

  if (!dbConnected) {
    console.error(
      "SERVER STARTUP ABORTED: MongoDB unavailable."
    );

    process.exitCode = 1;
    return;
  }

  server = app.listen(PORT, "0.0.0.0", () => {
    console.log("================================================");
    console.log("NEIGHBOURHOOD EMERGENCY CONTACT API");
    console.log("SERVER STARTED SUCCESSFULLY");
    console.log("Port:", PORT);
    console.log("Host: 0.0.0.0");
    console.log("MongoDB: CONNECTED");
    console.log("================================================");
  });

  server.on("error", (error) => {
    console.error("HTTP SERVER ERROR:", error.message);
  });
};

/* ============================================================
   GRACEFUL SHUTDOWN
============================================================ */

const shutdown = async (signal) => {
  if (shuttingDown) return;

  shuttingDown = true;

  console.log(`${signal} RECEIVED. SHUTTING DOWN...`);

  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) return reject(error);
          resolve();
        });
      });
    }

    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }

    console.log("SERVER AND MONGODB CLOSED SUCCESSFULLY");

    process.exitCode = 0;

  } catch (error) {
    console.error("SHUTDOWN ERROR:", error.message);

    process.exitCode = 1;
  }
};

process.on("SIGTERM", () => shutdown("SIGTERM"));

process.on("SIGINT", () => shutdown("SIGINT"));

/* ============================================================
   START APPLICATION
============================================================ */

startServer().catch((error) => {
  console.error("APPLICATION STARTUP ERROR:", error.message);
  process.exitCode = 1;
});

module.exports = app;
