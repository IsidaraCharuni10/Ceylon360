import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { connectDB } from "@/lib/db";
import Story from "@/server/models/Story";
import { Play } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

const PAGE_SIZE = 6;

async function getVideos(page) {
  await connectDB();

  const skip = (page - 1) * PAGE_SIZE;

  const [items, total] = await Promise.all([
    Story.find({ status: "Published", type: "video" })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(PAGE_SIZE)
      .lean(),
    Story.countDocuments({ status: "Published", type: "video" }),
  ]);

  return {
    items,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    currentPage: page,
  };
}

export default async function StoriesVideosPage({ searchParams }) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page || 1));
  const { items, totalPages, currentPage } = await getVideos(page);

  return (
    <div className="min-h-screen bg-[hsl(var(--background))]">
      <Navbar />
      <main className="pt-20 pb-20">
        <section className="container mx-auto px-4">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-[hsl(var(--foreground))]">
            All <span className="text-[hsl(var(--ceylon-maroon))]">Videos</span>
          </h1>

          {items.length === 0 ? (
            <p className="mt-8 text-sm text-muted-foreground">No videos found.</p>
          ) : (
            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {items.map((v) => (
                <Link
                  href={`/stories/${v.slug}`}
                  key={v._id}
                  className="relative rounded-2xl overflow-hidden group shadow-soft"
                >
                  <img
                    src={v.coverImage || "/assets/story-hero.jpg"}
                    alt={v.title}
                    className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="bg-[hsl(var(--ceylon-gold))] rounded-full p-4">
                      <Play className="text-[hsl(var(--ceylon-brown))]" />
                    </div>
                  </div>
                  <div className="absolute bottom-3 left-4 text-white text-sm font-semibold">
                    {v.title}
                  </div>
                  <div className="absolute bottom-3 right-4 text-xs text-white/80">
                    {v.duration || "--:--"}
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="mt-10 flex items-center justify-center gap-3">
            <Link
              href={`/stories/videos?page=${Math.max(1, currentPage - 1)}`}
              className={`h-10 px-4 rounded-lg border text-sm inline-flex items-center ${
                currentPage === 1
                  ? "pointer-events-none opacity-40"
                  : "border-[hsl(var(--ceylon-maroon))] text-[hsl(var(--ceylon-maroon))]"
              }`}
            >
              Previous
            </Link>
            <span className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </span>
            <Link
              href={`/stories/videos?page=${Math.min(totalPages, currentPage + 1)}`}
              className={`h-10 px-4 rounded-lg border text-sm inline-flex items-center ${
                currentPage >= totalPages
                  ? "pointer-events-none opacity-40"
                  : "border-[hsl(var(--ceylon-maroon))] text-[hsl(var(--ceylon-maroon))]"
              }`}
            >
              Next
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}