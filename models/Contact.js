// // models/Contact.js
// const mongoose = require("mongoose");

// const contactSchema = new mongoose.Schema(
//   {
//     fullName: {
//       type: String,
//       required: [true, "Full name is required"],
//       trim: true,
//       minlength: [2, "Full name must be at least 2 characters"],
//       maxlength: [100, "Full name must be under 100 characters"],
//     },

//     email: {
//       type: String,
//       required: [true, "Email is required"],
//       trim: true,
//       lowercase: true,
//       match: [
//         /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
//         "Please provide a valid email address",
//       ],
//     },

//     phone: {
//       type: String,
//       trim: true,
//       default: null,
//       validate: {
//         validator: (v) =>
//           !v || /^(\+250|0)[7][2-9]\d{7}$/.test(v.replace(/\s/g, "")),
//         message: "Please provide a valid Rwanda phone number",
//       },
//     },

//     subject: {
//       type: String,
//       required: [true, "Subject is required"],
//       trim: true,
//       minlength: [3, "Subject must be at least 3 characters"],
//       maxlength: [200, "Subject must be under 200 characters"],
//     },

//     category: {
//       type: String,
//       required: [true, "Category is required"],
//       enum: {
//         values: [
//           "general",
//           "technical",
//           "account",
//           "report",
//           "coordinator",
//           "responder",
//           "privacy",
//           "security",
//           "bug",
//           "feedback",
//           "partnership",
//         ],
//         message: "Invalid category",
//       },
//     },

//     message: {
//       type: String,
//       required: [true, "Message is required"],
//       trim: true,
//       minlength: [10, "Message must be at least 10 characters"],
//       maxlength: [1000, "Message must be under 1000 characters"],
//     },

//     // Acknowledge privacy policy in the form
//     agreeToPrivacy: {
//       type: Boolean,
//       required: [true, "You must agree to the privacy policy"],
//       validate: {
//         validator: (v) => v === true,
//         message: "You must agree to the privacy policy",
//       },
//     },

//     // Admin workflow fields
//     status: {
//       type: String,
//       enum: ["new", "in_review", "resolved", "closed"],
//       default: "new",
//     },

//     adminNotes: {
//       type: String,
//       trim: true,
//       default: "",
//     },

//     respondedAt: {
//       type: Date,
//       default: null,
//     },
//   },
//   { timestamps: true },
// );

// // Helpful indexes for admin listing/filtering
// contactSchema.index({ createdAt: -1 });
// contactSchema.index({ status: 1, createdAt: -1 });
// contactSchema.index({ email: 1 });

// module.exports = mongoose.model("Contact", contactSchema);









// models/Contact.js
const mongoose = require("mongoose");

// REPLY SCHEMA
const replySchema = new mongoose.Schema(
  {
    sender: {
      type: String,
      required: true,
      enum: ["resident", "admin"],
    },

    senderName: {
      type: String,
      required: true,
      trim: true,
    },

    senderEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    message: {
      type: String,
      required: [true, "Reply message is required"],
      trim: true,
      minlength: [1, "Reply cannot be empty"],
      maxlength: [2000, "Reply must be under 2000 characters"],
    },

    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const contactSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: [2, "Full name must be at least 2 characters"],
      maxlength: [100, "Full name must be under 100 characters"],
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email address",
      ],
    },

    phone: {
      type: String,
      trim: true,
      default: null,
      validate: {
        validator: (v) =>
          !v || /^(\+250|0)[7][2-9]\d{7}$/.test(v.replace(/\s/g, "")),
        message: "Please provide a valid Rwanda phone number",
      },
    },

    subject: {
      type: String,
      required: [true, "Subject is required"],
      trim: true,
      minlength: [3, "Subject must be at least 3 characters"],
      maxlength: [200, "Subject must be under 200 characters"],
    },

    category: {
      type: String,
      required: [true, "Category is required"],
      enum: {
        values: [
          "general",
          "technical",
          "account",
          "report",
          "coordinator",
          "responder",
          "privacy",
          "security",
          "bug",
          "feedback",
          "partnership",
        ],
        message: "Invalid category",
      },
    },

    message: {
      type: String,
      required: [true, "Message is required"],
      trim: true,
      minlength: [10, "Message must be at least 10 characters"],
      maxlength: [1000, "Message must be under 1000 characters"],
    },

    // Acknowledge privacy policy in the form
    agreeToPrivacy: {
      type: Boolean,
      required: [true, "You must agree to the privacy policy"],
      validate: {
        validator: (v) => v === true,
        message: "You must agree to the privacy policy",
      },
    },

    // Admin workflow fields
    status: {
      type: String,
      enum: ["new", "in_review", "resolved", "closed"],
      default: "new",
    },

    adminNotes: {
      type: String,
      trim: true,
      default: "",
    },

    respondedAt: {
      type: Date,
      default: null,
    },

    // RESIDENT AND ADMIN REPLIES
    replies: {
      type: [replySchema],
      default: [],
    },
  },
  { timestamps: true }
);

// Helpful indexes for admin listing/filtering
contactSchema.index({ createdAt: -1 });
contactSchema.index({ status: 1, createdAt: -1 });
contactSchema.index({ email: 1 });

module.exports = mongoose.model("Contact", contactSchema);
