
// const mongoose = require("mongoose");

// /* ============================================================
//    REPLY SCHEMA
// ============================================================ */

// const replySchema = new mongoose.Schema(
//   {
//     sender: {
//       type: String,
//       required: true,
//       enum: ["user", "admin"],
//     },
//     senderName: {
//       type: String,
//       required: true,
//       trim: true,
//     },
//     senderEmail: {
//       type: String,
//       required: true,
//       trim: true,
//       lowercase: true,
//     },
//     message: {
//       type: String,
//       required: [true, "Reply message is required"],
//       trim: true,
//       minlength: [1, "Reply cannot be empty"],
//       maxlength: [2000, "Reply must be under 2000 characters"],
//     },
//     createdAt: {
//       type: Date,
//       default: Date.now,
//     },
//   },
//   { _id: true }
// );

// /* ============================================================
//    RISK REPORT SCHEMA
// ============================================================ */

// const riskReportSchema = new mongoose.Schema(
//   {
//     reference: { type: String, required: true, unique: true, trim: true },
//     title: {
//       type: String,
//       required: [true, "Title is required"],
//       trim: true,
//       minlength: [4, "Title must be at least 4 characters"],
//       maxlength: [150, "Title must be under 150 characters"],
//     },
//     category: {
//       type: String,
//       required: true,
//       enum: [
//         "Road Accident",
//         "Flooding",
//         "Fire",
//         "Security",
//         "Infrastructure",
//         "Hazard",
//         "Medical",
//         "Other",
//       ],
//     },
//     priority: {
//       type: String,
//       required: true,
//       enum: ["Critical", "High", "Medium", "Low"],
//       default: "Medium",
//     },
//     status: {
//       type: String,
//       required: true,
//       enum: [
//         "Submitted",
//         "Under Review",
//         "Verified",
//         "Assigned",
//         "In Progress",
//         "Resolved",
//         "Closed",
//       ],
//       default: "Submitted",
//     },
//     description: {
//       type: String,
//       required: [true, "Description is required"],
//       trim: true,
//       minlength: [10, "Description must be at least 10 characters"],
//       maxlength: [2000, "Description must be under 2000 characters"],
//     },
//     location: { type: String, required: true, trim: true },
//     latitude: {
//       type: Number,
//       required: true,
//       min: [-90, "Latitude must be between -90 and 90"],
//       max: [90, "Latitude must be between -90 and 90"],
//     },
//     longitude: {
//       type: Number,
//       required: true,
//       min: [-180, "Longitude must be between -180 and 180"],
//       max: [180, "Longitude must be between -180 and 180"],
//     },
//     reporter: { type: String, required: true, trim: true },
//     reporterPhone: {
//       type: String,
//       required: true,
//       trim: true,
//       validate: {
//         validator: (v) =>
//           /^(\+250|0)[7][2-9]\d{7}$/.test(v.replace(/\s/g, "")),
//         message: "Enter a valid Rwanda phone number",
//       },
//     },
//     reporterEmail: {
//       type: String,
//       required: true,
//       trim: true,
//       lowercase: true,
//       index: true,
//     },
//     responder: { type: String, trim: true, default: null },
//     responderPhone: { type: String, trim: true, default: null },

//     /* ========================================================
//        TWO-WAY MESSAGING
//     ======================================================== */

//     replies: {
//       type: [replySchema],
//       default: [],
//     },
//   },
//   { timestamps: true },
// );

// /* ============================================================
//    INDEXES
// ============================================================ */

// riskReportSchema.index({ createdAt: -1 });
// riskReportSchema.index({ reporterEmail: 1, createdAt: -1 });
// riskReportSchema.index({ status: 1, priority: 1 });

// module.exports = mongoose.model("RiskReport", riskReportSchema);










const mongoose = require("mongoose");

/* ============================================================
   REPLY SUB-SCHEMA (embedded in a risk report)
   ============================================================ */
const replySchema = new mongoose.Schema(
  {
    sender: {
      type: String,
      required: true,
      enum: ["user", "admin"], // who wrote the reply
    },
    senderName: {
      type: String,
      required: true,
      trim: true,
    },
    senderEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    message: {
      type: String,
      required: [true, "Reply message is required"],
      trim: true,
      minlength: [1, "Reply cannot be empty"],
      maxlength: [2000, "Reply must be under 2000 characters"],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

/* ============================================================
   RISK REPORT SCHEMA
   ============================================================ */
const riskReportSchema = new mongoose.Schema(
  {
    // ---- Identity ----
    reference: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    // ---- Incident details ----
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [4, "Title must be at least 4 characters"],
      maxlength: [150, "Title must be under 150 characters"],
    },
    category: {
      type: String,
      required: true,
      enum: [
        "Road Accident",
        "Flooding",
        "Fire",
        "Security",
        "Infrastructure",
        "Hazard",
        "Medical",
        "Other",
      ],
    },
    priority: {
      type: String,
      required: true,
      enum: ["Critical", "High", "Medium", "Low"],
      default: "Medium",
    },
    status: {
      type: String,
      required: true,
      enum: [
        "Submitted",
        "Under Review",
        "Verified",
        "Assigned",
        "In Progress",
        "Resolved",
        "Closed",
      ],
      default: "Submitted",
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: [10, "Description must be at least 10 characters"],
      maxlength: [2000, "Description must be under 2000 characters"],
    },

    // ---- Location ----
    location: {
      type: String,
      required: true,
      trim: true,
    },
    latitude: {
      type: Number,
      required: true,
      min: [-90, "Latitude must be between -90 and 90"],
      max: [90, "Latitude must be between -90 and 90"],
    },
    longitude: {
      type: Number,
      required: true,
      min: [-180, "Longitude must be between -180 and 180"],
      max: [180, "Longitude must be between -180 and 180"],
    },

    // ---- Reporter ----
    reporter: {
      type: String,
      required: true,
      trim: true,
    },
    reporterPhone: {
      type: String,
      required: true,
      trim: true,
      validate: {
        validator: (v) =>
          /^(\+250|0)[7][2-9]\d{7}$/.test(v.replace(/\s/g, "")),
        message: "Enter a valid Rwanda phone number",
      },
    },
    reporterEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },

    // ---- Assigned responder team (set when an admin dispatches) ----
    responder: {
      type: String,
      trim: true,
      default: null,
    },
    responderPhone: {
      type: String,
      trim: true,
      default: null,
    },

    // ---- Two-way messaging ----
    replies: {
      type: [replySchema],
      default: [],
    },
  },
  { timestamps: true }
);

/* ============================================================
   INDEXES
   ============================================================ */
riskReportSchema.index({ createdAt: -1 });
riskReportSchema.index({ reporterEmail: 1, createdAt: -1 });
riskReportSchema.index({ status: 1, priority: 1 });

module.exports = mongoose.model("RiskReport", riskReportSchema);