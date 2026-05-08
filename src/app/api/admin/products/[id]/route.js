import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Product from "@/server/models/Product";

export async function PATCH(req, context) {
  await connectDB();

  const params = await context.params;
  const body = await req.json();

  const updated = await Product.findByIdAndUpdate(
    params.id,
    body,
    { new: true }
  );

  return NextResponse.json(updated);
}

export async function DELETE(req, context) {
  await connectDB();

  const params = await context.params;

  await Product.findByIdAndDelete(params.id);

  return NextResponse.json({ success: true });
}