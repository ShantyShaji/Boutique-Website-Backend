
const express = require("express");
const router = express.Router();

const authenticateUser = require("../middleware/auth.middleware");

const {
  createOrder,
  getMyOrders,
  getOrderById,
} = require("../controllers/order.controller");

// All order routes require login
router.use(authenticateUser);

// Create order from cart
router.post("/", createOrder);

// Get logged-in customer's orders
router.get("/", getMyOrders);

// Get individual order details
router.get("/:id", getOrderById);

module.exports = router;
