// routes/notificationRoutes.js
const express = require("express");
const router = express.Router();

const {
  getMyNotifications,
  markRead,
  markAllRead,
  deleteNotification,
  getNotifications,
} = require("../controllers/notificationController");


router.get("/:email", getMyNotifications);
router.get ("/", getNotifications);
router.put("/read-all", markAllRead);
router.put("/:id/read", markRead);
router.delete("/:id", deleteNotification);

module.exports = router;