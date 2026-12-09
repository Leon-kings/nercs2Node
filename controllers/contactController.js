// controllers/contactController.js
const Contact = require("../models/Contact");

/* ---------- safe response shape ---------- */
const contactResponse = (c) => ({
  _id: c._id,
  fullName: c.fullName,
  email: c.email,
  phone: c.phone,
  subject: c.subject,
  category: c.category,
  message: c.message,
  status: c.status,
  adminNotes: c.adminNotes,
  respondedAt: c.respondedAt,
  createdAt: c.createdAt,
  updatedAt: c.updatedAt,
});

/* ========================================
   CREATE CONTACT MESSAGE
   POST /api/contact
   PUBLIC
   ======================================== */
exports.createContact = async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      subject,
      category,
      message,
      agreeToPrivacy,
    } = req.body;

    // Basic required-field check (Mongoose will also enforce).
    if (
      !fullName ||
      !email ||
      !subject ||
      !category ||
      !message ||
      agreeToPrivacy !== true
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Please fill in all required fields and accept the privacy policy",
      });
    }

    const contact = await Contact.create({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone?.trim() || null,
      subject: subject.trim(),
      category,
      message: message.trim(),
      agreeToPrivacy: true,
    });

    return res.status(201).json({
      success: true,
      message:
        "Message received. Our team will get back to you within 24-48 hours.",
      data: contactResponse(contact),
    });
  } catch (error) {
    // Mongoose validation → friendly 400
    if (error.name === "ValidationError") {
      const firstError = Object.values(error.errors)[0];
      return res.status(400).json({
        success: false,
        message: firstError?.message || "Validation failed",
      });
    }

    console.error("createContact error:", error);
    return res.status(500).json({
      success: false,
      message:
        "We couldn't submit your message right now. Please try again shortly.",
    });
  }
};

/* ========================================
   LIST CONTACTS
   GET /api/contact?status=&category=&page=&limit=
   ADMIN ONLY
   ======================================== */
exports.getContacts = async (req, res) => {
  try {
    const { status, category, q } = req.query;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 20, 1),
      100,
    );

    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (q) {
      filter.$or = [
        { fullName: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } },
        { subject: { $regex: q, $options: "i" } },
      ];
    }

    const [items, total] = await Promise.all([
      Contact.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Contact.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
      data: items.map(contactResponse),
    });
  } catch (error) {
    console.error("getContacts error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve contact messages",
    });
  }
};

/* ========================================
   GET SINGLE CONTACT
   GET /api/contact/:id
   ADMIN ONLY
   ======================================== */
exports.getContactById = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found",
      });
    }
    return res.status(200).json({
      success: true,
      data: contactResponse(contact),
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid contact ID",
    });
  }
};

/* ========================================
   UPDATE CONTACT (status / notes)
   PUT /api/contact/:id
   ADMIN ONLY
   ======================================== */
exports.updateContact = async (req, res) => {
  try {
    const { status, adminNotes } = req.body;

    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found",
      });
    }

    if (status !== undefined) {
      if (!["new", "in_review", "resolved", "closed"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status value",
        });
      }
      contact.status = status;
      if (status === "resolved" && !contact.respondedAt) {
        contact.respondedAt = new Date();
      }
    }

    if (adminNotes !== undefined) {
      contact.adminNotes = String(adminNotes).trim();
    }

    await contact.save();

    return res.status(200).json({
      success: true,
      message: "Contact message updated",
      data: contactResponse(contact),
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const firstError = Object.values(error.errors)[0];
      return res.status(400).json({
        success: false,
        message: firstError?.message || "Validation failed",
      });
    }
    return res.status(400).json({
      success: false,
      message: "Failed to update contact message",
    });
  }
};

/* ========================================
   DELETE CONTACT
   DELETE /api/contact/:id
   ADMIN ONLY
   ======================================== */
exports.deleteContact = async (req, res) => {
  try {
    const deleted = await Contact.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Contact message deleted",
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid contact ID",
    });
  }
};