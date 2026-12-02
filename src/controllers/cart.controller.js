
const prisma = require("../config/database");

const getCart = async (req, res) => {
  try {
    const cart = await prisma.cart.findUnique({
      where: { userId: req.user.userId },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                price: true,
                images: true,
                stock: true,
                isActive: true,
              },
            },
          },
        },
      },
    });

    return res.status(200).json({
      success: true,
      cart: cart || { items: [] },
    });
  } catch (error) {
    console.error("Get cart error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve cart.",
    });
  }
};

const addToCart = async (req, res) => {
  try {
    const { productId, quantity, selectedSize, selectedColor } = req.body;

    const parsedProductId = Number(productId);
    const parsedQuantity = Number(quantity ?? 1);

    if (
      !Number.isInteger(parsedProductId) ||
      parsedProductId <= 0 ||
      !Number.isInteger(parsedQuantity) ||
      parsedQuantity < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid product ID and quantity are required.",
      });
    }

    const product = await prisma.product.findFirst({
      where: {
        id: parsedProductId,
        isActive: true,
      },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    if (parsedQuantity > product.stock) {
      return res.status(400).json({
        success: false,
        message: "Requested quantity exceeds available stock.",
      });
    }

    if (product.sizes.length && !product.sizes.includes(selectedSize)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid product size.",
      });
    }

    if (product.colors.length && !product.colors.includes(selectedColor)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid product colour.",
      });
    }

    const size = selectedSize || null;
    const color = selectedColor || null;
    const variantKey = `${size || ""}::${color || ""}`;

    const result = await prisma.$transaction(async (tx) => {
      const cart = await tx.cart.upsert({
        where: { userId: req.user.userId },
        update: {},
        create: { userId: req.user.userId },
      });

      const existingItem = await tx.cartItem.findUnique({
        where: {
          cartId_productId_variantKey: {
            cartId: cart.id,
            productId: product.id,
            variantKey,
          },
        },
      });

      const newQuantity = existingItem
        ? existingItem.quantity + parsedQuantity
        : parsedQuantity;

      if (newQuantity > product.stock) {
        throw new Error("CART_STOCK_LIMIT");
      }

      if (existingItem) {
        return tx.cartItem.update({
          where: { id: existingItem.id },
          data: { quantity: newQuantity },
        });
      }

      return tx.cartItem.create({
        data: {
          cartId: cart.id,
          productId: product.id,
          quantity: parsedQuantity,
          selectedSize: size,
          selectedColor: color,
          variantKey,
        },
      });
    });

    return res.status(201).json({
      success: true,
      message: "Product added to cart.",
      item: result,
    });
  } catch (error) {
    if (error.message === "CART_STOCK_LIMIT") {
      return res.status(400).json({
        success: false,
        message: "The requested quantity exceeds available stock.",
      });
    }

    console.error("Add to cart error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to add product to cart.",
    });
  }
};

const updateCartItem = async (req, res) => {
  try {
    const itemId = Number(req.params.itemId);
    const quantity = Number(req.body.quantity);

    if (
      !Number.isInteger(itemId) ||
      itemId <= 0 ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid item ID and quantity are required.",
      });
    }

    const item = await prisma.cartItem.findFirst({
      where: {
        id: itemId,
        cart: { userId: req.user.userId },
      },
      include: { product: true },
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found.",
      });
    }

    if (!item.product.isActive || quantity > item.product.stock) {
      return res.status(400).json({
        success: false,
        message: "Requested quantity is not available.",
      });
    }

    const updatedItem = await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
    });

    return res.status(200).json({
      success: true,
      message: "Cart quantity updated.",
      item: updatedItem,
    });
  } catch (error) {
    console.error("Update cart error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update cart.",
    });
  }
};

const removeCartItem = async (req, res) => {
  try {
    const itemId = Number(req.params.itemId);

    if (!Number.isInteger(itemId) || itemId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid cart item ID.",
      });
    }

    const item = await prisma.cartItem.findFirst({
      where: {
        id: itemId,
        cart: { userId: req.user.userId },
      },
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found.",
      });
    }

    await prisma.cartItem.delete({
      where: { id: itemId },
    });

    return res.status(200).json({
      success: true,
      message: "Product removed from cart.",
    });
  } catch (error) {
    console.error("Remove cart item error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to remove product.",
    });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
};
