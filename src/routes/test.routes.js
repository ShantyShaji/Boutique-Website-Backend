
const express = require("express");
const router = express.Router();

const prisma = require("../config/database");

router.get("/db", async (req, res) => {
  try {
    await prisma.$connect();

    const users = await prisma.user.count();

    res.json({
      success: true,
      message: "PostgreSQL connected successfully!",
      totalUsers: users,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

module.exports = router;
