import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Order from "@/server/models/Order";
import User from "@/server/models/User";

export async function GET(req) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const artisanId = searchParams.get("artisanId");

    let orders = [];

    if (artisanId) {
      orders = await Order.find({
        "items.artisanId": artisanId,
      })
        .sort({ createdAt: -1 })
        .lean();
    } else {
      orders = await Order.find({})
        .sort({ createdAt: -1 })
        .lean();
    }

    // Ensure orders is an array (it always is from mongoose)
    if (!Array.isArray(orders)) {
      orders = [];
    }

    // Get all users for mapping
    const users = await User.find({}).lean();
    const userMap = {};
    users.forEach(user => {
      userMap[user.firebaseUID] = user;
    });

    const formatted = orders.map((o) => {
      let status = "Pending";
      if (o.timeline && Array.isArray(o.timeline)) {
        const currentStep = o.timeline.find((t) => t?.current);
        if (currentStep?.key === "processing") status = "Processing";
        else if (currentStep?.key === "shipped") status = "Shipped";
        else if (o.timeline.find((t) => t?.key === "delivered" && t?.done))
          status = "Delivered";
        else if (o.timeline.find((t) => t?.key === "cancelled" && t?.done))
          status = "Cancelled";
      }

      const customer = userMap[o.firebaseUID] || {};

      return {
        id: o.orderId || o._id?.toString() || "",
        orderId: o.orderId,
        customer: o.shipping?.fullName || customer.name || "Customer",
        email: o.shipping?.email || customer.email || "",
        total: Number(o.subtotal) || 0,
        payment: o.paymentMethod === "cod" ? "COD" : "Paid",
        status,
        date: o.createdAt
          ? new Date(o.createdAt).toLocaleDateString("en-LK", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
          : "",
        items: Array.isArray(o.items) ? o.items : [],
        shipping: o.shipping || {},
        paymentMethod: o.paymentMethod,
        createdAt: o.createdAt,
      };
    });

    return NextResponse.json(formatted);
  } catch (error) {
    console.error("ADMIN ORDERS ERROR:", error);
    return NextResponse.json([]);
  }
}