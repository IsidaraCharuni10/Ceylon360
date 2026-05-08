 
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Order from "@/server/models/Order";
import User from "@/server/models/User";

export async function PATCH(req, { params }) {
  try {
    await connectDB();
    
    const { orderId } = await params;
    const { status } = await req.json();

    // Find order by orderId (not _id)
    const order = await Order.findOne({ orderId });
    
    if (!order) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      );
    }

    // Update timeline based on status
    if (order.timeline && Array.isArray(order.timeline)) {
      order.timeline = order.timeline.map(t => {
        if (t.key === status.toLowerCase()) {
          return { ...t, current: true, done: true, date: new Date() };
        }
        if (t.key === "processing" && status === "Processing") {
          return { ...t, current: true, done: true, date: new Date() };
        }
        if (t.key === "shipped" && status === "Shipped") {
          return { ...t, current: true, done: true, date: new Date() };
        }
        if (t.key === "delivered" && status === "Delivered") {
          return { ...t, current: true, done: true, date: new Date() };
        }
        if (t.key === "cancelled" && status === "Cancelled") {
          return { ...t, current: true, done: true, date: new Date() };
        }
        return { ...t, current: false };
      });
    }

    await order.save();

    return NextResponse.json({ success: true });

  } catch (err) {
    console.error("ORDER UPDATE ERROR:", err);
    return NextResponse.json(
      { error: "Failed to update order" },
      { status: 500 }
    );
  }
}

export async function GET(req, { params }) {
  try {
    await connectDB();
    
    const { orderId } = await params;

    const order = await Order.findOne({ orderId }).lean();
    
    if (!order) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(order);

  } catch (err) {
    console.error("ORDER FETCH ERROR:", err);
    return NextResponse.json(
      { error: "Failed to fetch order" },
      { status: 500 }
    );
  }
}