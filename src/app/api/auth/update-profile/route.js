import { connectDB } from "@/lib/db";
import User from "@/server/models/User";

export async function POST(req) {
  try {
    await connectDB();

    const { firebaseUID, name, email, role, registrationStep } =
      await req.json();

    if (!firebaseUID)
      return Response.json({ error: "Missing UID" }, { status: 400 });

    const updated = await User.findOneAndUpdate(
      { firebaseUID },
      { name, email, role, registrationStep },
      { upsert: true, new: true }
    );

    return Response.json(updated);
  } catch (err) {
    console.error("Update profile error:", err);
    return Response.json({ error: "Server error" }, { status: 500 });
  }
}