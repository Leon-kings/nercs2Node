// routes/riskReportRoutes.js
const express = require("express");
const router = express.Router();

const {
  createReport,
  getAllReports,
  getMyReports,
  getReportById,
  updateReport,
  deleteReport,
} = require("../controllers/riskReportController");

router.post("/", createReport);
router.get("/", getAllReports);
router.get("/mine", getMyReports); // ⚠️ must come BEFORE /:id
router.get("/:id", getReportById);
router.put("/:id", updateReport);
router.delete("/:id", deleteReport);

module.exports = router;