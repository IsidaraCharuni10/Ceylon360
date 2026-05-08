import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";

import Order from "@/server/models/Order";
import Product from "@/server/models/Product";
import User from "@/server/models/User";

export async function GET(req) {
    try {
        await connectDB();

        const url = new URL(req.url);
        const firebaseUID = url.searchParams.get("firebaseUID");

        if (!firebaseUID) {
            return NextResponse.json({ error: "Missing firebaseUID" }, { status: 400 });
        }

        const artisan = await User.findOne({ firebaseUID }).lean();
        if (!artisan || artisan.role !== "artisan") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const artisanId = artisan._id.toString();

        // Fetch all orders that contain items from this artisan
        const orders = await Order.find({ "items.artisanId": artisanId }).lean();

        // Fetch products belonging to this artisan
        const products = await Product.find({ artisanId }).lean();

        /* ===================== */
        /* TOTAL REVENUE */
        /* ===================== */

        let totalRevenue = 0;
        orders.forEach(order => {
            const artisanItems = order.items.filter(item => item.artisanId === artisanId);
            const orderRevenue = artisanItems.reduce((sum, item) => sum + (item.price * item.qty), 0);
            totalRevenue += orderRevenue;
        });

        /* ===================== */
        /* ORDERS COUNT */
        /* ===================== */

        const totalOrders = orders.length;

        /* ===================== */
        /* PRODUCTS COUNT */
        /* ===================== */

        const totalProducts = products.length;

        /* ===================== */
        /* REVENUE BY MONTH */
        /* ===================== */

        const revenueMap = {};

        orders.forEach((o) => {
            const month = new Date(o.createdAt).toLocaleString("en", {
                month: "short",
            });

            const artisanItems = o.items.filter(item => item.artisanId === artisanId);
            const orderRevenue = artisanItems.reduce((sum, item) => sum + (item.price * item.qty), 0);

            revenueMap[month] = (revenueMap[month] || 0) + orderRevenue;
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
            else if (step.key === "cancelled") statusCount.Cancelled++;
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
            totalProducts,
            revenueData,
            orderStatusData,
            categoryData,
            orders, // Return raw orders for the frontend to do further time-range processing if needed
        });

    } catch (err) {
        console.error(err);

        return NextResponse.json(
            { error: "Analytics failed" },
            { status: 500 }
        );
    }
}
