// models/Notification.js
const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    toEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    type: {
      type: String,
      required: true,
      enum: [
        "report_created",
        "report_status_changed",
        "report_assigned",
        "report_resolved",
        "system",
      ],
      default: "system",
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    relatedReportId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RiskReport",
      default: null,
    },
    relatedReportReference: { type: String, default: null },
    isRead: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

notificationSchema.index({ toEmail: 1, createdAt: -1 });
notificationSchema.index({ toEmail: 1, isRead: 1 });

module.exports = mongoose.model("Notification", notificationSchema);