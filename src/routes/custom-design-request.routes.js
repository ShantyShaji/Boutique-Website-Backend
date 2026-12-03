
const express = require("express");
const router = express.Router();

const {
  createCustomDesignRequest,
  getMyCustomDesignRequests,
  getCustomDesignRequestById,
  cancelCustomDesignRequest,
  respondToQuotation,
  simulateAdvancePayment,
  simulateBalancePayment,
} = require("../controllers/custom-design-request.controller");

const authenticateUser = require("../middleware/auth.middleware");

// Submit a custom design request
router.post("/", authenticateUser, createCustomDesignRequest);

// Get customer's requests
router.get("/my-requests", authenticateUser, getMyCustomDesignRequests);

router.get("/:id", authenticateUser, getCustomDesignRequestById);

// Cancel a pending request
router.patch("/:id/cancel", authenticateUser, cancelCustomDesignRequest);

// Respond to a quotation
router.patch(
  "/:id/quotation-response",
  authenticateUser,
  respondToQuotation
);
router.patch(
  "/:id/dummy-advance-payment",
  authenticateUser,
  simulateAdvancePayment
);
router.patch(
  "/:id/dummy-balance-payment",
  authenticateUser,
  simulateBalancePayment
);

module.exports = router;
