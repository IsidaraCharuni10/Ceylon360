// src/app/api/payhere/notify/route.js
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Order from "@/server/models/Order";
import User from "@/server/models/User";
import crypto from "crypto";

export async function POST(req) {
  try {
    // PayHere sends data as application/x-www-form-urlencoded
    const formData = await req.formData();
    const data = Object.fromEntries(formData.entries());

    console.log("[PayHere] Notification received:", {
      order_id: data.order_id,
      payment_id: data.payment_id,
      status_code: data.status_code,
      amount: data.payhere_amount,
      currency: data.payhere_currency,
    });

    // ✅ FIX: Use PAYHERE_MERCHANT_SECRET (matches .env.local), not PAYHERE_APP_SECRET
    const merchantSecret = process.env.PAYHERE_MERCHANT_SECRET;

    if (!merchantSecret) {
      console.error("[PayHere] PAYHERE_MERCHANT_SECRET env var is missing");
      return NextResponse.json({ received: true, error: "Server config error" });
    }

    const receivedHash = data.md5sig;

    // Verify the payment notification signature
    const calculatedHash = crypto
      .createHash("md5")
      .update(
        data.merchant_id +
          data.order_id +
          data.payhere_amount +
          data.payhere_currency +
          data.status_code +
          crypto.createHash("md5").update(merchantSecret).digest("hex").toUpperCase()
      )
      .digest("hex")
      .toUpperCase();

    if (receivedHash !== calculatedHash) {
      console.error("[PayHere] Invalid signature - possible fraud attempt");
      console.error("Received:", receivedHash);
      console.error("Calculated:", calculatedHash);
      // Return 200 to acknowledge receipt, but don't process
      return NextResponse.json({ received: true, verified: false });
    }

    console.log("[PayHere] Signature verified successfully");

    // Status codes: 2=success, 0=pending, -1=cancelled, -2=failed, -3=chargedback
    const statusCode = parseInt(data.status_code);
    const isSuccess = statusCode === 2;
    const isPending = statusCode === 0;
    const isFailed = statusCode < 0;

    const orderId = data.order_id;
    const paymentId = data.payment_id;
    const amount = parseFloat(data.payhere_amount);

    await connectDB();

    // Update already-created PayHere order when available (preferred path).
    let existingOrder = await Order.findOne({ payhereOrderId: orderId });
    if (existingOrder) {
      if (isFailed) {
        existingOrder.paymentStatus = "failed";
        existingOrder.status = "payment_failed";
        if (Array.isArray(existingOrder.timeline)) {
          existingOrder.timeline = existingOrder.timeline.map((step) => ({
            ...step,
            current: step.key === "confirmed",
            done: step.key === "confirmed" ? false : Boolean(step.done),
          }));
        }
        await existingOrder.save();
        return NextResponse.json({ received: true, status: "failed_updated" });
      }

      if (!isSuccess && !isPending) {
        return NextResponse.json({ received: true, status: "ignored" });
      }

      const timeline = [
        {
          key: "confirmed",
          title: "Order Confirmed",
          desc: isSuccess
            ? "Your order has been placed and payment received"
            : "Your order has been placed. Waiting for payment confirmation.",
          date: new Date(),
          done: true,
          current: !isSuccess,
        },
        {
          key: "processing",
          title: "Processing",
          desc: "Artisans are preparing your items",
          current: isSuccess,
        },
        { key: "shipped", title: "Shipped", desc: "Your package is on its way" },
        { key: "delivered", title: "Delivered", desc: "Package delivered to your address" },
      ];

      existingOrder.paymentStatus = isSuccess ? "completed" : "pending";
      existingOrder.status = "confirmed";
      existingOrder.payherePaymentId = paymentId;
      existingOrder.subtotal = Number.isFinite(amount) ? amount : existingOrder.subtotal;
      existingOrder.timeline = timeline;

      // Fill shipping fields from callback if the pre-created record had blanks.
      existingOrder.shipping = {
        ...(existingOrder.shipping || {}),
        fullName:
          existingOrder.shipping?.fullName ||
          `${data.first_name || ""} ${data.last_name || ""}`.trim() ||
          "Customer",
        phone: existingOrder.shipping?.phone || data.phone || "",
        address: existingOrder.shipping?.address || data.address || "",
        city: existingOrder.shipping?.city || data.city || "",
        email: existingOrder.shipping?.email || data.email || "",
      };

      await existingOrder.save();
      console.log("[PayHere] Existing order updated:", existingOrder.orderId);
      return NextResponse.json({ received: true, verified: isSuccess, updated: true });
    }

    // Extract custom data passed from create-order
    const firebaseUID = data.custom_1;
    let items = [];
    try {
      items = JSON.parse(data.custom_2 || "[]");
    } catch (e) {
      console.error("[PayHere] Failed to parse items from custom_2:", e);
    }

    if (!isSuccess && !isPending) {
      console.log("[PayHere] Payment not successful. Status code:", statusCode);
      return NextResponse.json({ received: true, status: "failed" });
    }

    if (!firebaseUID) {
      console.error("[PayHere] Missing firebaseUID in custom_1");
      return NextResponse.json({ error: "Missing custom data" }, { status: 400 });
    }

    // Find the customer
    const customer = await User.findOne({ firebaseUID });
    if (!customer) {
      console.error("[PayHere] Customer not found:", firebaseUID);
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    // Build shipping info from PayHere POST params
    const shipping = {
      fullName: `${data.first_name || ""} ${data.last_name || ""}`.trim() || "Customer",
      phone: data.phone || "",
      address: data.address || "",
      city: data.city || "",
      district: "",
      postalCode: "",
      email: data.email || "",
    };

    // Build order timeline
    const timeline = [
      {
        key: "confirmed",
        title: isSuccess ? "Order Confirmed" : "Payment Pending",
        desc: isSuccess
          ? "Your order has been placed and payment received"
          : "Your order is placed. Waiting for payment confirmation.",
        date: new Date(),
        done: true,
        current: !isSuccess,
      },
      {
        key: "processing",
        title: "Processing",
        desc: "Artisans are preparing your items",
        current: isSuccess,
      },
      { key: "shipped", title: "Shipped", desc: "Your package is on its way" },
      { key: "delivered", title: "Delivered", desc: "Package delivered to your address" },
    ];

    // Generate a human-readable order ID
    const generateOrderId = () => "CBL" + Math.floor(100000 + Math.random() * 900000);

    const order = await Order.create({
      orderId: generateOrderId(),
      firebaseUID,
      shipping,
      items,
      subtotal: amount,
      paymentMethod: "payhere",
      paymentStatus: isSuccess ? "completed" : "pending",
      payhereOrderId: orderId,
      payherePaymentId: paymentId,
      status: "confirmed",
      timeline,
    });

    console.log("[PayHere] Order saved:", order.orderId, "| Status:", order.status);

    return NextResponse.json({ received: true, verified: true });
  } catch (error) {
    console.error("[PayHere] Notification error:", error);
    // Always return 200 to acknowledge receipt to PayHere
    return NextResponse.json({ received: true, error: error.message });
  }
}
