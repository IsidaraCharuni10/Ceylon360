import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Story from "@/server/models/Story";

export async function GET() {
  try {
    await connectDB();

    const stories = await Story.find({ status: "Published" })
      .sort({ isFeatured: -1, createdAt: -1 })
      .lean();

    return NextResponse.json(stories || []);
  } catch (err) {
    console.error("PUBLIC STORIES ERROR:", err);
    return NextResponse.json([]);
  }
}
