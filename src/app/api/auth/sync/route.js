 
import { connectDB } from "@/lib/db";
import User from "@/server/models/User";

export async function POST(req) {
  try {
    await connectDB();

    const { firebaseUID } = await req.json();

    if (!firebaseUID)
      return Response.json({ error: "Missing UID" }, { status: 400 });

    // Handle admin case
    if (firebaseUID === "admin") {
      return Response.json({
        _id: "admin",
        firebaseUID: "admin",
        name: "Administrator",
        email: "admin@ceylon360.com",
        role: "admin",
      });
    }

    const user = await User.findOne({ firebaseUID });

    if (!user) {
      return Response.json(
        { error: "User not registered in DB" },
        { status: 404 }
      );
    }

    return Response.json(user);
  } catch (err) {
    console.error("SYNC ERROR:", err);
    return Response.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}