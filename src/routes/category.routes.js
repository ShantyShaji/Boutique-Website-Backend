
const express = require("express");
const router = express.Router();

const {
  createCategory,
  getCategories,
  getAdminCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} = require("../controllers/category.controller");

const authenticateUser = require("../middleware/auth.middleware");
const authorizeAdmin = require("../middleware/admin.middleware");

// Public routes
router.get("/", getCategories);

// Admin-only route: returns active and inactive categories
router.get(
  "/admin/all",
  authenticateUser,
  authorizeAdmin,
  getAdminCategories
);

router.get("/:id", getCategoryById);

// Admin-only routes
router.post("/", authenticateUser, authorizeAdmin, createCategory);
router.put("/:id", authenticateUser, authorizeAdmin, updateCategory);
router.delete("/:id", authenticateUser, authorizeAdmin, deleteCategory);

module.exports = router;
