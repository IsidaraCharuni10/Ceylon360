import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/server/models/User";

export async function PATCH(req, context) {
  await connectDB();

  const params = await context.params;
  const { approved } = await req.json();

  const artisan = await User.findByIdAndUpdate(
    params.id,
    { artisanApproved: approved },
    { new: true }
  );

  if (!artisan) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({
    success: true,
    artisanApproved: artisan.artisanApproved,
  });
}