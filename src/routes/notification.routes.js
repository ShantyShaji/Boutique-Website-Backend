
const express = require("express");
const router = express.Router();

const {
  getMyNotifications,
  markNotificationAsRead,
} = require("../controllers/notification.controller");

const authenticateUser = require("../middleware/auth.middleware");

router.get("/", authenticateUser, getMyNotifications);

router.patch("/:id/read", authenticateUser, markNotificationAsRead);

module.exports = router;
