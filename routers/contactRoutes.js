// // routes/contactRoutes.js
// const express = require("express");
// const router = express.Router();

// const {
//   createContact,
//   getContacts,
//   getContactById,
//   updateContact,
//   deleteContact,
// } = require("../controllers/contactController");

// /* ---------- PUBLIC ---------- */
// router.post("/", createContact);          // matches Contact.tsx POST /api/contact

// // While you don't have an admin guard yet, expose these with just`:
// router.get("/",  getContacts);
// router.get("/:id",  getContactById);
// router.put("/:id",  updateContact);
// router.delete("/:id",  deleteContact);

// module.exports = router;



const express = require("express");
const router = express.Router();

const {
  createContact,
  getContacts,
  getContactById,
  getContactsByEmail,
  updateContact,
  deleteContact,
  addContactReply,
  getContactReplies,
} = require("../controllers/contactController");

// PUBLIC: Submit contact message
router.post("/", createContact);

// ADMIN: List all contact messages
router.get("/", getContacts);

// RESIDENT / ADMIN: Conversation replies
router.post("/:id/replies", addContactReply);
router.get("/:id/replies", getContactReplies);

// RESIDENT / ADMIN: Retrieve messages by email
router.get("/:email", getContactsByEmail);

// RESIDENT / ADMIN: Retrieve one contact
router.get("/:id", getContactById);

// ADMIN: Update contact
router.put("/:id", updateContact);

// ADMIN: Delete contact
router.delete("/:id", deleteContact);

module.exports = router;
