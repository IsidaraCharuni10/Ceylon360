import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Category from "@/server/models/Category";
import User from "@/server/models/User";

export async function GET() {
  try {
    await connectDB();

    const categories = await Category.find({})
      .sort({ createdAt: -1 })
      .lean();

    // Get user data separately
    const users = await User.find({}).lean();
    const userMap = {};
    users.forEach(user => {
      userMap[user._id.toString()] = user;
    });

    // Enhance categories with user info
    const enhancedCategories = categories.map(cat => ({
      ...cat,
      submittedBy: cat.submittedBy ? userMap[cat.submittedBy.toString()] || null : null,
      reviewedBy: cat.reviewedBy ? userMap[cat.reviewedBy.toString()] || null : null,
    }));

    // Calculate usage counts
    const Product = (await import("@/server/models/Product")).default;
    
    const categoriesWithUsage = await Promise.all(
      enhancedCategories.map(async (cat) => {
        const usageCount = await Product.countDocuments({ category: cat.name });
        return { ...cat, usageCount };
      })
    );

    // Calculate stats
    const stats = {
      total: categories.length,
      pending: categories.filter(c => c?.status === "Pending").length,
      approved: categories.filter(c => c?.status === "Approved").length,
      rejected: categories.filter(c => c?.status === "Rejected").length,
      popular: categoriesWithUsage
        .filter(c => c.usageCount > 0)
        .sort((a, b) => b.usageCount - a.usageCount)
        .slice(0, 5)
        .map(c => ({ name: c.name, count: c.usageCount })),
    };

    return NextResponse.json({
      categories: categoriesWithUsage,
      stats,
    });

  } catch (err) {
    console.error("CATEGORIES FETCH ERROR:", err);
    return NextResponse.json({ categories: [], stats: {} });
  }
}

export async function POST(req) {
  try {
    await connectDB();

    const { name, description, icon } = await req.json();

    if (!name?.trim()) {
      return NextResponse.json(
        { error: "Category name required" },
        { status: 400 }
      );
    }

    // Check for existing category
    const existing = await Category.findOne({
      name: { $regex: new RegExp(`^${name}$`, "i") },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Category already exists" },
        { status: 400 }
      );
    }

    // Create with default admin as submitter
    const adminUser = await User.findOne({ role: "admin" });

    const category = await Category.create({
      name: name.trim(),
      description: description?.trim() || "",
      icon: icon?.trim() || "/assets/category-placeholder.jpg",
      status: "Approved",
      submittedBy: adminUser?._id || null,
      reviewedBy: adminUser?._id || null,
      reviewedAt: new Date(),
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
    });

    return NextResponse.json(category);

  } catch (err) {
    console.error("CATEGORY CREATE ERROR:", err);
    return NextResponse.json(
      { error: "Failed to create category" },
      { status: 500 }
    );
  }
}
