// src/app/api/orders/route.js
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Order from "@/server/models/Order";
import User from "@/server/models/User";

function generateOrderId() {
  return "CBL" + Math.floor(100000 + Math.random() * 900000);
}

export async function POST(req) {
  try {
    await connectDB();

    const {
      firebaseUID,
      shipping,
      items,
      subtotal,
      paymentMethod,
      paymentStatus = "completed",
      paypalOrderId,
      status = "confirmed",
      timeline,
    } = await req.json();

    if (!firebaseUID) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "Cart empty" }, { status: 400 });
    }

    // Check that every item has an artisanId
    const missingArtisan = items.find(item => !item.artisanId);
    if (missingArtisan) {
      return NextResponse.json(
        { error: "Some items are missing artisan information." },
        { status: 400 }
      );
    }

    // Find the customer in MongoDB to get their _id
    const customer = await User.findOne({ firebaseUID });
    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    // Enhance items with artisan information (already present)
    const enhancedItems = await Promise.all(
      items.map(async (item) => {
        return {
          ...item,
          artisanId: item.artisanId || null,
        };
      })
    );

    const validItems = enhancedItems.filter(item => item.artisanId);
    if (validItems.length === 0) {
      return NextResponse.json({ error: "No valid artisan items" }, { status: 400 });
    }

    // Default timeline if not provided
    const orderTimeline = timeline || [
      {
        key: status === "payment_failed" ? "payment_failed" : "confirmed",
        title: status === "payment_failed" ? "Payment Failed" : "Order Confirmed",
        desc: status === "payment_failed" 
          ? "Payment processing failed. Please try again." 
          : "Your order has been placed successfully",
        date: new Date(),
        done: status !== "payment_failed",
        current: status === "payment_failed",
      },
      {
        key: "processing",
        title: "Processing",
        desc: "Artisans are preparing your items",
        current: status === "confirmed",
      },
      {
        key: "shipped",
        title: "Shipped",
        desc: "Your package is on its way",
      },
      {
        key: "delivered",
        title: "Delivered",
        desc: "Package delivered to your address",
      },
    ];

    const order = await Order.create({
      orderId: generateOrderId(),
      firebaseUID,
      shipping,
      items: validItems,
      subtotal,
      paymentMethod,
      paymentStatus,
      paypalOrderId: paypalOrderId || null,
      status,
      timeline: orderTimeline,
    });

    return NextResponse.json(order);

  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}