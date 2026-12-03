
const prisma = require("../config/database");
const { Prisma } = require("@prisma/client");

// CREATE ORDER FROM CART
const createOrder = async (req, res) => {
  try {
    const userId = req.user.userId;

    const {
      shippingAddress,
      paymentMethod,
      notes,
    } = req.body;

    // Validate shipping address
    if (
      !shippingAddress ||
      typeof shippingAddress !== "object" ||
      Array.isArray(shippingAddress) ||
      !shippingAddress.fullName ||
      !shippingAddress.phone ||
      !shippingAddress.address ||
      !shippingAddress.city ||
      !shippingAddress.state ||
      !shippingAddress.pincode
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a complete shipping address.",
      });
    }

    // Validate payment method
    if (
      paymentMethod &&
      !["COD", "ONLINE"].includes(paymentMethod)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method.",
      });
    }

    const order = await prisma.$transaction(async (tx) => {
      // Get customer's cart
      const cart = await tx.cart.findUnique({
        where: { userId },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });

      if (!cart || cart.items.length === 0) {
        throw new Error("Your cart is empty.");
      }

      let subtotal = new Prisma.Decimal(0);

      // Validate products and calculate total
      for (const item of cart.items) {
        const product = item.product;

        if (!product.isActive) {
          throw new Error(
            `${product.name} is no longer available.`
          );
        }

        if (product.stock < item.quantity) {
          throw new Error(
            `Insufficient stock for ${product.name}.`
          );
        }

        subtotal = subtotal.plus(
          new Prisma.Decimal(product.price).mul(item.quantity)
        );
      }

      const shippingFee = new Prisma.Decimal(0);
      const total = subtotal.plus(shippingFee);

      // Create order number
      const orderNumber =
        `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

      // Create order and save product snapshots
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          userId,
          subtotal,
          shippingFee,
          total,
          shippingAddress,
          paymentMethod: paymentMethod || "COD",
          paymentStatus: "PENDING",
          status: "PENDING",
          notes: notes || null,

          items: {
            create: cart.items.map((item) => ({
              productId: item.productId,
              productName: item.product.name,
              productImage: item.product.images[0] || null,
              price: item.product.price,
              quantity: item.quantity,
              selectedSize: item.selectedSize,
              selectedColor: item.selectedColor,
            })),
          },
        },
        include: {
          items: true,
        },
      });

      // Reduce stock safely
      for (const item of cart.items) {
        const updated = await tx.product.updateMany({
          where: {
            id: item.productId,
            isActive: true,
            stock: { gte: item.quantity },
          },
          data: {
            stock: { decrement: item.quantity },
          },
        });

        if (updated.count !== 1) {
          throw new Error(
            `Stock changed while placing your order for ${item.product.name}. Please try again.`
          );
        }
      }

      // Clear cart after successful order
      await tx.cartItem.deleteMany({
        where: {
          cartId: cart.id,
        },
      });

      return newOrder;
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      order,
    });

  } catch (error) {
    console.error("Create order error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to place order.",
    });
  }
};


// GET ALL ORDERS FOR LOGGED-IN CUSTOMER
const getMyOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: {
        userId: req.user.userId,
      },
      include: {
        items: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      total: orders.length,
      orders,
    });

  } catch (error) {
    console.error("Get orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve orders.",
    });
  }
};


// GET SINGLE ORDER
const getOrderById = async (req, res) => {
  try {
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId: req.user.userId,
      },
      include: {
        items: true,
      },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });

  } catch (error) {
    console.error("Get order details error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve order details.",
    });
  }
};


// DUMMY FULL ORDER PAYMENT
const simulateOrderPayment = async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const userId = req.user.userId;

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId,
      },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (order.paymentMethod !== "ONLINE") {
      return res.status(400).json({
        success: false,
        message: "Online payment is not available for this order.",
      });
    }

    if (order.paymentStatus === "PAID") {
      return res.status(400).json({
        success: false,
        message: "This order has already been paid.",
      });
    }

    if (order.paymentStatus !== "PENDING") {
      return res.status(400).json({
        success: false,
        message: "This order cannot be paid in its current status.",
      });
    }

    const updated = await prisma.order.updateMany({
      where: {
        id: orderId,
        userId,
        paymentMethod: "ONLINE",
        paymentStatus: "PENDING",
      },
      data: {
        paymentStatus: "PAID",
      },
    });

    if (updated.count !== 1) {
      return res.status(400).json({
        success: false,
        message: "Payment could not be completed. Please refresh and try again.",
      });
    }

    const updatedOrder = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    return res.status(200).json({
      success: true,
      message: "Payment completed successfully!",
      order: updatedOrder,
    });

  } catch (error) {
    console.error("Order payment error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process payment.",
    });
  }
};


module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  simulateOrderPayment,
};
