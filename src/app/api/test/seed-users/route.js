import { connectDB } from "@/lib/db";
import User from "@/server/models/User";
import admin from "@/lib/firebaseAdmin";

export async function POST() {
  try {
    await connectDB();

    const listUsers = await admin.auth().listUsers(1000);

    const results = [];

    for (let fbUser of listUsers.users) {
      const existing = await User.findOne({
        firebaseUID: fbUser.uid,
      });

      if (existing) continue;

      // Decide role randomly for testing
      const isArtisan = Math.random() > 0.5;

      const newUser = {
        firebaseUID: fbUser.uid,
        name: fbUser.displayName || "Demo User",
        email: fbUser.email,
        role: isArtisan ? "artisan" : "customer",
      };

      if (isArtisan) {
        newUser.registrationStep = "completed";
        newUser.artisanApproved = true;

        newUser.artisanProfile = {
          fullName: fbUser.displayName || "Artisan Name",
          craftType: "Handmade Craft",
          province: "Southern Province",
          city: "Matara",
          story:
            "This is a seeded artisan story for testing purposes. It contains more than one hundred characters to satisfy validation rules in the system.",
          phone: "0771234567",
          email: fbUser.email,
          address: "Sample Workshop Address",
          profilePhoto:
            "https://res.cloudinary.com/demo/image/upload/sample.jpg",
          specialties: ["Wood Carving", "Batik"],
          achievements: ["National Craft Award"],
          workshopPhotos: [
            "https://res.cloudinary.com/demo/image/upload/sample.jpg",
          ],
        };

        newUser.artisanShop = {
          shopName: "Seeded Artisan Shop",
          category: "Craft",
          location: "Matara",
          description: "Demo shop description",
          craftStory: "Craft heritage story",
          coverImage:
            "https://res.cloudinary.com/demo/image/upload/sample.jpg",
          logo:
            "https://res.cloudinary.com/demo/image/upload/sample.jpg",
        };
      } else {
        newUser.customerProfile = {
          phone: "0712345678",
          address: "Colombo, Sri Lanka",
        };
      }

      await User.create(newUser);

      results.push({
        email: fbUser.email,
        role: newUser.role,
      });
    }

    return Response.json({
      success: true,
      created: results,
    });
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Seeding failed" },
      { status: 500 }
    );
  }
}