 
const express = require("express");
const router = express.Router();

const {
  register,
  login,
  getProfile,
} = require("../controllers/auth.controller");

const authenticateUser = require("../middleware/auth.middleware");

router.post("/register", register);
router.post("/login", login);

// Protected route
router.get("/profile", authenticateUser, getProfile);

module.exports = router;
