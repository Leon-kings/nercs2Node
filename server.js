
// const express = require("express");
// const mongoose = require("mongoose");
// const cors = require("cors");
// const dotenv = require("dotenv");

// const userRoutes = require("./routers/userRoutes");
// const contactRoutes = require("./routers/contactRoutes");
// const riskReportRoutes = require("./routers/riskReportRoutes");
// const notificationRoutes = require("./routers/notificationRoutes");

// dotenv.config();

// // ==========================================
// // INITIALIZE APPLICATION
// // ==========================================

// const app = express();
// const PORT = process.env.PORT || 5000;

// app.disable("x-powered-by");

// // ==========================================
// // CORS CONFIGURATION
// // ==========================================

// const allowedOrigins = [
//   // Local development
//   "http://localhost:5173",
//   "http://127.0.0.1:5173",

//   // Production - Netlify
//   "https://neighbourhood-emergence.netlify.app",
// ];

// const corsOptions = {
//   origin: (origin, callback) => {
//     if (!origin || allowedOrigins.includes(origin)) {
//       return callback(null, true);
//     }

//     return callback(new Error("Origin not allowed by CORS"));
//   },

//   credentials: true,

//   methods: [
//     "GET",
//     "POST",
//     "PUT",
//     "PATCH",
//     "DELETE",
//     "OPTIONS",
//   ],

//   allowedHeaders: [
//     "Content-Type",
//     "Authorization",
//   ],

//   optionsSuccessStatus: 204,
// };

// // ==========================================
// // GLOBAL MIDDLEWARE
// // ==========================================

// // CORS must execute before API routes
// app.use(cors(corsOptions));

// app.use(express.json({
//   limit: "10kb",
// }));

// app.use(express.urlencoded({
//   extended: true,
//   limit: "10kb",
// }));

// // ==========================================
// // API HEALTH CHECK
// // ==========================================

// app.get("/", (req, res) => {
//   res.status(200).json({
//     success: true,
//     message: "Resident Management API is running",
//     status: "healthy",

//     database:
//       mongoose.connection.readyState === 1
//         ? "connected"
//         : "disconnected",

//     timestamp: new Date().toISOString(),
//   });
// });

// // ==========================================
// // API ROUTES
// // ==========================================

// app.use("/api/users", userRoutes);
// app.use("/api/contact", contactRoutes);
// app.use("/api/risk-reports", riskReportRoutes);
// app.use("/api/notifications", notificationRoutes);

// // ==========================================
// // HANDLE UNKNOWN ROUTES
// // ==========================================

// app.use((req, res, next) => {
//   const error = new Error(
//     `Route not found: ${req.method} ${req.originalUrl}`
//   );

//   error.statusCode = 404;

//   next(error);
// });

// // ==========================================
// // GLOBAL ERROR HANDLER
// // ==========================================

// app.use((error, req, res, next) => {
//   let statusCode = error.statusCode || 500;
//   let message = error.message || "Internal server error";

//   // CORS errors
//   if (error.message === "Origin not allowed by CORS") {
//     statusCode = 403;
//     message = "This origin is not allowed to access the API";
//   }

//   // Invalid JSON
//   if (
//     error instanceof SyntaxError &&
//     error.status === 400 &&
//     "body" in error
//   ) {
//     statusCode = 400;
//     message = "Invalid JSON request body";
//   }

//   // Invalid MongoDB ID
//   if (error.name === "CastError") {
//     statusCode = 400;
//     message = "Invalid resource ID";
//   }

//   // Duplicate database fields
//   if (error.code === 11000) {
//     statusCode = 409;
//     message = "This record already exists";
//   }

//   // Mongoose validation errors
//   if (error.name === "ValidationError") {
//     statusCode = 400;

//     message = Object.values(error.errors)
//       .map((item) => item.message)
//       .join(", ");
//   }

//   // Server-side logging
//   if (statusCode >= 500) {
//     console.error("[SERVER ERROR]", error);
//   }

//   return res.status(statusCode).json({
//     success: false,

//     message:
//       process.env.NODE_ENV === "production" && statusCode >= 500
//         ? "An unexpected server error occurred"
//         : message,
//   });
// });

// // ==========================================
// // DATABASE CONNECTION & SERVER STARTUP
// // ==========================================

// let server;

// const startServer = async () => {
//   try {
//     if (!process.env.MONGODB_URI) {
//       throw new Error("MONGODB_URI is missing from .env");
//     }

//     if (!process.env.JWT_SECRET) {
//       throw new Error("JWT_SECRET is missing from .env");
//     }

//     // Connect MongoDB
//     await mongoose.connect(process.env.MONGODB_URI);

//     console.log("\n====================================");
//     console.log("       DATABASE CONNECTED");
//     console.log("====================================");

//     console.log(`Database: ${mongoose.connection.name}`);

//     // Start Express server
//     server = app.listen(PORT, "0.0.0.0", () => {
//       console.log("\n====================================");
//       console.log("    RESIDENT MANAGEMENT API");
//       console.log("====================================");

//       console.log(`Environment : ${process.env.NODE_ENV || "development"}`);
//       console.log(`Port        : ${PORT}`);
//       console.log(`Server      : http://localhost:${PORT}`);

//       console.log(`Users API   : http://localhost:${PORT}/api/users`);
//       console.log(`Contact API : http://localhost:${PORT}/api/contact`);

//       console.log("\nALLOWED FRONTEND ORIGINS:");

//       allowedOrigins.forEach((origin) => {
//         console.log(`- ${origin}`);
//       });

//       console.log("====================================");
//       console.log("       SERVER STARTED SUCCESSFULLY");
//       console.log("====================================\n");
//     });

//   } catch (error) {
//     console.error("\n[STARTUP ERROR]", error.message);
//     process.exit(1);
//   }
// };

// // ==========================================
// // DATABASE ERROR HANDLING
// // ==========================================

// mongoose.connection.on("error", (error) => {
//   console.error("[MONGODB ERROR]", error.message);
// });

// mongoose.connection.on("disconnected", () => {
//   console.warn("[MONGODB] Database disconnected");
// });

// // ==========================================
// // GRACEFUL SERVER SHUTDOWN
// // ==========================================

// const shutdown = async (signal) => {
//   console.log(`\n[${signal}] Shutting down application...`);

//   try {
//     if (server) {
//       await new Promise((resolve, reject) => {
//         server.close((error) => {
//           if (error) reject(error);
//           else resolve();
//         });
//       });
//     }

//     await mongoose.disconnect();

//     console.log("[SHUTDOWN] Server closed successfully");

//     process.exit(0);

//   } catch (error) {
//     console.error("[SHUTDOWN ERROR]", error.message);

//     process.exit(1);
//   }
// };

// process.on("SIGINT", () => shutdown("SIGINT"));
// process.on("SIGTERM", () => shutdown("SIGTERM"));

// // ==========================================
// // START APPLICATION
// // ==========================================

// startServer();











const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

const userRoutes = require("./routers/userRoutes");
const contactRoutes = require("./routers/contactRoutes");
const riskReportRoutes = require("./routers/riskReportRoutes");
const notificationRoutes = require("./routers/notificationRoutes");

dotenv.config();

// ==========================================
// INITIALIZE APPLICATION
// ==========================================

const app = express();
const PORT = process.env.PORT || 5000;

app.disable("x-powered-by");

// ==========================================
// PUBLIC CORS CONFIGURATION
// ==========================================

app.use(cors());

// ==========================================
// GLOBAL MIDDLEWARE
// ==========================================

app.use(express.json());

app.use(express.urlencoded({
  extended: true,
}));

// ==========================================
// API HEALTH CHECK
// ==========================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Resident Management API is running",
    status: "healthy",

    database:
      mongoose.connection.readyState === 1
        ? "connected"
        : "disconnected",

    timestamp: new Date().toISOString(),
  });
});

// ==========================================
// SERVER HEALTH CHECK
// ==========================================

app.get("/health", (req, res) => {
  const databaseConnected =
    mongoose.connection.readyState === 1;

  res.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,
    server: "running",

    database: databaseConnected
      ? "connected"
      : "disconnected",

    timestamp: new Date().toISOString(),
  });
});

// ==========================================
// API ROUTES
// ==========================================

app.use("/api/users", userRoutes);

app.use("/api/contact", contactRoutes);

app.use("/api/risk-reports", riskReportRoutes);

app.use("/api/notifications", notificationRoutes);

// ==========================================
// HANDLE UNKNOWN ROUTES
// ==========================================

app.use((req, res, next) => {
  const error = new Error(
    `Route not found: ${req.method} ${req.originalUrl}`
  );

  error.statusCode = 404;

  next(error);
});

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use((error, req, res, next) => {
  let statusCode = error.statusCode || 500;

  let message =
    error.message || "Internal server error";

  // Invalid JSON
  if (
    error instanceof SyntaxError &&
    error.status === 400 &&
    "body" in error
  ) {
    statusCode = 400;
    message = "Invalid JSON request body";
  }

  // Invalid MongoDB ID
  if (error.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource ID";
  }

  // Duplicate database fields
  if (error.code === 11000) {
    statusCode = 409;
    message = "This record already exists";
  }

  // Mongoose validation errors
  if (error.name === "ValidationError") {
    statusCode = 400;

    message = Object.values(error.errors)
      .map((item) => item.message)
      .join(", ");
  }

  // Server error logging
  if (statusCode >= 500) {
    console.error("[SERVER ERROR]", error);
  }

  return res.status(statusCode).json({
    success: false,

    message:
      process.env.NODE_ENV === "production" &&
      statusCode >= 500
        ? "An unexpected server error occurred"
        : message,
  });
});

// ==========================================
// DATABASE CONNECTION EVENTS
// ==========================================

mongoose.connection.on("connected", () => {
  console.log("[MONGODB] Connected successfully");
  console.log(
    `[MONGODB] Database: ${mongoose.connection.name}`
  );
});

mongoose.connection.on("error", (error) => {
  console.error("[MONGODB ERROR]", error.message);
});

mongoose.connection.on("disconnected", () => {
  console.warn("[MONGODB] Database disconnected");
});

// ==========================================
// DATABASE CONNECTION & SERVER STARTUP
// ==========================================

let server;

const startServer = async () => {
  try {
    // Check environment variables
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing from environment variables");
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing from environment variables");
    }

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("====================================");
    console.log("       DATABASE CONNECTED");
    console.log("====================================");

    console.log(
      `Database: ${mongoose.connection.name}`
    );

    // Start Express server
    server = app.listen(PORT, () => {
      console.log("====================================");
      console.log("    RESIDENT MANAGEMENT API");
      console.log("====================================");

      console.log(
        `Environment: ${process.env.NODE_ENV || "development"}`
      );

      console.log(`Port: ${PORT}`);

      console.log("Server: Running successfully");

      console.log("====================================");
      console.log("          API ROUTES");
      console.log("====================================");

      console.log("Users: /api/users");
      console.log("Contacts: /api/contact");
      console.log("Risk Reports: /api/risk-reports");
      console.log("Notifications: /api/notifications");

      console.log("====================================");
      console.log("    SERVER STARTED SUCCESSFULLY");
      console.log("====================================");
    });

    server.on("error", (error) => {
      console.error(
        "[SERVER LISTEN ERROR]",
        error.message
      );

      process.exit(1);
    });

  } catch (error) {
    console.error(
      "[STARTUP ERROR]",
      error.message
    );

    process.exit(1);
  }
};

// ==========================================
// GRACEFUL SERVER SHUTDOWN
// ==========================================

const shutdown = async (signal) => {
  console.log(
    `\n[${signal}] Shutting down application...`
  );

  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        });
      });
    }

    await mongoose.disconnect();

    console.log(
      "[SHUTDOWN] Server closed successfully"
    );

    process.exit(0);

  } catch (error) {
    console.error(
      "[SHUTDOWN ERROR]",
      error.message
    );

    process.exit(1);
  }
};

// ==========================================
// PROCESS SIGNAL HANDLING
// ==========================================

process.on("SIGINT", () => {
  shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  shutdown("SIGTERM");
});

// ==========================================
// START APPLICATION
// ==========================================

startServer();
