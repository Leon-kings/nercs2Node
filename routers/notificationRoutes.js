// routes/notificationRoutes.js
const express = require("express");
const router = express.Router();

const {
  getMyNotifications,
  markRead,
  markAllRead,
  deleteNotification,
} = require("../controllers/notificationController");


router.get("/me", getMyNotifications);
router.put("/read-all", markAllRead);
router.put("/:id/read", markRead);
router.delete("/:id", deleteNotification);

module.exports = router;