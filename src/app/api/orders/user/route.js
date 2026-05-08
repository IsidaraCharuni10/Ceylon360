import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Order from "@/server/models/Order";

export async function GET(req) {
  await connectDB();

  const uid = req.headers.get("x-firebase-uid");

  if (!uid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orders = await Order.find({ firebaseUID: uid })
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json(orders);
}