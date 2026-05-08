import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Product from "@/server/models/Product";
import mongoose from "mongoose";

export async function GET(req, context) {
  try {
    await connectDB();

    // ✅ IMPORTANT FIX
    const { id } = await context.params;

    // 🛡️ prevent CastError
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid product ID" },
        { status: 400 }
      );
    }

    const product = await Product.findById(id).lean();

    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(product);
  } catch (err) {
    console.error("GET PRODUCT ERROR:", err);
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}