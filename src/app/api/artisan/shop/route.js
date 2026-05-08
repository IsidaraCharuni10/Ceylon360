import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/server/models/User";

/* ================= GET SHOP ================= */

export async function GET(req) {
  try {
    await connectDB();

    const uid = req.headers.get("x-firebase-uid");

    if (!uid) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await User.findOne({ firebaseUID: uid }).lean();

    if (!user || user.role !== "artisan") {
      return NextResponse.json({ error: "Not artisan" }, { status: 403 });
    }

    // 🔥 if artisanShop empty, fallback to artisanProfile
    let shopData = user.artisanShop;

    if (!shopData || Object.keys(shopData).length === 0) {
      shopData = {
        shopName: user.name || "",
        category: user.artisanProfile?.craftType || "",
        location: user.artisanProfile?.city || "",
        description: user.artisanProfile?.story || "",
        craftStory: user.artisanProfile?.story || "",
        coverImage: null,
        logo: user.artisanProfile?.profilePhoto || null,
      };
    }

    return NextResponse.json({
      artisanShop: shopData,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

/* ================= SAVE SHOP ================= */

export async function POST(req) {
  try {
    await connectDB();

    const { firebaseUID, shop } = await req.json();

    if (!firebaseUID) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const user = await User.findOne({ firebaseUID });

    if (!user || user.role !== "artisan") {
      return NextResponse.json(
        { error: "Not artisan" },
        { status: 403 }
      );
    }

    user.artisanShop = shop;
    await user.save();

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}