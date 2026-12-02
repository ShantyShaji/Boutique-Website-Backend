
const express = require("express");
const router = express.Router();

const {
  saveDesign,
  getSavedDesigns,
  deleteSavedDesign,
} = require("../controllers/saved-design.controller");

const authenticateUser = require("../middleware/auth.middleware");

router.post("/", authenticateUser, saveDesign);
router.get("/", authenticateUser, getSavedDesigns);
router.delete("/:id", authenticateUser, deleteSavedDesign);

module.exports = router;
