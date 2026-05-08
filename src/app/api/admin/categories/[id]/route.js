import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Category from "@/server/models/Category";
import User from "@/server/models/User";
import Product from "@/server/models/Product";

export async function GET(req, { params }) {
  try {
    await connectDB();
    const { id } = await params;

    const category = await Category.findById(id).lean();

    if (!category) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }

    // Get submitter info separately
    const users = await User.find({}).lean();
    const userMap = {};
    users.forEach(user => {
      userMap[user._id.toString()] = user;
    });

    // Get usage count
    const usageCount = await Product.countDocuments({ category: category.name });

    const enhancedCategory = {
      ...category,
      submittedBy: category.submittedBy ? userMap[category.submittedBy.toString()] || null : null,
      reviewedBy: category.reviewedBy ? userMap[category.reviewedBy.toString()] || null : null,
      usageCount,
    };

    return NextResponse.json(enhancedCategory);

  } catch (err) {
    console.error("CATEGORY FETCH ERROR:", err);
    return NextResponse.json(
      { error: "Failed to fetch category" },
      { status: 500 }
    );
  }
}

export async function PATCH(req, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const { status, rejectionReason } = await req.json();

    const category = await Category.findById(id);
    if (!category) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }

    const adminUser = await User.findOne({ role: "admin" });

    category.status = status;
    category.reviewedBy = adminUser?._id || null;
    category.reviewedAt = new Date();
    
    if (status === "Rejected" && rejectionReason) {
      category.rejectionReason = rejectionReason;
    }

    await category.save();

    return NextResponse.json({ success: true, category });

  } catch (err) {
    console.error("CATEGORY UPDATE ERROR:", err);
    return NextResponse.json(
      { error: "Failed to update category" },
      { status: 500 }
    );
  }
}

export async function PUT(req, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const { name, description, icon } = await req.json();

    if (!name?.trim()) {
      return NextResponse.json(
        { error: "Category name required" },
        { status: 400 }
      );
    }

    // Check if new name conflicts with existing category
    const existing = await Category.findOne({
      _id: { $ne: id },
      name: { $regex: new RegExp(`^${name}$`, "i") },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Another category with this name already exists" },
        { status: 400 }
      );
    }

    const category = await Category.findByIdAndUpdate(
      id,
      { 
        name: name.trim(), 
        description: description?.trim() || "",
        icon: icon?.trim() || "/assets/category-placeholder.jpg",
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
      },
      { new: true }
    );

    return NextResponse.json(category);

  } catch (err) {
    console.error("CATEGORY UPDATE ERROR:", err);
    return NextResponse.json(
      { error: "Failed to update category" },
      { status: 500 }
    );
  }
}

export async function DELETE(req, { params }) {
  try {
    await connectDB();
    const { id } = await params;

    const category = await Category.findById(id);
    if (!category) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }

    // Check if category is in use
    const usageCount = await Product.countDocuments({ category: category.name });
    
    if (usageCount > 0) {
      return NextResponse.json(
        { error: "Cannot delete category that is in use by products" },
        { status: 400 }
      );
    }

    await Category.findByIdAndDelete(id);

    return NextResponse.json({ success: true });

  } catch (err) {
    console.error("CATEGORY DELETE ERROR:", err);
    return NextResponse.json(
      { error: "Failed to delete category" },
      { status: 500 }
    );
  }
}
