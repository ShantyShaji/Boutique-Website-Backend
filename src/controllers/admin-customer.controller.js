
const prisma = require("../config/database");

// GET ALL CUSTOMERS
const getAllCustomers = async (req, res) => {
  try {
    const { search } = req.query;

    const customers = await prisma.user.findMany({
      where: {
        role: "CUSTOMER",
        ...(search
          ? {
              OR: [
                {
                  name: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
                {
                  email: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              ],
            }
          : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        _count: {
          select: {
            orders: true,
          },
        },
        orders: {
          where: {
            paymentStatus: "PAID",
          },
          select: {
            total: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const formattedCustomers = customers.map((customer) => {
      const totalSpent = customer.orders.reduce(
        (total, order) => total + Number(order.total),
        0
      );

      return {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        createdAt: customer.createdAt,
        totalOrders: customer._count.orders,
        totalSpent,
      };
    });

    return res.status(200).json({
      success: true,
      total: formattedCustomers.length,
      customers: formattedCustomers,
    });
  } catch (error) {
    console.error("Get customers error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve customers",
    });
  }
};

module.exports = {
  getAllCustomers,
};
