
const prisma = require("../config/database");

// Get all custom design requests
const getAllCustomDesignRequests = async (req, res) => {
  try {
    const requests = await prisma.customDesignRequest.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        savedDesign: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.status(200).json({
      success: true,
      total: requests.length,
      requests,
    });
  } catch (error) {
    console.error("Get all custom requests error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch custom design requests.",
    });
  }
};

// Approve or reject a custom design request
const updateCustomDesignRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = ["APPROVED", "REJECTED"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Use APPROVED or REJECTED.",
      });
    }

    const existingRequest = await prisma.customDesignRequest.findUnique({
      where: { id },
    });

    if (!existingRequest) {
      return res.status(404).json({
        success: false,
        message: "Custom design request not found.",
      });
    }

    if (existingRequest.status !== "PENDING") {
      return res.status(400).json({
        success: false,
        message: "Only pending requests can be approved or rejected.",
      });
    }

    const updatedRequest = await prisma.customDesignRequest.update({
      where: { id },
      data: { status },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        savedDesign: true,
      },
    });

    res.status(200).json({
      success: true,
      message: `Custom design request ${status.toLowerCase()} successfully.`,
      request: updatedRequest,
    });
  } catch (error) {
    console.error("Update custom request status error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update custom design request.",
    });
  }
};

const sendCustomDesignQuotation = async (req, res) => {
  try {
    const { id } = req.params;
    const { quotedPrice, advanceAmount } = req.body;

    const price = Number(quotedPrice);
    const advance = Number(advanceAmount);

    if (
      !Number.isFinite(price) ||
      !Number.isFinite(advance) ||
      price <= 0 ||
      advance < 0 ||
      advance > price
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid quotation and advance amount.",
      });
    }

    const request = await prisma.customDesignRequest.findUnique({
      where: { id },
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Custom design request not found.",
      });
    }

    if (request.status !== "APPROVED") {
      return res.status(400).json({
        success: false,
        message: "Only approved requests can receive a quotation.",
      });
    }

    const updatedRequest = await prisma.customDesignRequest.update({
      where: { id },
      data: {
        quotedPrice: price,
        advanceAmount: advance,
        quoteStatus: "SENT",
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        savedDesign: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Quotation sent successfully.",
      request: updatedRequest,
    });
  } catch (error) {
    console.error("Send quotation error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to send quotation.",
    });
  }
};

const updateProductionStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { productionStatus, productionNotes } = req.body;

    const allowedStatuses = [
      "DESIGN_APPROVED",
      "MEASUREMENTS_VERIFIED",
      "FABRIC_PREPARATION",
      "CUTTING",
      "STITCHING",
      "QUALITY_CHECKING",
      "READY_FOR_DELIVERY",
      "SHIPPED",
      "DELIVERED",
    ];

    if (!allowedStatuses.includes(productionStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid production status.",
      });
    }

    const request = await prisma.customDesignRequest.findUnique({
      where: { id },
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
        message: "Customer must complete the advance payment first.",
      });
    }

    const updatedRequest = await prisma.customDesignRequest.update({
  where: { id },
  data: {
    productionStatus,
    productionNotes: productionNotes || null,
  },
  include: {
    user: {
      select: { id: true, name: true, email: true },
    },
    savedDesign: true,
  },
});

await prisma.notification.create({
  data: {
    userId: updatedRequest.userId,
    title: "Your Outfit Production Has Been Updated! ✨",
    message: `Your outfit "${updatedRequest.savedDesign.title}" has moved to the stage: ${productionStatus.replace(/_/g, " ")}.${productionNotes ? ` Update: ${productionNotes}` : ""}`,
    type: "PRODUCTION_UPDATE",
  },
});

    return res.status(200).json({
      success: true,
      message: "Production status updated successfully.",
      request: updatedRequest,
    });
  } catch (error) {
    console.error("Production status update error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update production status.",
    });
  }
};

module.exports = {
  getAllCustomDesignRequests,
  updateCustomDesignRequestStatus,
  sendCustomDesignQuotation,
  updateProductionStatus,
};
