import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Product from "@/server/models/Product";
import User from "@/server/models/User";

export async function GET() {
  try {
    await connectDB();

    const products = await Product.find({})
      .populate("artisan")
      .lean();

    // Ensure products is an array
    if (!Array.isArray(products)) {
      return NextResponse.json([]);
    }

    const formatted = products.map((p) => ({
      id: p._id?.toString() || "",
      name: p.name || "Unnamed Product",
      shop: p.artisan?.artisanShop?.shopName || p.artisan?.name || "Unknown Shop",
      category: p.category || "Craft",
      price: Number(p.price) || 0,
      stock: Number(p.stock) || 0,
      status: p.status || "Draft",
      description: p.description || "",
      enabled: p.artisan?.artisanApproved === true,
      images: Array.isArray(p.images) ? p.images : [],
    }));

    return NextResponse.json(formatted);
  } catch (err) {
    console.error("ADMIN PRODUCTS ERROR:", err);
    return NextResponse.json([]);
  }
}