import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ArtisanDetailsClient from "@/components/artisans/ArtisanDetailsClient";
import { connectDB } from "@/lib/db";
import User from "@/server/models/User";

export default async function ArtisanPage({ params }) {
  const { id } = await params;

  await connectDB();

  const artisan = await User.findOne({
    _id: id,
    role: "artisan",
    artisanApproved: true,
  }).lean();

  if (!artisan) {
    return (
      <div>
        <Navbar />
        <div className="pt-20 text-center">Artisan not found</div>
        <Footer />
      </div>
    );
  }

  const formatted = {
    name: artisan.artisanProfile?.fullName,
    craft: artisan.artisanProfile?.craftType,
    location: `${artisan.artisanProfile?.city}, ${artisan.artisanProfile?.province}`,
    story: artisan.artisanProfile?.story,
    specialties: artisan.artisanProfile?.specialties || [],
    achievements: artisan.artisanProfile?.achievements || [],
    coverImage:
      artisan.artisanProfile?.profilePhoto ||
      "/assets/artisan-1.jpg",
    rating: 4.8,
    reviews: 0,
    followers: 0,
    experience: "Experienced Artisan",
    productsAvailable: 0,
    panoramaTitle: "Workshop Tour",
    panoramaImage:
      artisan.artisanProfile?.workshopPhotos?.[0] ||
      "/assets/shop-panorama-1.jpg",
    featuredProducts: [],
  };

  return (
    <div className="bg-[hsl(var(--background))]">
      <Navbar />
      <div className="pt-16">
        <ArtisanDetailsClient artisan={formatted} />
      </div>
      <Footer />
    </div>
  );
}