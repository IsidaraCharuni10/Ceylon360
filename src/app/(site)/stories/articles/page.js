import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { connectDB } from "@/lib/db";
import Story from "@/server/models/Story";
import { Clock } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

const PAGE_SIZE = 6;

async function getArticles(page) {
  await connectDB();

  const skip = (page - 1) * PAGE_SIZE;

  const [items, total] = await Promise.all([
    Story.find({ status: "Published", type: "article" })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(PAGE_SIZE)
      .lean(),
    Story.countDocuments({ status: "Published", type: "article" }),
  ]);

  return {
    items,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    currentPage: page,
  };
}

export default async function StoriesArticlesPage({ searchParams }) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page || 1));
  const { items, totalPages, currentPage } = await getArticles(page);

  return (
    <div className="min-h-screen bg-[hsl(var(--background))]">
      <Navbar />
      <main className="pt-20 pb-20">
        <section className="container mx-auto px-4">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-[hsl(var(--foreground))]">
            All <span className="text-[hsl(var(--ceylon-maroon))]">Stories</span>
          </h1>

          {items.length === 0 ? (
            <p className="mt-8 text-sm text-muted-foreground">No articles found.</p>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {items.map((a) => (
                <Link
                  key={a._id}
                  href={`/stories/${a.slug}`}
                  className="group overflow-hidden rounded-2xl bg-white shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-elevated"
                >
                  <div className="overflow-hidden bg-[hsl(var(--muted))]">
                    <img
                      src={a.coverImage || "/assets/story-hero.jpg"}
                      alt={a.title}
                      className="h-56 w-full object-cover transition-transform duration-700 group-hover:scale-[1.04] md:h-60"
                    />
                  </div>
                  <div className="px-6 pb-6 pt-5">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex rounded-full bg-[hsl(var(--muted))] px-3 py-1 text-[11px] font-semibold text-[hsl(var(--ceylon-maroon))]">
                        {a.tag}
                      </span>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{a.readMins || 5} min read</span>
                      </div>
                    </div>
                    <h4 className="mt-4 font-display text-lg font-bold leading-snug text-[hsl(var(--foreground))]">
                      {a.title}
                    </h4>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">{a.excerpt}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="mt-10 flex items-center justify-center gap-3">
            <Link
              href={`/stories/articles?page=${Math.max(1, currentPage - 1)}`}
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
              href={`/stories/articles?page=${Math.min(totalPages, currentPage + 1)}`}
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