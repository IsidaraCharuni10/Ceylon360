
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/server/models/User";

export async function GET() {
  try {
    await connectDB();

    const users = await User.find({})
      .sort({ createdAt: -1 })
      .lean();

    // Ensure users is an array
    if (!Array.isArray(users)) {
      return NextResponse.json([]);
    }

    const formatted = users.map((u) => ({
      id: u._id?.toString() || "",
      name: u.name || "Unknown",
      email: u.email || "",
      phone: u.customerProfile?.phone || u.artisanProfile?.phone || "",
      role: u.role || "customer",
      joined: u.createdAt || new Date(),
    }));

    return NextResponse.json(formatted);
  } catch (err) {
    console.error("ADMIN USERS ERROR:", err);
    return NextResponse.json([]);
  }
}