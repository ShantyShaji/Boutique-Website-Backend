
const express = require("express");
const router = express.Router();

const {
  getAllCustomDesignRequests,
  updateCustomDesignRequestStatus,
  sendCustomDesignQuotation,
  updateProductionStatus,
} = require("../controllers/admin-custom-design.controller");

const authenticateUser = require("../middleware/auth.middleware");
const authorizeAdmin = require("../middleware/admin.middleware");

// Get all custom design requests
router.get(
  "/",
  authenticateUser,
  authorizeAdmin,
  getAllCustomDesignRequests
);

// Approve or reject a request
router.patch(
  "/:id/status",
  authenticateUser,
  authorizeAdmin,
  updateCustomDesignRequestStatus
);

// Send quotation
router.patch(
  "/:id/quotation",
  authenticateUser,
  authorizeAdmin,
  sendCustomDesignQuotation,
);
router.patch(
  "/:id/production",
  authenticateUser,
  authorizeAdmin,
  updateProductionStatus
);

module.exports = router;
