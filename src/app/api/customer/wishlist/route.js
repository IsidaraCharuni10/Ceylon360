import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/server/models/User";
import Product from "@/server/models/Product";
import mongoose from "mongoose";

// Get user's wishlist
export async function GET(req) {
    try {
        const { searchParams } = new URL(req.url);
        const userId = searchParams.get("userId");

        if (!userId) {
            return NextResponse.json({ error: "Missing userId" }, { status: 400 });
        }

        await connectDB();
        const user = await User.findById(userId).populate("wishlist").lean();

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        return NextResponse.json(user.wishlist || []);
    } catch (err) {
        console.error("Wishlist GET error:", err);
        return NextResponse.json({ error: "Failed to fetch wishlist" }, { status: 500 });
    }
}

// Add or remove item from wishlist
export async function POST(req) {
    try {
        const body = await req.json();
        const { userId, productId } = body;

        if (!userId || !productId) {
            return NextResponse.json({ error: "Missing userId or productId" }, { status: 400 });
        }

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
        }

        await connectDB();
        const user = await User.findById(userId);

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        // Initialize wishlist if it doesn't exist
        if (!user.wishlist) {
            user.wishlist = [];
        }

        let isLiked = false;
        const productIdObj = new mongoose.Types.ObjectId(productId);
        const index = user.wishlist.findIndex(id => id.toString() === productId);

        if (index > -1) {
            // Remove from wishlist
            user.wishlist.splice(index, 1);
            isLiked = false;
        } else {
            // Add to wishlist
            user.wishlist.push(productIdObj);
            isLiked = true;
        }

        await user.save();

        return NextResponse.json({ success: true, isLiked, wishlistCount: user.wishlist.length });
    } catch (err) {
        console.error("Wishlist POST error:", err);
        return NextResponse.json({ error: "Failed to update wishlist" }, { status: 500 });
    }
}
