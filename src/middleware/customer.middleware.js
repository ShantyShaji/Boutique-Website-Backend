
const requireCustomer = (req, res, next) => {
  if (req.user?.role !== "CUSTOMER") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Customer access only.",
    });
  }

  next();
};

module.exports = requireCustomer;
