
const express = require("express");

const router = express.Router();

const {
  registerUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
} = require("../controllers/userController");

// CREATE
router.post("/", registerUser);

// READ ALL
router.get("/", getUsers);

// READ ONE
router.get("/:id", getUserById);

// UPDATE
router.put("/:id", updateUser);

// DELETE
router.delete("/:id", deleteUser);

module.exports = router;
