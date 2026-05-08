// src/app/api/categories/route.js
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Category from "@/server/models/Category";

export async function GET() {
  try {
    await connectDB();

    const categories = await Category.find({
      status: "Approved",
      isActive: true,
    })
      .select("name slug description icon usageCount")
      .sort({ usageCount: -1, name: 1 })
      .lean();

    return NextResponse.json(categories || []);
  } catch (err) {
    console.error("PUBLIC CATEGORIES ERROR:", err);
    return NextResponse.json([]);
  }
}

// Keep the POST method for category submissions
export async function POST(req) {
  try {
    await connectDB();

    const { name, description, submittedBy } = await req.json();

    if (!name?.trim()) {
      return NextResponse.json(
        { error: "Category name required" },
        { status: 400 }
      );
    }

    // Check for existing category (case-insensitive)
    const existing = await Category.findOne({
      name: { $regex: new RegExp(`^${name}$`, "i") },
    });

    if (existing) {
      if (existing.status === "Pending") {
        return NextResponse.json(
          { error: "This category is already pending approval" },
          { status: 400 }
        );
      }
      if (existing.status === "Approved") {
        return NextResponse.json(
          { error: "This category already exists" },
          { status: 400 }
        );
      }
    }

    // Find user by firebaseUID and check if artisan is approved
    let userId = null;
    if (submittedBy && submittedBy !== "admin") {
      const User = (await import("@/server/models/User")).default;
      const user = await User.findOne({ firebaseUID: submittedBy });
      if (user) {
        // Only approved artisans can submit categories
        if (user.role === "artisan" && !user.artisanApproved) {
          return NextResponse.json(
            { error: "Your artisan account is not yet approved. You cannot submit categories." },
            { status: 403 }
          );
        }
        userId = user._id;
      }
    }

    // Create new category with pending status
    const category = await Category.create({
      name: name.trim(),
      description: description?.trim() || "",
      status: "Pending",
      submittedBy: userId,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
    });

    return NextResponse.json({
      success: true,
      category: {
        _id: category._id,
        name: category.name,
        status: category.status,
      },
    });
  } catch (err) {
    console.error("CATEGORY SUBMISSION ERROR:", err);
    return NextResponse.json(
      { error: "Failed to submit category" },
      { status: 500 }
    );
  }
}