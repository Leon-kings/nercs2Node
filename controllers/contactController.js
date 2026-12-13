// // controllers/contactController.js
// const Contact = require("../models/Contact");

// /* ---------- safe response shape ---------- */
// const contactResponse = (c) => ({
//   _id: c._id,
//   fullName: c.fullName,
//   email: c.email,
//   phone: c.phone,
//   subject: c.subject,
//   category: c.category,
//   message: c.message,
//   status: c.status,
//   adminNotes: c.adminNotes,
//   respondedAt: c.respondedAt,
//   createdAt: c.createdAt,
//   updatedAt: c.updatedAt,
// });

// /* ========================================
//    CREATE CONTACT MESSAGE
//    POST /api/contact
//    PUBLIC
//    ======================================== */
// exports.createContact = async (req, res) => {
//   try {
//     const {
//       fullName,
//       email,
//       phone,
//       subject,
//       category,
//       message,
//       agreeToPrivacy,
//     } = req.body;

//     // Basic required-field check (Mongoose will also enforce).
//     if (
//       !fullName ||
//       !email ||
//       !subject ||
//       !category ||
//       !message ||
//       agreeToPrivacy !== true
//     ) {
//       return res.status(400).json({
//         success: false,
//         message:
//           "Please fill in all required fields and accept the privacy policy",
//       });
//     }

//     const contact = await Contact.create({
//       fullName: fullName.trim(),
//       email: email.trim().toLowerCase(),
//       phone: phone?.trim() || null,
//       subject: subject.trim(),
//       category,
//       message: message.trim(),
//       agreeToPrivacy: true,
//     });

//     return res.status(201).json({
//       success: true,
//       message:
//         "Message received. Our team will get back to you within 24-48 hours.",
//       data: contactResponse(contact),
//     });
//   } catch (error) {
//     // Mongoose validation → friendly 400
//     if (error.name === "ValidationError") {
//       const firstError = Object.values(error.errors)[0];
//       return res.status(400).json({
//         success: false,
//         message: firstError?.message || "Validation failed",
//       });
//     }

//     console.error("createContact error:", error);
//     return res.status(500).json({
//       success: false,
//       message:
//         "We couldn't submit your message right now. Please try again shortly.",
//     });
//   }
// };

// /* ========================================
//    LIST CONTACTS
//    GET /api/contact?status=&category=&page=&limit=
//    ADMIN ONLY
//    ======================================== */
// exports.getContacts = async (req, res) => {
//   try {
//     const { status, category, q } = req.query;
//     const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
//     const limit = Math.min(
//       Math.max(parseInt(req.query.limit, 10) || 20, 1),
//       100,
//     );

//     const filter = {};
//     if (status) filter.status = status;
//     if (category) filter.category = category;
//     if (q) {
//       filter.$or = [
//         { fullName: { $regex: q, $options: "i" } },
//         { email: { $regex: q, $options: "i" } },
//         { subject: { $regex: q, $options: "i" } },
//       ];
//     }

//     const [items, total] = await Promise.all([
//       Contact.find(filter)
//         .sort({ createdAt: -1 })
//         .skip((page - 1) * limit)
//         .limit(limit),
//       Contact.countDocuments(filter),
//     ]);

//     return res.status(200).json({
//       success: true,
//       total,
//       page,
//       limit,
//       pages: Math.ceil(total / limit),
//       data: items.map(contactResponse),
//     });
//   } catch (error) {
//     console.error("getContacts error:", error);
//     return res.status(500).json({
//       success: false,
//       message: "Failed to retrieve contact messages",
//     });
//   }
// };

// /* ========================================
//    GET SINGLE CONTACT
//    GET /api/contact/:id
//    ADMIN ONLY
//    ======================================== */
// exports.getContactById = async (req, res) => {
//   try {
//     const contact = await Contact.findById(req.params.id);
//     if (!contact) {
//       return res.status(404).json({
//         success: false,
//         message: "Contact message not found",
//       });
//     }
//     return res.status(200).json({
//       success: true,
//       data: contactResponse(contact),
//     });
//   } catch (error) {
//     return res.status(400).json({
//       success: false,
//       message: "Invalid contact ID",
//     });
//   }
// };

// /* ========================================
//    UPDATE CONTACT (status / notes)
//    PUT /api/contact/:id
//    ADMIN ONLY
//    ======================================== */
// exports.updateContact = async (req, res) => {
//   try {
//     const { status, adminNotes } = req.body;

//     const contact = await Contact.findById(req.params.id);
//     if (!contact) {
//       return res.status(404).json({
//         success: false,
//         message: "Contact message not found",
//       });
//     }

//     if (status !== undefined) {
//       if (!["new", "in_review", "resolved", "closed"].includes(status)) {
//         return res.status(400).json({
//           success: false,
//           message: "Invalid status value",
//         });
//       }
//       contact.status = status;
//       if (status === "resolved" && !contact.respondedAt) {
//         contact.respondedAt = new Date();
//       }
//     }

//     if (adminNotes !== undefined) {
//       contact.adminNotes = String(adminNotes).trim();
//     }

//     await contact.save();

//     return res.status(200).json({
//       success: true,
//       message: "Contact message updated",
//       data: contactResponse(contact),
//     });
//   } catch (error) {
//     if (error.name === "ValidationError") {
//       const firstError = Object.values(error.errors)[0];
//       return res.status(400).json({
//         success: false,
//         message: firstError?.message || "Validation failed",
//       });
//     }
//     return res.status(400).json({
//       success: false,
//       message: "Failed to update contact message",
//     });
//   }
// };

// /* ========================================
//    DELETE CONTACT
//    DELETE /api/contact/:id
//    ADMIN ONLY
//    ======================================== */
// exports.deleteContact = async (req, res) => {
//   try {
//     const deleted = await Contact.findByIdAndDelete(req.params.id);
//     if (!deleted) {
//       return res.status(404).json({
//         success: false,
//         message: "Contact message not found",
//       });
//     }
//     return res.status(200).json({
//       success: true,
//       message: "Contact message deleted",
//     });
//   } catch (error) {
//     return res.status(400).json({
//       success: false,
//       message: "Invalid contact ID",
//     });
//   }
// };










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

  // Conversation replies
  replies: (c.replies || []).map((reply) => ({
    _id: reply._id,
    sender: reply.sender,
    senderName: reply.senderName,
    senderEmail: reply.senderEmail,
    message: reply.message,
    createdAt: reply.createdAt,
  })),

  createdAt: c.createdAt,
  updatedAt: c.updatedAt,
});

/* ---------- authorization helper ---------- */
const canAccessContact = (contact, user) => {
  const userEmail = user?.email?.trim().toLowerCase();
  const isAdmin = user?.role === "Admin";
  const isResident =
    userEmail && contact.email.toLowerCase() === userEmail;

  return {
    isAdmin,
    isResident: Boolean(isResident),
    allowed: Boolean(isAdmin || isResident),
    userEmail,
  };
};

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
      100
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
   ADMIN ONLY (unless router allows residents)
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

    // Allow only administrator or message owner
    const access = canAccessContact(contact, req.user);

    if (!access.allowed) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this message",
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
   GET CONTACTS BY EMAIL
   GET /api/contact/:email
   RESIDENT / ADMIN
   ======================================== */
// exports.getContactsByEmail = async (req, res) => {
//   try {
//     const email = req.params.email?.trim().toLowerCase();

//     if (!email) {
//       return res.status(400).json({
//         success: false,
//         message: "Email is required",
//       });
//     }

//     const isAdmin = req.user?.role === "Admin";
//     const userEmail = req.user?.email?.trim().toLowerCase();

//     // Residents can only retrieve their own messages
//     if (!isAdmin && email !== userEmail) {
//       return res.status(403).json({
//         success: false,
//         message: "You are not authorized to access these messages",
//       });
//     }

//     const contacts = await Contact.find({
//       email,
//     }).sort({ createdAt: -1 });

//     return res.status(200).json({
//       success: true,
//       total: contacts.length,
//       data: contacts.map(contactResponse),
//     });
//   } catch (error) {
//     console.error("getContactsByEmail error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to retrieve contact messages",
//     });
//   }
// };


exports.getContactsByEmail = async (req, res) => {
  try {
    const email = req.params.email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const contacts = await Contact.find({
      email,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: contacts.length,
      data: contacts.map(contactResponse),
    });

  } catch (error) {
    console.error("getContactsByEmail error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve contact messages",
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
      if (
        !["new", "in_review", "resolved", "closed"].includes(status)
      ) {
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

/* ========================================
   ADD REPLY TO CONTACT MESSAGE
   POST /api/contact/:id/replies
   RESIDENT / ADMIN
   ======================================== */
exports.addContactReply = async (req, res) => {
  try {
    const { message } = req.body;

    if (
      !message ||
      typeof message !== "string" ||
      !message.trim()
    ) {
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

    const contact = await Contact.findById(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found",
      });
    }

    const access = canAccessContact(contact, req.user);

    if (!access.allowed) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to reply to this message",
      });
    }

    if (!access.userEmail) {
      return res.status(401).json({
        success: false,
        message: "Authenticated user email is missing",
      });
    }

    const reply = {
      sender: access.isAdmin ? "admin" : "resident",
      senderName:
        req.user.name ||
        req.user.fullName ||
        req.user.email,
      senderEmail: access.userEmail,
      message: message.trim(),
      createdAt: new Date(),
    };

    contact.replies.push(reply);

    // Update response tracking when administrator replies
    if (access.isAdmin) {
      contact.respondedAt = new Date();

      if (contact.status === "new") {
        contact.status = "in_review";
      }
    }

    await contact.save();

    const savedReply = contact.replies[contact.replies.length - 1];

    return res.status(201).json({
      success: true,
      message: "Reply sent successfully",
      data: {
        contactId: contact._id,
        subject: contact.subject,
        reply: {
          _id: savedReply._id,
          sender: savedReply.sender,
          senderName: savedReply.senderName,
          senderEmail: savedReply.senderEmail,
          message: savedReply.message,
          createdAt: savedReply.createdAt,
        },
        replies: contactResponse(contact).replies,
      },
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const firstError = Object.values(error.errors)[0];

      return res.status(400).json({
        success: false,
        message: firstError?.message || "Validation failed",
      });
    }

    console.error("addContactReply error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to send reply",
    });
  }
};

/* ========================================
   GET CONTACT CONVERSATION REPLIES
   GET /api/contact/:id/replies
   RESIDENT / ADMIN
   ======================================== */
exports.getContactReplies = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found",
      });
    }

    const access = canAccessContact(contact, req.user);

    if (!access.allowed) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view these replies",
      });
    }

    return res.status(200).json({
      success: true,
      contactId: contact._id,
      subject: contact.subject,
      total: contact.replies.length,
      data: contactResponse(contact).replies,
    });
  } catch (error) {
    console.error("getContactReplies error:", error);

    return res.status(400).json({
      success: false,
      message: "Failed to retrieve contact replies",
    });
  }
};
