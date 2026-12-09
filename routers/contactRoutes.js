// routes/contactRoutes.js
const express = require("express");
const router = express.Router();

const {
  createContact,
  getContacts,
  getContactById,
  updateContact,
  deleteContact,
} = require("../controllers/contactController");

/* ---------- PUBLIC ---------- */
router.post("/", createContact);          // matches Contact.tsx POST /api/contact

// While you don't have an admin guard yet, expose these with just `protect`:
router.get("/",  getContacts);
router.get("/:id",  getContactById);
router.put("/:id",  updateContact);
router.delete("/:id",  deleteContact);

module.exports = router;