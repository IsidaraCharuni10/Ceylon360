import mongoose from "mongoose";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ProductDetailsClient from "@/components/crafts/ProductDetailsClient";
import { connectDB } from "@/lib/db";
import Product from "@/server/models/Product";

export default async function CraftDetailsPage({ params }) {
  const { id } = await params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return (
      <>
        <Navbar />
        <main className="pt-20 text-center py-20">
          Product not found
        </main>
        <Footer />
      </>
    );
  }

  await connectDB();

  const product = await Product.findOne({
    _id: id,
    status: "Published",
  })
    .populate({
      path: "artisan",
      match: {
        role: "artisan",
        artisanApproved: true,
      },
      select: "name artisanProfile artisanShop",
    })
    .lean();

  if (!product || !product.artisan) {
    return (
      <>
        <Navbar />
        <main className="pt-20 text-center py-20">
          Product not found
        </main>
        <Footer />
      </>
    );
  }

  const formatted = {
    id: product._id.toString(),
    title: product.name,
    category: product.category || "Craft",
    price: Number(product.price) || 0,
    currency: "Rs.",
    rating: 5,
    reviews: 0,
    description: product.description || "No description available",
    images: Array.isArray(product.images) && product.images.length > 0 
      ? product.images 
      : ["/assets/placeholder.jpg"],
    artisan: {
      name: product.artisan?.artisanProfile?.fullName || product.artisan?.name || "Artisan",
      location: product.artisan?.artisanProfile?.city || "Sri Lanka",
      id: product.artisan?._id?.toString() || "",
    },
    details: {
      features: product.culturalStory ? [product.culturalStory] : ["Handcrafted with care"],
      materials: "Traditional materials",
      care: "Handle with care, keep away from moisture",
    },
  };

  return (
    <div className="min-h-screen bg-[hsl(var(--background))]">
      <Navbar />
      <main className="pt-20 md:pt-24">
        <ProductDetailsClient product={formatted} />
      </main>
      <Footer />
    </div>
  );
}