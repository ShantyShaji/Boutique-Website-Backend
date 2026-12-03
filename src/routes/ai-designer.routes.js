
const express = require("express");
const router = express.Router();

const {
  generateFashionResponse,
  generateOutfitImage,
} = require("../controllers/ai-designer.controller");

const authenticateUser = require("../middleware/auth.middleware");
const requireCustomer = require("../middleware/customer.middleware");

// AI Fashion Designer — logged-in customers only
router.post(
  "/chat",
  authenticateUser,
  requireCustomer,
  generateFashionResponse
);

router.post(
  "/generate-image",
  authenticateUser,
  requireCustomer,
  generateOutfitImage
);

module.exports = router;
