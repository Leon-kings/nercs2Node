// controllers/notificationController.js
const Notification = require("../models/Notification");

const safe = (n) => ({
  _id: n._id,
  toEmail: n.toEmail,
  type: n.type,
  title: n.title,
  message: n.message,
  relatedReportId: n.relatedReportId,
  relatedReportReference: n.relatedReportReference,
  isRead: n.isRead,
  createdAt: n.createdAt,
  updatedAt: n.updatedAt,
});

/* GET MINE — GET /api/notifications/me */
exports.getMyNotifications = async (req, res) => {
  try {
    const email = req.params.email.toLowerCase();
    const { unreadOnly } = req.query;

    const filter = { toEmail: email };

    if (unreadOnly === "true") {
      filter.isRead = false;
    }

    const items = await Notification.find(filter)
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: items.length,
      unread: items.filter((n) => !n.isRead).length,
      data: items.map(safe),
    });

  } catch (err) {
    console.error("getMyNotifications error:", err);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch notifications",
    });
  }
};

exports.getNotifications = async (req, res) => {
  try {
    const items = await Notification.find({})
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: items.length,
      unread: items.filter((n) => !n.isRead).length,
      data: items.map(safe),
    });

  } catch (err) {
    console.error("getMyNotifications error:", err);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch notifications",
    });
  }
};

/* MARK ONE READ — PUT /api/notifications/:id/read */
exports.markRead = async (req, res) => {
  try {
    const email = req.user.email.toLowerCase();
    const notif = await Notification.findById(req.params.id);
    if (!notif)
      return res
        .status(404)
        .json({ success: false, message: "Notification not found" });
    if (notif.toEmail !== email)
      return res
        .status(403)
        .json({ success: false, message: "Not your notification" });

    notif.isRead = true;
    await notif.save();
    return res.status(200).json({ success: true, data: safe(notif) });
  } catch {
    return res
      .status(400)
      .json({ success: false, message: "Failed to mark as read" });
  }
};

/* MARK ALL READ — PUT /api/notifications/read-all */
exports.markAllRead = async (req, res) => {
  try {
    const email = req.user.email.toLowerCase();
    const result = await Notification.updateMany(
      { toEmail: email, isRead: false },
      { $set: { isRead: true } },
    );
    return res.status(200).json({
      success: true,
      message: "All marked as read",
      modified: result.modifiedCount,
    });
  } catch {
    return res
      .status(500)
      .json({ success: false, message: "Failed to mark all as read" });
  }
};

/* DELETE — DELETE /api/notifications/:id */
exports.deleteNotification = async (req, res) => {
  try {
    const email = req.user.email.toLowerCase();
    const notif = await Notification.findById(req.params.id);
    if (!notif)
      return res
        .status(404)
        .json({ success: false, message: "Notification not found" });
    if (notif.toEmail !== email)
      return res
        .status(403)
        .json({ success: false, message: "Not your notification" });

    await notif.deleteOne();
    return res
      .status(200)
      .json({ success: true, message: "Notification deleted" });
  } catch {
    return res
      .status(400)
      .json({ success: false, message: "Failed to delete notification" });
  }
};