// src/app/api/payhere/create-order/route.js
import { NextResponse } from "next/server";
import crypto from "crypto";
import { connectDB } from "@/lib/db";
import Order from "@/server/models/Order";
import User from "@/server/models/User";

function generateOrderId() {
  return "CBL" + Math.floor(100000 + Math.random() * 900000);
}

export async function POST(req) {
  try {
    console.log("[PayHere] Starting create-order API");

    const body = await req.json();

    // ✅ FIX: Match the exact fields the frontend sends
    const {
      orderId,      // was: order_id  — frontend sends orderId
      subtotal,     // was: amount    — frontend sends subtotal
      items,
      shipping,     // frontend sends a shipping object, not flat fields
      firebaseUID,
    } = body;

    const merchant_id = process.env.PAYHERE_MERCHANT_ID;
    const merchant_secret = process.env.PAYHERE_MERCHANT_SECRET; // .env.local uses PAYHERE_MERCHANT_SECRET

    if (!merchant_id || !merchant_secret) {
      console.error("[PayHere] Missing merchant env vars");
      return NextResponse.json(
        { error: "Missing merchant config" },
        { status: 500 }
      );
    }

    if (!orderId || !subtotal) {
      console.error("[PayHere] Missing orderId or subtotal:", { orderId, subtotal });
      return NextResponse.json(
        { error: "Missing order data" },
        { status: 400 }
      );
    }

    if (!firebaseUID) {
      return NextResponse.json({ error: "Missing customer identity" }, { status: 400 });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    const missingArtisan = items.find((item) => !item.artisanId);
    if (missingArtisan) {
      return NextResponse.json(
        { error: "Some items are missing artisan information." },
        { status: 400 }
      );
    }

    await connectDB();

    const customer = await User.findOne({ firebaseUID });
    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    const orderItems = items.map((i) => ({
      id: i.id,
      name: i.name,
      price: Number(i.price) || 0,
      qty: Number(i.qty) || 1,
      image: i.image || "",
      artisan: i.artisan || "",
      artisanId: i.artisanId,
    }));

    const orderTimeline = [
      {
        key: "confirmed",
        title: "Order Confirmed",
        desc: "Your order has been placed. Waiting for payment confirmation.",
        date: new Date(),
        done: true,
        current: true,
      },
      {
        key: "processing",
        title: "Processing",
        desc: "Artisans are preparing your items",
        current: false,
      },
      { key: "shipped", title: "Shipped", desc: "Your package is on its way" },
      { key: "delivered", title: "Delivered", desc: "Package delivered to your address" },
    ];

    // Persist a pending order before redirecting to PayHere so items are never lost.
    const existingOrder = await Order.findOne({ payhereOrderId: orderId });
    if (existingOrder) {
      existingOrder.firebaseUID = firebaseUID;
      existingOrder.shipping = shipping || {};
      existingOrder.items = orderItems;
      existingOrder.subtotal = Number(subtotal) || 0;
      existingOrder.paymentMethod = "payhere";
      existingOrder.paymentStatus = "pending";
      existingOrder.status = "confirmed";
      existingOrder.timeline = orderTimeline;
      await existingOrder.save();
    } else {
      await Order.create({
        orderId: generateOrderId(),
        firebaseUID,
        shipping: shipping || {},
        items: orderItems,
        subtotal: Number(subtotal) || 0,
        paymentMethod: "payhere",
        paymentStatus: "pending",
        payhereOrderId: orderId,
        status: "confirmed",
        timeline: orderTimeline,
      });
    }

    const currency = "LKR";

    // IMPORTANT — format amount to 2 decimal places, no commas
    const formattedAmount = Number(subtotal).toFixed(2).replace(",", ".");

    // Generate hash: MD5(merchant_id + order_id + amount + currency + MD5(secret).toUpperCase())
    const secretHash = crypto
      .createHash("md5")
      .update(merchant_secret)
      .digest("hex")
      .toUpperCase();

    const hash = crypto
      .createHash("md5")
      .update(merchant_id + orderId + formattedAmount + currency + secretHash)
      .digest("hex")
      .toUpperCase();

    console.log("[PayHere] Hash generated successfully");

    // Parse shipping fields from the shipping object
    const nameParts = (shipping?.fullName || "Customer").trim().split(" ");
    const first_name = nameParts[0] || "Customer";
    const last_name = nameParts.slice(1).join(" ") || "";

    // Build a descriptive items string
    const itemsDescription =
      Array.isArray(items) && items.length > 0
        ? items.map((i) => i.name || "Item").join(", ").slice(0, 250)
        : "Ceylon360 Crafts Order";

    // ✅ FIX: Wrap the payment data under a `payment` key so the frontend can use data.payment
    const payment = {
      sandbox: process.env.PAYHERE_SANDBOX === "true",
      merchant_id,
      return_url: process.env.PAYHERE_RETURN_URL,
      cancel_url: process.env.PAYHERE_CANCEL_URL,
      notify_url: process.env.PAYHERE_NOTIFY_URL,

      order_id: orderId,
      items: itemsDescription,
      currency,
      amount: formattedAmount,
      hash,

      first_name,
      last_name,
      email: shipping?.email || "",
      phone: shipping?.phone || "",
      address: shipping?.address || "",
      city: shipping?.city || "",
      country: "Sri Lanka",

      // Keep lightweight custom fields for compatibility; DB now holds full order payload.
      custom_1: firebaseUID || "",
      custom_2: JSON.stringify(
        Array.isArray(items)
          ? items.map((i) => ({
              id: i.id,
              name: i.name,
              price: i.price,
              qty: i.qty,
              image: i.image || "",
              artisan: i.artisan || "",
              artisanId: i.artisanId || null,
            }))
          : []
      ).slice(0, 255), // PayHere custom_2 max 255 chars
    };

    return NextResponse.json({
      success: true,
      orderId,
      payment, // ✅ Frontend accesses data.payment
    });
  } catch (err) {
    console.error("[PayHere] create-order error:", err);
    return NextResponse.json(
      { error: "Unable to initialize payment" },
      { status: 500 }
    );
  }
}
