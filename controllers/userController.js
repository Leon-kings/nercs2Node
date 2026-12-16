
// const User = require("../models/User");
// const bcrypt = require("bcryptjs");
// const jwt = require("jsonwebtoken");

// // GENERATE JWT TOKEN
// const generateToken = (userId) => {
//   return jwt.sign(
//     { id: userId },
//     process.env.JWT_SECRET,
//     { expiresIn: "7d" }
//   );
// };

// // RETURN SAFE USER DATA
// const userResponse = (user) => ({
//   _id: user._id,
//   fullName: user.fullName,
//   email: user.email,
//   phone: user.phone,
//   neighborhood: user.neighborhood,
//   role: user.role,
//   agreeToTerms: user.agreeToTerms,
//   isActive: user.isActive,
//   lastLogin: user.lastLogin,
//   createdAt: user.createdAt,
//   updatedAt: user.updatedAt,
// });


// // ========================================
// // REGISTER USER
// // POST /api/users/register
// // ========================================

// exports.registerUser = async (req, res) => {
//   try {
//     const {
//       fullName,
//       email,
//       phone,
//       neighborhood,
//       password,
//       confirmPassword,
//       agreeToTerms,          // ← add this
//     } = req.body;

//     if (
//       !fullName || !email || !phone || !neighborhood ||
//       !password || !confirmPassword || !agreeToTerms
//     ) {
//       return res.status(400).json({ success: false, message: "All fields are required" });
//     }

//     if (fullName.trim().length < 3) {
//       return res.status(400).json({ success: false, message: "Full name must contain at least 3 characters" });
//     }

//     const normalizedEmail = email.trim().toLowerCase();
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

//     if (!emailRegex.test(normalizedEmail)) {
//       return res.status(400).json({ success: false, message: "Please enter a valid email" });
//     }

//     if (password.length < 8) {
//       return res.status(400).json({ success: false, message: "Password must contain at least 8 characters" });
//     }

//     if (password !== confirmPassword) {
//       return res.status(400).json({ success: false, message: "Passwords do not match" });
//     }

//     if (agreeToTerms !== true) {
//       return res.status(400).json({ success: false, message: "Please accept the terms and conditions" });
//     }

//     const existingUser = await User.findOne({ email: normalizedEmail });
//     if (existingUser) {
//       return res.status(409).json({ success: false, message: "Email already registered" });
//     }

//     const hashedPassword = await bcrypt.hash(password, 12);

//     const user = await User.create({
//       fullName: fullName.trim(),
//       email: normalizedEmail,
//       phone: phone.trim(),
//       neighborhood: neighborhood.trim(),
//       password: hashedPassword,
//       role: "Resident",          // never let client self-assign Admin
//       agreeToTerms: true,
//     });

//     const token = generateToken(user._id);

//     return res.status(201).json({
//       success: true,
//       message: "Registration successful",
//       token,
//       data: userResponse(user),   // shape must match what App.tsx expects
//     });
//   } catch (error) {
//     if (error.code === 11000) {
//       return res.status(409).json({ success: false, message: "Email already registered" });
//     }
//     return res.status(500).json({ success: false, message: "Registration failed" });
//   }
// };

// // ========================================
// // LOGIN USER
// // POST /api/users/login
// // ========================================

// // exports.loginUser = async (req, res) => {
// //   try {
// //     const { email, password } = req.body;

// //     if (!email || !password) {
// //       return res.status(400).json({
// //         success: false,
// //         message: "Email and password are required",
// //       });
// //     }

// //     const user = await User.findOne({
// //       email: email.trim().toLowerCase(),
// //     }).select("+password");

// //     if (!user) {
// //       return res.status(401).json({
// //         success: false,
// //         message: "Invalid email or password",
// //       });
// //     }

// //     if (!user.isActive) {
// //       return res.status(403).json({
// //         success: false,
// //         message: "Your account has been deactivated",
// //       });
// //     }

// //     const passwordMatch = await bcrypt.compare(
// //       password,
// //       user.password
// //     );

// //     if (!passwordMatch) {
// //       return res.status(401).json({
// //         success: false,
// //         message: "Invalid email or password",
// //       });
// //     }

// //     user.lastLogin = new Date();
// //     await user.save();

// //     const token = generateToken(user._id);

// //     return res.status(200).json({
// //       success: true,
// //       message: "Login successful",
// //       token,
// //       data: userResponse(user),
// //     });

// //   } catch (error) {
// //     return res.status(500).json({
// //       success: false,
// //       message: "Login failed",
// //     });
// //   }
// // };


// exports.loginUser = async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     // VALIDATE INPUT
//     if (
//       typeof email !== "string" ||
//       typeof password !== "string" ||
//       !email.trim() ||
//       !password
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "Email and password are required",
//       });
//     }

//     // CHECK JWT SECRET
//     if (!process.env.JWT_SECRET) {
//       throw new Error("JWT_SECRET is missing from environment variables");
//     }

//     // FIND USER
//     const user = await User.findOne({
//       email: email.trim().toLowerCase(),
//     }).select("+password");

//     if (!user) {
//       return res.status(401).json({
//         success: false,
//         message: "Invalid email or password",
//       });
//     }

//     // CHECK PASSWORD EXISTENCE
//     if (!user.password) {
//       throw new Error("User password is missing from database");
//     }

//     // CHECK ACCOUNT STATUS
//     if (user.isActive === false) {
//       return res.status(403).json({
//         success: false,
//         message: "Your account has been deactivated",
//       });
//     }

//     // VERIFY PASSWORD
//     const passwordMatch = await bcrypt.compare(
//       password,
//       user.password
//     );

//     if (!passwordMatch) {
//       return res.status(401).json({
//         success: false,
//         message: "Invalid email or password",
//       });
//     }

//     // UPDATE LAST LOGIN
//     user.lastLogin = new Date();
//     await user.save();

//     // GENERATE TOKEN
//     const token = generateToken(user._id);

//     // RETURN USER RESPONSE
//     return res.status(200).json({
//       success: true,
//       message: "Login successful",
//       token,
//       data: userResponse(user),
//     });

//   } catch (error) {
//     // SHOW ACTUAL ERROR IN RENDER LOGS
//     console.error("LOGIN ERROR:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Login failed",
//       error: process.env.NODE_ENV === "development"
//         ? error.message
//         : undefined,
//     });
//   }
// };


// // ========================================
// // GET LOGGED-IN USER
// // GET /api/users/me
// // ========================================

// exports.getMe = async (req, res) => {
//   try {
//     return res.status(200).json({
//       success: true,
//       data: userResponse(req.user),
//     });

//   } catch (error) {
//     return res.status(500).json({
//       success: false,
//       message: "Unable to retrieve user",
//     });
//   }
// };


// // ========================================
// // GET ALL USERS
// // GET /api/users
// // ADMIN ONLY
// // ========================================

// exports.getUsers = async (req, res) => {
//   try {
//     const users = await User.find()
//       .sort({ createdAt: -1 });

//     return res.status(200).json({
//       success: true,
//       total: users.length,
//       data: users.map(userResponse),
//     });

//   } catch (error) {
//     return res.status(500).json({
//       success: false,
//       message: "Failed to retrieve users",
//     });
//   }
// };


// // ========================================
// // GET SINGLE USER
// // GET /api/users/:id
// // ADMIN ONLY
// // ========================================

// exports.getUserById = async (req, res) => {
//   try {
//     const user = await User.findById(req.params.id);

//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         message: "User not found",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       data: userResponse(user),
//     });

//   } catch (error) {
//     return res.status(400).json({
//       success: false,
//       message: "Invalid user ID",
//     });
//   }
// };


// // ========================================
// // UPDATE USER
// // PUT /api/users/:id
// // ADMIN ONLY
// // ========================================

// exports.updateUser = async (req, res) => {
//   try {
//     const {
//       fullName,
//       email,
//       phone,
//       neighborhood,
//       password,
//       confirmPassword,
//       agreeToTerms,
//       role,
//       isActive,
//     } = req.body;

//     const user = await User.findById(req.params.id)
//       .select("+password");

//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         message: "User not found",
//       });
//     }

//     if (fullName !== undefined) {
//       if (typeof fullName !== "string" || fullName.trim().length < 3) {
//         return res.status(400).json({
//           success: false,
//           message: "Full name must contain at least 3 characters",
//         });
//       }

//       user.fullName = fullName.trim();
//     }

//     if (email !== undefined) {
//       const normalizedEmail = email.trim().toLowerCase();

//       const existingUser = await User.findOne({
//         email: normalizedEmail,
//         _id: { $ne: user._id },
//       });

//       if (existingUser) {
//         return res.status(409).json({
//           success: false,
//           message: "Email already registered",
//         });
//       }

//       user.email = normalizedEmail;
//     }

//     if (phone !== undefined) user.phone = phone.trim();

//     if (neighborhood !== undefined) {
//       user.neighborhood = neighborhood.trim();
//     }

//     if (agreeToTerms !== undefined) {
//       user.agreeToTerms = agreeToTerms;
//     }

//     if (role !== undefined) {
//       if (!["Resident", "Admin"].includes(role)) {
//         return res.status(400).json({
//           success: false,
//           message: "Invalid user role",
//         });
//       }

//       user.role = role;
//     }

//     if (isActive !== undefined) {
//       user.isActive = isActive;
//     }

//     if (password) {
//       if (password.length < 8) {
//         return res.status(400).json({
//           success: false,
//           message: "Password must contain at least 8 characters",
//         });
//       }

//       if (password !== confirmPassword) {
//         return res.status(400).json({
//           success: false,
//           message: "Passwords do not match",
//         });
//       }

//       user.password = await bcrypt.hash(password, 12);
//     }

//     await user.save();

//     return res.status(200).json({
//       success: true,
//       message: "User updated successfully",
//       data: userResponse(user),
//     });

//   } catch (error) {
//     if (error.code === 11000) {
//       return res.status(409).json({
//         success: false,
//         message: "Email already registered",
//       });
//     }

//     return res.status(400).json({
//       success: false,
//       message: "Failed to update user",
//     });
//   }
// };

// exports.updateUserRole = async (req, res) => {
//   try {
//     const { role } = req.body;

//     const user = await User.findById(req.params.id);

//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         message: "User not found",
//       });
//     }

//     if (role === undefined || role === null || role.trim() === "") {
//       return res.status(400).json({
//         success: false,
//         message: "User role is required",
//       });
//     }

//     const allowedRoles = [
//       "Resident",
//       "EmergencyCoordinator",
//       "Responder",
//       "Administrator",
//     ];

//     if (!allowedRoles.includes(role)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid user role",
//         allowedRoles,
//       });
//     }

//     user.role = role;

//     await user.save();

//     return res.status(200).json({
//       success: true,
//       message: "User role updated successfully",
//       data: userResponse(user),
//     });

//   } catch (error) {
//     return res.status(500).json({
//       success: false,
//       message: "Failed to update user role",
//     });
//   }
// };

// // ========================================
// // DELETE USER
// // DELETE /api/users/:id
// // ADMIN ONLY
// // ========================================

// exports.deleteUser = async (req, res) => {
//   try {
//     const user = await User.findByIdAndDelete(req.params.id);

//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         message: "User not found",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       message: "User deleted successfully",
//     });

//   } catch (error) {
//     return res.status(400).json({
//       success: false,
//       message: "Invalid user ID",
//     });
//   }
// };








const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// GENERATE JWT TOKEN
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
};

// SINGLE SOURCE OF TRUTH FOR ROLES — pulled from the schema enum
const VALID_ROLES = User.schema.path("role").enumValues;
// → ["Resident", "Administrator", "Responder", "EmergencyCoordinator"]

// RETURN SAFE USER DATA
const userResponse = (user) => ({
  _id: user._id,
  fullName: user.fullName,
  email: user.email,
  phone: user.phone,
  neighborhood: user.neighborhood,
  role: user.role,
  agreeToTerms: user.agreeToTerms,
  isActive: user.isActive,
  lastLogin: user.lastLogin,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

// ========================================
// REGISTER USER
// POST /api/users/register
// ========================================
exports.registerUser = async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      neighborhood,
      password,
      confirmPassword,
      agreeToTerms,
    } = req.body;

    if (
      !fullName ||
      !email ||
      !phone ||
      !neighborhood ||
      !password ||
      !confirmPassword ||
      agreeToTerms !== true
    ) {
      return res
        .status(400)
        .json({ success: false, message: "All fields are required" });
    }

    if (fullName.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: "Full name must contain at least 3 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      return res
        .status(400)
        .json({ success: false, message: "Please enter a valid email" });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    if (password !== confirmPassword) {
      return res
        .status(400)
        .json({ success: false, message: "Passwords do not match" });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res
        .status(409)
        .json({ success: false, message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      neighborhood: neighborhood.trim(),
      password: hashedPassword,
      role: "Resident", // public signup always Resident
      agreeToTerms: true,
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      token,
      data: userResponse(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(409)
        .json({ success: false, message: "Email already registered" });
    }
    return res
      .status(500)
      .json({ success: false, message: "Registration failed" });
  }
};

// ========================================
// LOGIN USER
// POST /api/users/login
// ========================================
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required" });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing from environment variables");
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }

    if (!user.password) {
      throw new Error("User password is missing from database");
    }

    if (user.isActive === false) {
      return res
        .status(403)
        .json({ success: false, message: "Your account has been deactivated" });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      data: userResponse(user),
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Login failed",
      error:
        process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

// ========================================
// GET LOGGED-IN USER
// GET /api/users/me
// ========================================
exports.getMe = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      data: userResponse(req.user),
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Unable to retrieve user" });
  }
};

// ========================================
// GET ALL USERS
// GET /api/users
// ADMIN ONLY
// ========================================
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: users.length,
      data: users.map(userResponse),
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Failed to retrieve users" });
  }
};

// ========================================
// GET SINGLE USER
// GET /api/users/:id
// ADMIN ONLY
// ========================================
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      data: userResponse(user),
    });
  } catch (error) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid user ID" });
  }
};

// ========================================
// UPDATE USER
// PUT /api/users/:id
// ADMIN ONLY
// ========================================
exports.updateUser = async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      neighborhood,
      password,
      confirmPassword,
      agreeToTerms,
      role,
      isActive,
    } = req.body;

    const user = await User.findById(req.params.id).select("+password");
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    if (fullName !== undefined) {
      if (typeof fullName !== "string" || fullName.trim().length < 3) {
        return res.status(400).json({
          success: false,
          message: "Full name must contain at least 3 characters",
        });
      }
      user.fullName = fullName.trim();
    }

    if (email !== undefined) {
      const normalizedEmail = email.trim().toLowerCase();
      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: user._id },
      });
      if (existingUser) {
        return res
          .status(409)
          .json({ success: false, message: "Email already registered" });
      }
      user.email = normalizedEmail;
    }

    if (phone !== undefined) user.phone = phone.trim();
    if (neighborhood !== undefined) user.neighborhood = neighborhood.trim();
    if (agreeToTerms !== undefined) user.agreeToTerms = agreeToTerms;

    // ✅ FIXED: validate against the full schema enum, not a stale whitelist
    if (role !== undefined) {
      if (typeof role !== "string" || !VALID_ROLES.includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid user role",
          allowedRoles: VALID_ROLES,
        });
      }
      user.role = role;
    }

    if (isActive !== undefined) {
      user.isActive = Boolean(isActive);
    }

    if (password) {
      if (password.length < 8) {
        return res.status(400).json({
          success: false,
          message: "Password must contain at least 8 characters",
        });
      }
      if (password !== confirmPassword) {
        return res
          .status(400)
          .json({ success: false, message: "Passwords do not match" });
      }
      user.password = await bcrypt.hash(password, 12);
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: userResponse(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(409)
        .json({ success: false, message: "Email already registered" });
    }
    return res
      .status(400)
      .json({ success: false, message: "Failed to update user" });
  }
};

// ========================================
// UPDATE USER ROLE
// PUT /api/users/:id/role
// ADMIN ONLY
// ========================================
exports.updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    if (typeof role !== "string" || role.trim() === "") {
      return res
        .status(400)
        .json({ success: false, message: "User role is required" });
    }

    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role",
        allowedRoles: VALID_ROLES,
      });
    }

    user.role = role;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "User role updated successfully",
      data: userResponse(user),
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Failed to update user role" });
  }
};

// ========================================
// CREATE USER (admin-driven)
// POST /api/users
// ADMIN ONLY
// ========================================
exports.createUser = async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      neighborhood,
      password,
      role,
      isActive,
      agreeToTerms,
    } = req.body;

    if (!fullName || !email || !phone || !neighborhood || !password) {
      return res
        .status(400)
        .json({ success: false, message: "All fields are required" });
    }

    if (fullName.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: "Full name must contain at least 3 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      return res
        .status(400)
        .json({ success: false, message: "Please enter a valid email" });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res
        .status(409)
        .json({ success: false, message: "Email already registered" });
    }

    const roleToAssign =
      role !== undefined && VALID_ROLES.includes(role) ? role : "Resident";

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      neighborhood: neighborhood.trim(),
      password: hashedPassword,
      role: roleToAssign,
      agreeToTerms: agreeToTerms === true ? true : true,
      isActive: isActive === undefined ? true : Boolean(isActive),
    });

    return res.status(201).json({
      success: true,
      message: "User created successfully",
      data: userResponse(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(409)
        .json({ success: false, message: "Email already registered" });
    }
    return res
      .status(500)
      .json({ success: false, message: "Failed to create user" });
  }
};

// ========================================
// DELETE USER
// DELETE /api/users/:id
// ADMIN ONLY
// ========================================
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    return res
      .status(400)
      .json({ success: false, message: "Invalid user ID" });
  }
};