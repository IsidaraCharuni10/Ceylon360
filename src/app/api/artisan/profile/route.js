import { connectDB } from "@/lib/db";
import User from "@/server/models/User";

export async function POST(req) {
  try {
    await connectDB();

    const { firebaseUID, profile } = await req.json();

    if (!firebaseUID)
      return Response.json({ error: "Missing UID" }, { status: 400 });

    const updated = await User.findOneAndUpdate(
      { firebaseUID },
      {
        artisanProfile: profile,
        registrationStep: "completed",
        artisanApproved: false,
      },
      { new: true }
    );

    if (!updated)
      return Response.json({ error: "User not found" }, { status: 404 });

    return Response.json({ success: true });
  } catch (err) {
    console.error("Profile save error:", err);
    return Response.json({ error: "Server error" }, { status: 500 });
  }
}