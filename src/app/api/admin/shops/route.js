
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/server/models/User";

export async function GET() {
  try {
    await connectDB();

    const artisans = await User.find({
      role: "artisan",
      registrationStep: "completed",
    }).lean();

    // Ensure artisans is an array
    if (!Array.isArray(artisans)) {
      return NextResponse.json([]);
    }

    const shops = artisans.map((a) => ({
      id: a._id?.toString() || "",
      name: a.artisanShop?.shopName || a.artisanProfile?.fullName || a.name || "Unnamed Shop",
      category: a.artisanShop?.category || a.artisanProfile?.craftType || "Craft",
      location: a.artisanShop?.location || a.artisanProfile?.city || "Sri Lanka",
      description: a.artisanShop?.description || a.artisanProfile?.story || "No description provided",
      status: a.artisanApproved ? "Verified" : "Pending",
      registered: a.createdAt || new Date(),
    }));

    return NextResponse.json(shops);
  } catch (err) {
    console.error("ADMIN SHOPS ERROR:", err);
    return NextResponse.json([]);
  }
}