import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Product from "@/server/models/Product";
import User from "@/server/models/User";

export async function GET(req) {
  try {
    await connectDB();

    // Check if filtering by artisan
    const { searchParams } = new URL(req.url);
    const artisanId = searchParams.get("artisanId");

    let query = { status: "Published" };
    
    if (artisanId) {
      query.artisan = artisanId;
    }

    const products = await Product.find(query)
      .populate({
        path: "artisan",
        match: {
          role: "artisan",
          artisanApproved: true,
        },
        select: "name artisanProfile artisanShop",
      })
      .lean();

    // Filter out products where artisan didn't match
    const filtered = products.filter((p) => p.artisan);

    return NextResponse.json(filtered);
  } catch (err) {
    console.error("PUBLIC PRODUCTS ERROR:", err);
    return NextResponse.json([]);
  }
}