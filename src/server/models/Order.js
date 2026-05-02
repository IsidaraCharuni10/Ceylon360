// src/server/models/Order.js
import mongoose from "mongoose";

const OrderItemSchema = new mongoose.Schema(
  {
    id: String,
    name: String,
    price: Number,
    image: String,
    artisan: String,
    artisanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    qty: Number,
  },
  { _id: false }
);

const TimelineSchema = new mongoose.Schema(
  {
    key: String,
    title: String,
    desc: String,
    date: Date,
    done: Boolean,
    current: Boolean,
  },
  { _id: false }
);

const OrderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true },
    firebaseUID: { type: String, required: true, index: true },
    shipping: Object,
    items: [OrderItemSchema],
    subtotal: Number,
    paymentMethod: String,
    paymentStatus: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "pending",
    },
    status: {
      type: String,
      enum: ["payment_failed", "confirmed", "processing", "shipped", "delivered", "cancelled"],
      default: "confirmed",
    },
    // PayPal fields (keep for backward compatibility)
    paypalOrderId: String,
    // PayHere fields
    payhereOrderId: String,
    payherePaymentId: String,
    timeline: [TimelineSchema],
  },
  { timestamps: true }
);

export default mongoose.models.Order ||
  mongoose.model("Order", OrderSchema);