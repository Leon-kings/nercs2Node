// // controllers/riskReportController.js
// const RiskReport = require("../models/RiskReport");
// const { notify } = require("../services/notifications");

// const safe = (r) => ({
//   _id: r._id,
//   id: r._id,
//   reference: r.reference,
//   title: r.title,
//   category: r.category,
//   priority: r.priority,
//   status: r.status,
//   description: r.description,
//   location: r.location,
//   latitude: r.latitude,
//   longitude: r.longitude,
//   reporter: r.reporter,
//   reporterPhone: r.reporterPhone,
//   reporterEmail: r.reporterEmail,
//   responder: r.responder,
//   responderPhone: r.responderPhone,
//   submittedAt: r.createdAt,
//   updatedAt: r.updatedAt,
// });

// function genReference() {
//   const year = new Date().getFullYear();
//   const rand = Math.floor(1000 + Math.random() * 9000);
//   return `NER-${year}-${rand}`;
// }

// /* CREATE — POST /api/risk-reports */
// exports.createReport = async (req, res) => {
//   try {
//     const {
//       title,
//       category,
//       priority,
//       status,
//       description,
//       location,
//       latitude,
//       longitude,
//       reporter,
//       reporterPhone,
//     } = req.body;

//     if (
//       !title ||
//       !category ||
//       !description ||
//       !location ||
//       latitude === undefined ||
//       longitude === undefined ||
//       !reporter ||
//       !reporterPhone
//     ) {
//       return res
//         .status(400)
//         .json({ success: false, message: "All required fields must be provided" });
//     }

//     const reporterEmail = req.user.email.toLowerCase();

//     const report = await RiskReport.create({
//       reference: genReference(),
//       title: title.trim(),
//       category,
//       priority: priority || "Medium",
//       status: status || "Submitted",
//       description: description.trim(),
//       location: location.trim(),
//       latitude: Number(latitude),
//       longitude: Number(longitude),
//       reporter: reporter.trim(),
//       reporterPhone: reporterPhone.trim(),
//       reporterEmail,
//     });

//     // 🔔 In-app notification only
//     try {
//       await notify({
//         toEmail: reporterEmail,
//         type: "report_created",
//         title: `Report received: ${report.reference}`,
//         message: `Hi ${report.reporter}, we've received your report "${report.title}" (${report.reference}).\nStatus: ${report.status} · Priority: ${report.priority} · Location: ${report.location}. We'll notify you as things progress.`,
//         relatedReportId: report._id,
//         relatedReportReference: report.reference,
//       });
//     } catch (e) {
//       console.error("notify(created) failed:", e.message);
//     }

//     return res.status(201).json({
//       success: true,
//       message: "Report submitted",
//       data: safe(report),
//     });
//   } catch (error) {
//     if (error.name === "ValidationError") {
//       const first = Object.values(error.errors)[0];
//       return res
//         .status(400)
//         .json({ success: false, message: first?.message || "Validation failed" });
//     }
//     console.error("createReport error:", error);
//     return res
//       .status(500)
//       .json({ success: false, message: "Failed to create report" });
//   }
// };

// /* LIST ALL — GET /api/risk-reports (admin) */
// exports.getAllReports = async (req, res) => {
//   try {
//     const { q, priority, status, page = 1, limit = 50 } = req.query;
//     const filter = {};
//     if (priority && priority !== "all") filter.priority = priority;
//     if (status && status !== "all") filter.status = status;
//     if (q) {
//       filter.$or = [
//         { title: { $regex: q, $options: "i" } },
//         { reference: { $regex: q, $options: "i" } },
//         { location: { $regex: q, $options: "i" } },
//         { reporterEmail: { $regex: q, $options: "i" } },
//       ];
//     }
//     const pageN = Math.max(parseInt(page, 10) || 1, 1);
//     const limitN = Math.min(Math.max(parseInt(limit, 10) || 50, 1), 200);

//     const [items, total] = await Promise.all([
//       RiskReport.find(filter)
//         .sort({ createdAt: -1 })
//         .skip((pageN - 1) * limitN)
//         .limit(limitN),
//       RiskReport.countDocuments(filter),
//     ]);

//     return res.status(200).json({
//       success: true,
//       total,
//       page: pageN,
//       limit: limitN,
//       pages: Math.ceil(total / limitN),
//       data: items.map(safe),
//     });
//   } catch (err) {
//     console.error("getAllReports error:", err);
//     return res
//       .status(500)
//       .json({ success: false, message: "Failed to fetch reports" });
//   }
// };

// /* LIST MINE — GET /api/risk-reports/mine */
// exports.getMyReports = async (req, res) => {
//   try {
//     const items = await RiskReport.find({
//       reporterEmail: req.user.email.toLowerCase(),
//     }).sort({ createdAt: -1 });

//     return res.status(200).json({
//       success: true,
//       total: items.length,
//       data: items.map(safe),
//     });
//   } catch (err) {
//     return res
//       .status(500)
//       .json({ success: false, message: "Failed to fetch your reports" });
//   }
// };

// /* GET ONE — GET /api/risk-reports/:id */
// exports.getReportById = async (req, res) => {
//   try {
//     const report = await RiskReport.findById(req.params.id);
//     if (!report)
//       return res
//         .status(404)
//         .json({ success: false, message: "Report not found" });

//     const isOwner = report.reporterEmail === req.user.email.toLowerCase();
//     const isAdmin = req.user.role === "Admin";
//     if (!isOwner && !isAdmin)
//       return res
//         .status(403)
//         .json({ success: false, message: "Not allowed to view this report" });

//     return res.status(200).json({ success: true, data: safe(report) });
//   } catch {
//     return res
//       .status(400)
//       .json({ success: false, message: "Invalid report ID" });
//   }
// };

// /* UPDATE — PUT /api/risk-reports/:id */
// exports.updateReport = async (req, res) => {
//   try {
//     const report = await RiskReport.findById(req.params.id);
//     if (!report)
//       return res
//         .status(404)
//         .json({ success: false, message: "Report not found" });

//     const isOwner = report.reporterEmail === req.user.email.toLowerCase();
//     const isAdmin = req.user.role === "Admin";
//     if (!isOwner && !isAdmin)
//       return res
//         .status(403)
//         .json({ success: false, message: "Not allowed to edit this report" });

//     if (isOwner && !isAdmin) {
//       if (!["Submitted", "Under Review"].includes(report.status)) {
//         return res.status(403).json({
//           success: false,
//           message: "You can no longer edit this report; it's in progress",
//         });
//       }
//     }

//     const previousStatus = report.status;
//     const {
//       title,
//       category,
//       priority,
//       status,
//       description,
//       location,
//       latitude,
//       longitude,
//       reporter,
//       reporterPhone,
//       responder,
//       responderPhone,
//     } = req.body;

//     if (title !== undefined) report.title = title.trim();
//     if (category !== undefined) report.category = category;
//     if (priority !== undefined) report.priority = priority;
//     if (description !== undefined) report.description = description.trim();
//     if (location !== undefined) report.location = location.trim();
//     if (latitude !== undefined) report.latitude = Number(latitude);
//     if (longitude !== undefined) report.longitude = Number(longitude);
//     if (reporter !== undefined) report.reporter = reporter.trim();
//     if (reporterPhone !== undefined) report.reporterPhone = reporterPhone.trim();

//     if (isAdmin) {
//       if (status !== undefined) report.status = status;
//       if (responder !== undefined) report.responder = responder;
//       if (responderPhone !== undefined)
//         report.responderPhone = responderPhone;
//     }

//     await report.save();

//     if (previousStatus !== report.status) {
//       try {
//         await notify({
//           toEmail: report.reporterEmail,
//           type:
//             report.status === "Resolved"
//               ? "report_resolved"
//               : report.status === "Assigned"
//                 ? "report_assigned"
//                 : "report_status_changed",
//           title: `Status updated: ${report.reference} → ${report.status}`,
//           message: `Hi ${report.reporter}, your report "${report.title}" (${report.reference}) is now: ${report.status}. Location: ${report.location} · Priority: ${report.priority}.`,
//           relatedReportId: report._id,
//           relatedReportReference: report.reference,
//         });
//       } catch (e) {
//         console.error("notify(status) failed:", e.message);
//       }
//     }

//     return res.status(200).json({
//       success: true,
//       message: "Report updated",
//       data: safe(report),
//     });
//   } catch (error) {
//     if (error.name === "ValidationError") {
//       const first = Object.values(error.errors)[0];
//       return res
//         .status(400)
//         .json({ success: false, message: first?.message || "Validation failed" });
//     }
//     return res
//       .status(400)
//       .json({ success: false, message: "Failed to update report" });
//   }
// };

// /* DELETE — DELETE /api/risk-reports/:id */
// exports.deleteReport = async (req, res) => {
//   try {
//     const report = await RiskReport.findById(req.params.id);
//     if (!report)
//       return res
//         .status(404)
//         .json({ success: false, message: "Report not found" });

//     const isOwner = report.reporterEmail === req.user.email.toLowerCase();
//     const isAdmin = req.user.role === "Admin";
//     if (!isOwner && !isAdmin)
//       return res
//         .status(403)
//         .json({ success: false, message: "Not allowed to delete this report" });

//     await report.deleteOne();
//     return res.status(200).json({ success: true, message: "Report deleted" });
//   } catch {
//     return res
//       .status(400)
//       .json({ success: false, message: "Failed to delete report" });
//   }
// };















const RiskReport = require("../models/RiskReport");
const { notify } = require("../services/notifications");

/* ============================================================
   SAFE RESPONSE
============================================================ */

const safe = (r) => ({
  _id: r._id,
  id: r._id,
  reference: r.reference,
  title: r.title,
  category: r.category,
  priority: r.priority,
  status: r.status,
  description: r.description,
  location: r.location,
  latitude: r.latitude,
  longitude: r.longitude,
  reporter: r.reporter,
  reporterPhone: r.reporterPhone,
  reporterEmail: r.reporterEmail,
  responder: r.responder,
  responderPhone: r.responderPhone,

  replies: (r.replies || []).map((reply) => ({
    _id: reply._id,
    sender: reply.sender,
    senderName: reply.senderName,
    senderEmail: reply.senderEmail,
    message: reply.message,
    createdAt: reply.createdAt,
  })),

  submittedAt: r.createdAt,
  updatedAt: r.updatedAt,
});

/* ============================================================
   GENERATE REFERENCE
============================================================ */

function genReference() {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);

  return `NER-${year}-${rand}`;
}

/* ============================================================
   CREATE REPORT
   POST /api/risk-reports
============================================================ */

// exports.createReport = async (req, res) => {
//   try {
//     const {
//       title,
//       category,
//       priority,
//       status,
//       description,
//       location,
//       latitude,
//       longitude,
//       reporter,
//       reporterPhone,
//     } = req.body;

//     if (
//       !title ||
//       !category ||
//       !description ||
//       !location ||
//       latitude === undefined ||
//       longitude === undefined ||
//       !reporter ||
//       !reporterPhone
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "All required fields must be provided",
//       });
//     }

//     const reporterEmail = req.user.email.toLowerCase();

//     const report = await RiskReport.create({
//       reference: genReference(),
//       title: title.trim(),
//       category,
//       priority: priority || "Medium",
//       status: status || "Submitted",
//       description: description.trim(),
//       location: location.trim(),
//       latitude: Number(latitude),
//       longitude: Number(longitude),
//       reporter: reporter.trim(),
//       reporterPhone: reporterPhone.trim(),
//       reporterEmail,
//     });

//     // IN-APP NOTIFICATION

//     try {
//       await notify({
//         toEmail: reporterEmail,
//         type: "report_created",
//         title: `Report received: ${report.reference}`,
//         message: `Hi ${report.reporter}, we've received your report "${report.title}" (${report.reference}). Status: ${report.status} · Priority: ${report.priority} · Location: ${report.location}. We'll notify you as things progress.`,
//         relatedReportId: report._id,
//         relatedReportReference: report.reference,
//       });
//     } catch (e) {
//       console.error("notify(created) failed:", e.message);
//     }

//     return res.status(201).json({
//       success: true,
//       message: "Report submitted",
//       data: safe(report),
//     });

//   } catch (error) {
//     if (error.name === "ValidationError") {
//       const first = Object.values(error.errors)[0];

//       return res.status(400).json({
//         success: false,
//         message: first?.message || "Validation failed",
//       });
//     }

//     console.error("createReport error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to create report",
//     });
//   }
// };


exports.createReport = async (req, res) => {
  try {
    const {
      title,
      category,
      priority,
      status,
      description,
      location,
      latitude,
      longitude,
      reporter,
      reporterPhone,
    } = req.body;

    // CHECK REQUIRED FIELDS
    if (
      !title ||
      !category ||
      !description ||
      !location ||
      latitude === undefined ||
      longitude === undefined ||
      !reporter ||
      !reporterPhone
    ) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be provided",
      });
    }

    // CHECK STRING FIELDS
    const stringFields = {
      title,
      description,
      location,
      reporter,
      reporterPhone,
    };

    for (const [field, value] of Object.entries(stringFields)) {
      if (typeof value !== "string" || !value.trim()) {
        return res.status(400).json({
          success: false,
          message: `${field} must be a valid non-empty string`,
        });
      }
    }

    // CHECK AUTHENTICATED USER
const reporterEmail = req.user?.email?.trim().toLowerCase();

if (!req.user) {
  return res.status(401).json({
    success: false,
    message: "User authentication data is missing",
  });
}

if (!reporterEmail) {
  return res.status(400).json({
    success: false,
    message: "Authenticated user email is missing",
  });
}

    // CHECK COORDINATES
    const parsedLatitude = Number(latitude);
    const parsedLongitude = Number(longitude);

    if (
      !Number.isFinite(parsedLatitude) ||
      !Number.isFinite(parsedLongitude)
    ) {
      return res.status(400).json({
        success: false,
        message: "Latitude and longitude must be valid numbers",
      });
    }

    // CREATE REPORT
    const report = await RiskReport.create({
      reference: genReference(),
      title: title.trim(),
      category,
      priority: priority || "Medium",
      status: status || "Submitted",
      description: description.trim(),
      location: location.trim(),
      latitude: parsedLatitude,
      longitude: parsedLongitude,
      reporter: reporter.trim(),
      reporterPhone: reporterPhone.trim(),
      reporterEmail,
    });

    // IN-APP NOTIFICATION
    try {
      await notify({
        toEmail: reporterEmail,
        type: "report_created",
        title: `Report received: ${report.reference}`,
        message: `Hi ${report.reporter}, we've received your report "${report.title}" (${report.reference}). Status: ${report.status} · Priority: ${report.priority} · Location: ${report.location}. We'll notify you as things progress.`,
        relatedReportId: report._id,
        relatedReportReference: report.reference,
      });
    } catch (e) {
      console.error("notify(created) failed:", e);
    }

    return res.status(201).json({
      success: true,
      message: "Report submitted",
      data: safe(report),
    });

  } catch (error) {
    console.error("=================================");
    console.error("CREATE REPORT ERROR");
    console.error("Name:", error.name);
    console.error("Message:", error.message);
    console.error("Code:", error.code);
    console.error("Errors:", error.errors);
    console.error("=================================");

    if (error.name === "ValidationError") {
      const first = Object.values(error.errors)[0];

      return res.status(400).json({
        success: false,
        message: first?.message || "Validation failed",
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A report with this reference already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create report",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : undefined,
    });
  }
};

/* ============================================================
   GET ALL REPORTS
   GET /api/risk-reports (ADMIN)
============================================================ */

exports.getAllReports = async (req, res) => {
  try {
    const {
      q,
      priority,
      status,
      page = 1,
      limit = 50,
    } = req.query;

    const filter = {};

    if (priority && priority !== "all") {
      filter.priority = priority;
    }

    if (status && status !== "all") {
      filter.status = status;
    }

    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { reference: { $regex: q, $options: "i" } },
        { location: { $regex: q, $options: "i" } },
        { reporterEmail: { $regex: q, $options: "i" } },
      ];
    }

    const pageN = Math.max(parseInt(page, 10) || 1, 1);

    const limitN = Math.min(
      Math.max(parseInt(limit, 10) || 50, 1),
      200
    );

    const [items, total] = await Promise.all([
      RiskReport.find(filter)
        .sort({ createdAt: -1 })
        .skip((pageN - 1) * limitN)
        .limit(limitN),

      RiskReport.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page: pageN,
      limit: limitN,
      pages: Math.ceil(total / limitN),
      data: items.map(safe),
    });

  } catch (err) {
    console.error("getAllReports error:", err);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch reports",
    });
  }
};

/* ============================================================
   GET MY REPORTS
   GET /api/risk-reports/mine
============================================================ */

// GET REPORTS BY USER EMAIL
exports.getMyReports = async (req, res) => {
  try {
    const email = req.params.email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const reports = await RiskReport.find({
      reporterEmail: email,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: reports.length,
      data: reports.map(safe),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch user reports",
      error: error.message,
    });
  }
};

/* ============================================================
   GET SINGLE REPORT
   GET /api/risk-reports/:id
============================================================ */

exports.getReportById = async (req, res) => {
  try {
    const report = await RiskReport.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }

    const isOwner =
      report.reporterEmail === req.user.email.toLowerCase();

    const isAdmin = req.user.role === "Admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Not allowed to view this report",
      });
    }

    return res.status(200).json({
      success: true,
      data: safe(report),
    });

  } catch {
    return res.status(400).json({
      success: false,
      message: "Invalid report ID",
    });
  }
};

/* ============================================================
   UPDATE REPORT
   PUT /api/risk-reports/:id
============================================================ */

// exports.updateReport = async (req, res) => {
//   try {
//     const report = await RiskReport.findById(req.params.id);

//     if (!report) {
//       return res.status(404).json({
//         success: false,
//         message: "Report not found",
//       });
//     }

//     const isOwner =
//       report.reporterEmail === req.user.email.toLowerCase();

//     const isAdmin = req.user.role === "Admin";

//     if (!isOwner && !isAdmin) {
//       return res.status(403).json({
//         success: false,
//         message: "Not allowed to edit this report",
//       });
//     }

//     if (isOwner && !isAdmin) {
//       if (!["Submitted", "Under Review"].includes(report.status)) {
//         return res.status(403).json({
//           success: false,
//           message: "You can no longer edit this report; it's in progress",
//         });
//       }
//     }

//     const previousStatus = report.status;

//     const {
//       title,
//       category,
//       priority,
//       status,
//       description,
//       location,
//       latitude,
//       longitude,
//       reporter,
//       reporterPhone,
//       responder,
//       responderPhone,
//     } = req.body;

//     if (title !== undefined) report.title = title.trim();

//     if (category !== undefined) report.category = category;

//     if (priority !== undefined) report.priority = priority;

//     if (description !== undefined) {
//       report.description = description.trim();
//     }

//     if (location !== undefined) {
//       report.location = location.trim();
//     }

//     if (latitude !== undefined) {
//       report.latitude = Number(latitude);
//     }

//     if (longitude !== undefined) {
//       report.longitude = Number(longitude);
//     }

//     if (reporter !== undefined) {
//       report.reporter = reporter.trim();
//     }

//     if (reporterPhone !== undefined) {
//       report.reporterPhone = reporterPhone.trim();
//     }

//     if (isAdmin) {
//       if (status !== undefined) report.status = status;

//       if (responder !== undefined) {
//         report.responder = responder;
//       }

//       if (responderPhone !== undefined) {
//         report.responderPhone = responderPhone;
//       }
//     }

//     await report.save();

//     // NOTIFY RESIDENT WHEN STATUS CHANGES

//     if (previousStatus !== report.status) {
//       try {
//         await notify({
//           toEmail: report.reporterEmail,
//           type:
//             report.status === "Resolved"
//               ? "report_resolved"
//               : report.status === "Assigned"
//                 ? "report_assigned"
//                 : "report_status_changed",

//           title: `Status updated: ${report.reference} → ${report.status}`,

//           message: `Hi ${report.reporter}, your report "${report.title}" (${report.reference}) is now: ${report.status}. Location: ${report.location} · Priority: ${report.priority}.`,

//           relatedReportId: report._id,
//           relatedReportReference: report.reference,
//         });

//       } catch (e) {
//         console.error("notify(status) failed:", e.message);
//       }
//     }

//     return res.status(200).json({
//       success: true,
//       message: "Report updated",
//       data: safe(report),
//     });

//   } catch (error) {
//     if (error.name === "ValidationError") {
//       const first = Object.values(error.errors)[0];

//       return res.status(400).json({
//         success: false,
//         message: first?.message || "Validation failed",
//       });
//     }

//     console.error("updateReport error:", error);

//     return res.status(400).json({
//       success: false,
//       message: "Failed to update report",
//     });
//   }
// };

exports.updateReport = async (req, res) => {
  try {
    const report = await RiskReport.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }

    const previousStatus = report.status;

    const {
      title,
      category,
      priority,
      status,
      description,
      location,
      latitude,
      longitude,
      reporter,
      reporterPhone,
      responder,
      responderPhone,
      adminNotes,
    } = req.body || {};

    if (title !== undefined) report.title = String(title).trim();
    if (category !== undefined) report.category = category;
    if (priority !== undefined) report.priority = priority;
    if (description !== undefined)
      report.description = String(description).trim();
    if (location !== undefined) report.location = String(location).trim();
    if (latitude !== undefined) report.latitude = Number(latitude);
    if (longitude !== undefined) report.longitude = Number(longitude);
    if (reporter !== undefined) report.reporter = String(reporter).trim();
    if (reporterPhone !== undefined)
      report.reporterPhone = String(reporterPhone).trim();
    if (status !== undefined) report.status = status;
    if (responder !== undefined) report.responder = responder;
    if (responderPhone !== undefined)
      report.responderPhone = responderPhone;
    if (adminNotes !== undefined) report.adminNotes = adminNotes;

    await report.save();

    if (previousStatus !== report.status) {
      try {
        const type =
          report.status === "Resolved"
            ? "report_resolved"
            : report.status === "Assigned"
              ? "report_assigned"
              : "report_status_changed";

        await notify({
          toEmail: report.reporterEmail,
          type,
          title: `Status updated: ${report.reference} → ${report.status}`,
          message: `Hi ${report.reporter}, your report "${report.title}" (${report.reference}) is now: ${report.status}. Location: ${report.location} · Priority: ${report.priority}.`,
          relatedReportId: report._id,
          relatedReportReference: report.reference,
        });
      } catch (e) {
        console.error("notify(status) failed:", e.message);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Report updated",
      data: typeof safe === "function"
        ? safe(report)
        : (() => {
            const o = report.toObject ? report.toObject() : report;
            delete o.__v;
            return o;
          })(),
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const first = Object.values(error.errors)[0];
      return res.status(400).json({
        success: false,
        message: first?.message || "Validation failed",
      });
    }

    console.error("updateReport error:", error);
    return res.status(400).json({
      success: false,
      message: "Failed to update report",
    });
  }
};

/* ============================================================
   DELETE REPORT
   DELETE /api/risk-reports/:id
============================================================ */

exports.deleteReport = async (req, res) => {
  try {
    const report = await RiskReport.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }

    const isOwner =
      report.reporterEmail === req.user.email.toLowerCase();

    const isAdmin = req.user.role === "Admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Not allowed to delete this report",
      });
    }

    await report.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Report deleted",
    });

  } catch {
    return res.status(400).json({
      success: false,
      message: "Failed to delete report",
    });
  }
};

/* ============================================================
   ADD REPLY
   POST /api/risk-reports/:id/replies

   RESIDENT: Can reply to own report.
   ADMIN: Can reply to any report.
============================================================ */

exports.addReply = async (req, res) => {
  try {
    const { message } = req.body;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Reply message is required",
      });
    }

    if (message.trim().length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Reply must be under 2000 characters",
      });
    }

    const report = await RiskReport.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }

    const userEmail = req.user.email.toLowerCase();

    const isAdmin = req.user.role === "Admin";

    const isOwner =
      report.reporterEmail.toLowerCase() === userEmail;

    // CHECK PERMISSIONS

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to reply to this report",
      });
    }

    // CREATE REPLY

    const reply = {
      sender: isAdmin ? "admin" : "user",

      senderName:
        req.user.name ||
        req.user.fullName ||
        req.user.email,

      senderEmail: userEmail,

      message: message.trim(),

      createdAt: new Date(),
    };

    report.replies.push(reply);

    await report.save();

    const savedReply =
      report.replies[report.replies.length - 1];

    // SEND NOTIFICATION TO THE OTHER PARTY

    try {
      let notificationEmail;

      if (isAdmin) {
        notificationEmail = report.reporterEmail;
      } else {
        notificationEmail =
          process.env.ADMIN_EMAIL?.trim().toLowerCase();
      }

      if (
        notificationEmail &&
        notificationEmail !== userEmail
      ) {
        await notify({
          toEmail: notificationEmail,
          type: "report_reply",

          title: `New reply: ${report.reference}`,

          message: `${savedReply.senderName} replied to your report conversation "${report.title}": ${savedReply.message}`,

          relatedReportId: report._id,
          relatedReportReference: report.reference,
        });
      }

    } catch (error) {
      console.error("notify(reply) failed:", error.message);
    }

    return res.status(201).json({
      success: true,
      message: "Reply sent successfully",

      data: {
        reportId: report._id,
        reference: report.reference,
        reply: savedReply,
      },
    });

  } catch (error) {
    if (error.name === "ValidationError") {
      const first = Object.values(error.errors)[0];

      return res.status(400).json({
        success: false,
        message: first?.message || "Validation failed",
      });
    }

    console.error("addReply error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to send reply",
    });
  }
};

/* ============================================================
   GET REPORT REPLIES
   GET /api/risk-reports/:id/replies

   RESIDENT: Own report only.
   ADMIN: All reports.
============================================================ */

exports.getReportReplies = async (req, res) => {
  try {
    const report = await RiskReport.findById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }

    const isOwner =
      report.reporterEmail === req.user.email.toLowerCase();

    const isAdmin = req.user.role === "Admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Not allowed to view these replies",
      });
    }

    const replies = report.replies || [];

    return res.status(200).json({
      success: true,
      reference: report.reference,
      total: replies.length,
      data: replies,
    });

  } catch (error) {
    console.error("getReportReplies error:", error);

    return res.status(400).json({
      success: false,
      message: "Failed to fetch report replies",
    });
  }
};
