
const express = require("express");
const router = express.Router();

const authenticateUser = require("../middleware/auth.middleware");
const authorizeAdmin = require("../middleware/admin.middleware");
const upload = require("../middleware/upload.middleware");

const {
  uploadProductImages,
} = require("../controllers/upload.controller");

router.post(
  "/products",
  authenticateUser,
  authorizeAdmin,
  upload.array("images", 5),
  uploadProductImages
);

module.exports = router;
