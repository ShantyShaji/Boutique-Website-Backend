const express = require("express");
const router = express.Router();

const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../controllers/product.controller");

const authenticateUser = require("../middleware/auth.middleware");
const authorizeAdmin = require("../middleware/admin.middleware");

// Public routes
router.get("/", getProducts);
router.get("/:id", getProductById);

// Admin-only routes
router.post("/", authenticateUser, authorizeAdmin, createProduct);
router.put("/:id", authenticateUser, authorizeAdmin, updateProduct);
router.delete("/:id", authenticateUser, authorizeAdmin, deleteProduct);

module.exports = router;