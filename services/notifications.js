// services/notifications.js
const Notification = require("../models/Notification");

async function notify({
  toEmail,
  type,
  title,
  message,
  relatedReportId = null,
  relatedReportReference = null,
}) {
  const normalizedEmail = String(toEmail).trim().toLowerCase();

  return Notification.create({
    toEmail: normalizedEmail,
    type,
    title,
    message,
    relatedReportId,
    relatedReportReference,
  });
}

module.exports = { notify };