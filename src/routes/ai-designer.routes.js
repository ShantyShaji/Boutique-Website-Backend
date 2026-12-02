
const express = require("express");
const router = express.Router();

const {
  generateFashionResponse,
  generateOutfitImage,
} = require("../controllers/ai-designer.controller");

const authenticateUser = require("../middleware/auth.middleware");

router.post("/chat", authenticateUser, generateFashionResponse);

router.post("/generate-image", authenticateUser, generateOutfitImage);

module.exports = router;
