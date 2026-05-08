import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/server/models/User";

export async function GET(req) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const name = searchParams.get("name");

    if (!name) {
      return NextResponse.json({ error: "Name required" }, { status: 400 });
    }

    // Find artisan by name
    const artisan = await User.findOne({
      role: "artisan",
      artisanApproved: true,
      $or: [
        { "artisanProfile.fullName": { $regex: name, $options: "i" } },
        { name: { $regex: name, $options: "i" } },
      ],
    }).select("_id name artisanProfile");

    if (!artisan) {
      return NextResponse.json({ error: "Artisan not found" }, { status: 404 });
    }

    return NextResponse.json({
      _id: artisan._id,
      name: artisan.artisanProfile?.fullName || artisan.name,
    });

  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}