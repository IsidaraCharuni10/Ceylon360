// src/app/api/artisans/route.js
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/server/models/User";

export async function GET() {
  try {
    await connectDB();

    const artisans = await User.find({
      role: "artisan",
      artisanApproved: true,
      registrationStep: "completed",
    })
      .select("name artisanProfile artisanShop createdAt")
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    return NextResponse.json(artisans);
  } catch (err) {
    console.error("ARTISANS FETCH ERROR:", err);
    return NextResponse.json([]);
  }
}