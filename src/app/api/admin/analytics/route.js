import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";

import Order from "@/server/models/Order";
import User from "@/server/models/User";
import Product from "@/server/models/Product";

export async function GET() {
  try {
    await connectDB();

    const orders = await Order.find({}).lean();
    const users = await User.find({}).lean();
    const products = await Product.find({}).lean();

    /* ===================== */
    /* TOTAL REVENUE */
    /* ===================== */

    const totalRevenue = orders.reduce(
      (sum, o) => sum + (o.subtotal || 0),
      0
    );

    /* ===================== */
    /* ORDERS COUNT */
    /* ===================== */

    const totalOrders = orders.length;

    /* ===================== */
    /* USERS COUNT */
    /* ===================== */

    const totalUsers = users.length;

    /* ===================== */
    /* ARTISAN SHOPS */
    /* ===================== */

    const artisanShops = users.filter(
      (u) => u.role === "artisan" && u.artisanApproved
    ).length;

    /* ===================== */
    /* REVENUE BY MONTH */
    /* ===================== */

    const revenueMap = {};

    orders.forEach((o) => {
      const month = new Date(o.createdAt).toLocaleString("en", {
        month: "short",
      });

      revenueMap[month] =
        (revenueMap[month] || 0) + (o.subtotal || 0);
    });

    const revenueData = Object.entries(revenueMap).map(
      ([month, revenue]) => ({
        month,
        revenue,
      })
    );

    /* ===================== */
    /* ORDER STATUS */
    /* ===================== */

    const statusCount = {
      Pending: 0,
      Processing: 0,
      Shipped: 0,
      Delivered: 0,
      Cancelled: 0,
    };

    orders.forEach((o) => {
      const step = o.timeline?.find((t) => t.current);

      if (!step) statusCount.Pending++;
      else if (step.key === "processing") statusCount.Processing++;
      else if (step.key === "shipped") statusCount.Shipped++;
      else if (step.key === "delivered") statusCount.Delivered++;
    });

    const orderStatusData = Object.entries(statusCount).map(
      ([name, value]) => ({ name, value })
    );

    /* ===================== */
    /* CATEGORY COUNT */
    /* ===================== */

    const categoryMap = {};

    products.forEach((p) => {
      if (!p.category) return;

      categoryMap[p.category] =
        (categoryMap[p.category] || 0) + 1;
    });

    const categoryData = Object.entries(categoryMap).map(
      ([name, value]) => ({ name, value })
    );

    return NextResponse.json({
      totalRevenue,
      totalOrders,
      totalUsers,
      artisanShops,
      revenueData,
      orderStatusData,
      categoryData,
    });

  } catch (err) {
    console.error(err);

    return NextResponse.json(
      { error: "Analytics failed" },
      { status: 500 }
    );
  }
}