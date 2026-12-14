// const express = require("express");

// const router = express.Router();

// const {
//   registerUser,
//   getUsers,
//   getUserById,
//   updateUser,
//   deleteUser,
// } = require("../controllers/userController");

// // CREATE
// router.post("/", registerUser);

// // READ ALL
// router.get("/", getUsers);

// // READ ONE
// router.get("/:id", getUserById);

// // UPDATE
// router.put("/:id", updateUser);

// // DELETE
// router.delete("/:id", deleteUser);

// module.exports = router;

// routes/userRoutes.js
const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,updateUserRole
} = require("../controllers/userController");

/* ---------- AUTH (public + protected) ---------- */
router.post("/register", registerUser); // public
router.post("/login", loginUser); // public
// requires token

/* ---------- CRUD ---------- */
router.get("/", getUsers); // (add admin guard later)
router.get("/:id", getUserById);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);
router.put("/:id/role", updateUserRole);

module.exports = router;
