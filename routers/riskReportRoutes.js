// // routes/riskReportRoutes.js
// const express = require("express");
// const router = express.Router();

// const {
//   createReport,
//   getAllReports,
//   getMyReports,
//   getReportById,
//   updateReport,
//   deleteReport,
// } = require("../controllers/riskReportController");

// router.post("/", createReport);
// router.get("/", getAllReports);
// router.get("/mine", getMyReports); // ⚠️ must come BEFORE /:id
// router.get("/:id", getReportById);
// router.put("/:id", updateReport);
// router.delete("/:id", deleteReport);

// module.exports = router;

// const express = require("express");
// const router = express.Router();

// const {
//   createReport,
//   getAllReports,
//   getMyReports,
//   getReportById,
//   updateReport,
//   deleteReport,
//   addReply,
//   getReportReplies,
// } = require("../controllers/riskReportController");

// // CREATE
// router.post("/", createReport);

// // LIST
// router.get("/:email",getMyReports);
// router.get("/", getAllReports);

// // REPLIES
// router.post("/:id/replies", addReply);
// router.get("/:id/replies", getReportReplies);

// // SINGLE REPORT
// router.get("/:id", getReportById);

// // UPDATE
// router.put("/:id", updateReport);

// // DELETE
// router.delete("/:id", deleteReport);

// module.exports = router;









const express = require("express");
const router = express.Router();

const {
  createReport,
  getAllReports,
  getMyReports,
  getReportById,
  updateReport,
  deleteReport,
  addReply,
  getReportReplies,
} = require("../controllers/riskReportController");

const { protect } = require("../middleware/authMiddleware");

// CREATE
router.post("/", protect, createReport);

// LIST
router.get("/:email", getMyReports);
router.get("/",  getAllReports);

// REPLIES
router.post("/:id/replies",  addReply);
router.get("/:id/replies", getReportReplies);

// SINGLE REPORT
router.get("/:id", getReportById);

// UPDATE
router.put("/:id", protect, updateReport);

// DELETE
router.delete("/:id", protect, deleteReport);

module.exports = router;
