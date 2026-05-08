 
import { connectDB } from "@/lib/db";
import User from "@/server/models/User";

export async function POST() {
  try {
    await connectDB();

    // Check if admin already exists
    const existingAdmin = await User.findOne({ role: "admin" });
    
    if (existingAdmin) {
      return Response.json({ 
        message: "Admin already exists",
        admin: existingAdmin 
      });
    }

    // Create admin user
    const admin = await User.create({
      firebaseUID: "admin",
      name: "Administrator",
      email: process.env.NEXT_PUBLIC_ADMIN_EMAIL,
      role: "admin",
      registrationStep: "completed",
    });

    return Response.json({ 
      success: true, 
      admin 
    });
  } catch (err) {
    console.error("ADMIN CREATE ERROR:", err);
    return Response.json(
      { error: "Failed to create admin" },
      { status: 500 }
    );
  }
}