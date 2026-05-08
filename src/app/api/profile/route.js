import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/server/models/User";

export async function GET(req) {
  await connectDB();

  const uid = req.headers.get("x-firebase-uid");

  if (!uid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await User.findOne({ firebaseUID: uid }).lean();

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json(user);
}

export async function PUT(req) {
  await connectDB();

  const uid = req.headers.get("x-firebase-uid");
  if (!uid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  const updated = await User.findOneAndUpdate(
    { firebaseUID: uid },
    {
      name: body.name,
      customerProfile: {
        phone: body.phone,
        about: body.about,
      },
    },
    { new: true }
  );

  return NextResponse.json(updated);
}