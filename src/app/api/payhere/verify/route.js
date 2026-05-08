// src/app/api/payhere/verify/route.js
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Order from "@/server/models/Order";

export async function POST(req) {
  try {
    const body = await req.json();
    const { orderId } = body;

    if (!orderId) {
      return NextResponse.json({ error: "Order ID required" }, { status: 400 });
    }

    await connectDB();

    // Find the order and check payment status
    const order = await Order.findOne({ payhereOrderId: orderId });
    
    if (!order) {
      return NextResponse.json({ 
        success: false, 
        message: "Order not found" 
      }, { status: 404 });
    }

    // Only consider it verified if payment is completed
    const isVerified = order.paymentStatus === "completed";

    return NextResponse.json({ 
      success: isVerified,
      orderId: order.orderId,
      status: order.status,
      paymentStatus: order.paymentStatus,
      verified: isVerified
    });

  } catch (error) {
    console.error("[PayHere] Verify error:", error);
    return NextResponse.json(
      { error: error.message || "Verification failed" },
      { status: 500 }
    );
  }
}