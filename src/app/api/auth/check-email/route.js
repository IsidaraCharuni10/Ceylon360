import { connectDB } from "@/lib/db";
import User from "@/server/models/User";
import admin from "@/lib/firebaseAdmin";

export async function POST(req) {
  try {
    const { email } = await req.json();

    if (!email) {
      return Response.json({ error: "Email required" }, { status: 400 });
    }

    // Check in MongoDB
    await connectDB();
    const mongoUser = await User.findOne({ email });

    // Check in Firebase Auth
    let firebaseUser = null;
    try {
      firebaseUser = await admin.auth().getUserByEmail(email);
    } catch (err) {
      // User not found in Firebase is fine
      console.log("Firebase user not found:", email);
    }

    return Response.json({
      exists: !!(mongoUser || firebaseUser),
      inMongo: !!mongoUser,
      inFirebase: !!firebaseUser,
    });

  } catch (err) {
    console.error("Check email error:", err);
    return Response.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}