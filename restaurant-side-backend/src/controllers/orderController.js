const Customer = require("../models/table");

/* =========================================================
   RESTAURANT SIDE: GET ALL ORDERS
   GET /api/orders/:username?status=pending
========================================================= */
exports.getRestaurantOrders = async (req, res) => {
  try {
    const { username } = req.params;
    const { status } = req.query;

    if (!username) {
      return res.status(400).json({ msg: "username is required" });
    }

    // ✅ FIXED: use username (not restaurantId)
    const filter = { username };
    if (status && status !== "all") {
      filter.status = status;
    }

    const orders = await Customer.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    return res.json({
      success: true,
      orders,
    });
  } catch (err) {
    console.error("getRestaurantOrders error:", err);
    return res.status(500).json({
      success: false,
      msg: "Server error",
    });
  }
};

/* =========================================================
   RESTAURANT SIDE: UPDATE ORDER STATUS
   PATCH /api/orders/:username/:orderId/status
========================================================= */
exports.updateOrderStatus = async (req, res) => {
  try {
    const { username, orderId } = req.params;
    const { status } = req.body;

    const validStatuses = ["pending", "preparing", "ready", "completed"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ msg: "Invalid status" });
    }

    // ✅ FIXED: use username instead of restaurantId
    const order = await Customer.findOne({
      _id: orderId,
      username,
    });

    if (!order) {
      return res.status(404).json({ msg: "Order not found" });
    }

    order.status = status;
    await order.save({ validateBeforeSave: false });

    // 🔴 REAL-TIME UPDATE (USERNAME ROOM)
    const io = req.app.get("io");
    if (io) {
      io.to(String(username)).emit("order-status-updated", order);
    }

    return res.json({
      success: true,
      msg: "Status updated",
      order,
    });
  } catch (err) {
    console.error("updateOrderStatus error:", err);
    return res.status(500).json({
      success: false,
      msg: "Server error",
    });
  }
};
