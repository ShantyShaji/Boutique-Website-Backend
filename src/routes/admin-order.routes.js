
const express = require("express");
const router = express.Router();

const authenticateUser = require("../middleware/auth.middleware");
const authorizeAdmin = require("../middleware/admin.middleware");

const {
  getAllOrders,
  getAdminOrderById,
  updateOrderStatus,
  updatePaymentStatus,
} = require("../controllers/admin-order.controller");

router.use(authenticateUser);
router.use(authorizeAdmin);

router.get("/", getAllOrders);
router.get("/:id", getAdminOrderById);
router.patch("/:id/status", updateOrderStatus);
router.patch("/:id/payment", updatePaymentStatus);

module.exports = router;
