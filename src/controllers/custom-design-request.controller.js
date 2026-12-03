
const prisma = require("../config/database");

// Submit a custom outfit request
const createCustomDesignRequest = async (req, res) => {
  try {
    const { savedDesignId, notes } = req.body;
    const userId = req.user.userId;

    if (!savedDesignId) {
      return res.status(400).json({
        success: false,
        message: "Please select a saved design.",
      });
    }

    // Verify that this saved design belongs to the logged-in customer
    const savedDesign = await prisma.savedDesign.findFirst({
      where: {
        id: savedDesignId,
        userId,
      },
    });

    if (!savedDesign) {
      return res.status(404).json({
        success: false,
        message: "Saved design not found.",
      });
    }

    const request = await prisma.customDesignRequest.create({
      data: {
        userId,
        savedDesignId,
        notes: notes?.trim() || null,
      },
      include: {
        savedDesign: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Custom outfit request submitted successfully!",
      request,
    });
  } catch (error) {
    console.error("Create custom design request error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit custom outfit request.",
    });
  }
};

// Get logged-in customer's requests
const getMyCustomDesignRequests = async (req, res) => {
  try {
    const requests = await prisma.customDesignRequest.findMany({
      where: {
        userId: req.user.userId,
      },
      include: {
        savedDesign: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      total: requests.length,
      requests,
    });
  } catch (error) {
    console.error("Get custom design requests error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch custom outfit requests.",
    });
  }
};

// Get one custom design request by ID
const getCustomDesignRequestById = async (req, res) => {
  try {
    const request = await prisma.customDesignRequest.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.userId,
      },
      include: {
        savedDesign: true,
      },
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Custom design request not found.",
      });
    }

    return res.status(200).json({
      success: true,
      request,
    });
  } catch (error) {
    console.error("Get custom design request by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch custom design request.",
    });
  }
};

// Cancel a pending request
const cancelCustomDesignRequest = async (req, res) => {
  try {
    const { id } = req.params;

    const request = await prisma.customDesignRequest.findFirst({
      where: {
        id,
        userId: req.user.userId,
      },
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Custom outfit request not found.",
      });
    }

    if (request.status !== "PENDING") {
      return res.status(400).json({
        success: false,
        message: "Only pending requests can be cancelled.",
      });
    }

    const updatedRequest = await prisma.customDesignRequest.update({
      where: { id },
      data: { status: "CANCELLED" },
    });

    return res.status(200).json({
      success: true,
      message: "Custom outfit request cancelled successfully.",
      request: updatedRequest,
    });
  } catch (error) {
    console.error("Cancel custom design request error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to cancel custom outfit request.",
    });
  }
};


const respondToQuotation = async (req, res) => {
  try {
    const { id } = req.params;
    const { response } = req.body;

    if (!["ACCEPTED", "DECLINED"].includes(response)) {
      return res.status(400).json({
        success: false,
        message: "Invalid quotation response.",
      });
    }

    const request = await prisma.customDesignRequest.findFirst({
      where: {
        id,
        userId: req.user.userId,
      },
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Custom design request not found.",
      });
    }

    if (request.quoteStatus !== "SENT") {
      return res.status(400).json({
        success: false,
        message: "No pending quotation is available.",
      });
    }

    const updatedRequest = await prisma.customDesignRequest.update({
      where: { id },
      data: {
        quoteStatus: response,
      },
      include: {
        savedDesign: true,
      },
    });

    return res.status(200).json({
      success: true,
      message:
        response === "ACCEPTED"
          ? "Quotation accepted successfully."
          : "Quotation declined successfully.",
      request: updatedRequest,
    });
  } catch (error) {
    console.error("Quotation response error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to respond to quotation.",
    });
  }
};

const simulateAdvancePayment = async (req, res) => {
  try {
    const { id } = req.params;

    const request = await prisma.customDesignRequest.findFirst({
      where: {
        id,
        userId: req.user.userId,
      },
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Custom design request not found.",
      });
    }

    if (request.quoteStatus !== "ACCEPTED") {
      return res.status(400).json({
        success: false,
        message: "Please accept the quotation before paying the advance.",
      });
    }

    if (request.paymentStatus === "ADVANCE_PAID") {
      return res.status(400).json({
        success: false,
        message: "Advance payment has already been completed.",
      });
    }

    if (!request.advanceAmount || Number(request.advanceAmount) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid advance amount.",
      });
    }

    const updatedRequest = await prisma.customDesignRequest.update({
      where: { id },
      data: {
        paymentStatus: "ADVANCE_PAID",
        paidAdvance: request.advanceAmount,
        paymentDate: new Date(),
      },
      include: {
        savedDesign: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Dummy advance payment successful!",
      request: updatedRequest,
    });
  } catch (error) {
    console.error("Dummy advance payment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to process dummy advance payment.",
    });
  }
};


const simulateBalancePayment = async (req, res) => {
  try {
    const { id } = req.params;

    const request = await prisma.customDesignRequest.findFirst({
      where: {
        id,
        userId: req.user.userId,
      },
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Custom design request not found.",
      });
    }

    if (request.paymentStatus !== "ADVANCE_PAID") {
      return res.status(400).json({
        success: false,
        message: "Please complete the advance payment first.",
      });
    }

    if (request.productionStatus !== "READY_FOR_DELIVERY") {
      return res.status(400).json({
        success: false,
        message: "Final payment is available when your outfit is ready for delivery.",
      });
    }

    if (request.paidBalance) {
      return res.status(400).json({
        success: false,
        message: "The remaining balance has already been paid.",
      });
    }

    const remainingBalance =
      Number(request.quotedPrice) - Number(request.paidAdvance || 0);

    if (remainingBalance <= 0) {
      return res.status(400).json({
        success: false,
        message: "There is no remaining balance to pay.",
      });
    }

    const updatedRequest = await prisma.customDesignRequest.update({
      where: { id },
      data: {
        paidBalance: remainingBalance,
        balancePaymentDate: new Date(),
        paymentStatus: "FULLY_PAID",
      },
      include: {
        savedDesign: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Remaining balance paid successfully!",
      request: updatedRequest,
    });
  } catch (error) {
    console.error("Balance payment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to process remaining balance payment.",
    });
  }
};


module.exports = {
  createCustomDesignRequest,
  getMyCustomDesignRequests,
  getCustomDesignRequestById,
  cancelCustomDesignRequest,
  respondToQuotation,
  simulateAdvancePayment,
  simulateBalancePayment,
};
