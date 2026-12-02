
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true
}));

app.use(express.json({ limit: "8mb" }));
app.use("/api/test", require("./routes/test.routes"));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Boutique backend is running!"
  });
});

const savedDesignRoutes = require("./routes/saved-design.routes");
const customDesignRequestRoutes = require("./routes/custom-design-request.routes");
const adminCustomDesignRoutes = require("./routes/admin-custom-design.routes");
const notificationRoutes = require("./routes/notification.routes");

const PORT = process.env.PORT || 5000;

app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/categories", require("./routes/category.routes"));
app.use("/api/products", require("./routes/product.routes"));
app.use("/api/upload", require("./routes/upload.routes"));
app.use("/api/cart", require("./routes/cart.routes"));
app.use("/api/orders", require("./routes/order.routes"));
app.use("/api/admin/orders", require("./routes/admin-order.routes"));
app.use("/api/admin/customers", require("./routes/admin-customer.routes"));
app.use("/api/ai-designer", require("./routes/ai-designer.routes"));
app.use("/api/saved-designs", savedDesignRoutes);
app.use("/api/custom-design-requests", customDesignRequestRoutes);
app.use("/api/admin/custom-design-requests", adminCustomDesignRoutes);
app.use("/api/notifications", notificationRoutes);

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
