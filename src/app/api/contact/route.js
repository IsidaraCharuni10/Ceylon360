import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import ContactMessage from "@/server/models/ContactMessage";

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();

    const name = body?.name?.trim();
    const email = body?.email?.trim();
    const subject = body?.subject?.trim() || "";
    const message = body?.message?.trim();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Please fill Name, Email, and Message." },
        { status: 400 }
      );
    }

    await ContactMessage.create({
      name,
      email,
      subject,
      message,
      status: "New",
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("CONTACT MESSAGE CREATE ERROR:", err);
    return NextResponse.json(
      { error: "Failed to send message" },
      { status: 500 }
    );
  }
}
