
const express = require("express");
const router = express.Router();

const authenticateUser = require("../middleware/auth.middleware");

const {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
} = require("../controllers/cart.controller");

router.use(authenticateUser);

router.get("/", getCart);
router.post("/items", addToCart);
router.put("/items/:itemId", updateCartItem);
router.delete("/items/:itemId", removeCartItem);

module.exports = router;
