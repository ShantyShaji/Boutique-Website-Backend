
const express = require("express");
const router = express.Router();

const authenticateUser = require("../middleware/auth.middleware");
const authorizeAdmin = require("../middleware/admin.middleware");

const {
  getAllCustomers,
} = require("../controllers/admin-customer.controller");

router.use(authenticateUser);
router.use(authorizeAdmin);

router.get("/", getAllCustomers);

module.exports = router;
