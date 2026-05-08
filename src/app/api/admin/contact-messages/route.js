import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import ContactMessage from "@/server/models/ContactMessage";

export async function GET() {
  try {
    await connectDB();

    const messages = await ContactMessage.find({})
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(messages || []);
  } catch (err) {
    console.error("ADMIN CONTACT MESSAGES FETCH ERROR:", err);
    return NextResponse.json([]);
  }
}
