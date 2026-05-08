import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { connectDB } from "@/lib/db";
import Story from "@/server/models/Story";
import { useTranslation } from "@/hooks/useTranslation";

async function getStory(slug) {
  await connectDB();
  return Story.findOne({ slug, status: "Published" }).lean();
}

export default async function StoryDetailsPage({ params }) {
  const { slug } = await params;
  const story = await getStory(slug);

  if (!story) {
    return (
      <div className="min-h-screen bg-[hsl(var(--background))]">
        <Navbar />
        <main className="pt-24 pb-20">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-2xl font-semibold text-[hsl(var(--foreground))]">Story not found</h1>
            <Link href="/stories" className="mt-4 inline-flex text-[hsl(var(--ceylon-maroon))] hover:underline">
              Back to stories
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[hsl(var(--background))]">
      <Navbar />
      <main className="pt-20 pb-20">
        <article className="container mx-auto px-4 max-w-4xl">
          <img
            src={story.coverImage || "/assets/story-hero.jpg"}
            alt={story.title}
            className="w-full h-[420px] object-cover rounded-3xl"
          />

          <div className="mt-8 flex items-center gap-3 text-xs">
            <span className="bg-[hsl(var(--muted))] px-3 py-1 rounded-full font-semibold text-[hsl(var(--ceylon-maroon))]">
              {story.tag || "Heritage"}
            </span>
            {story.type === "video" ? (
              <span className="text-muted-foreground">{story.duration || "Video"}</span>
            ) : (
              <span className="text-muted-foreground">{story.readMins || 5} min read</span>
            )}
          </div>

          <h1 className="mt-4 font-display text-3xl md:text-4xl font-bold text-[hsl(var(--foreground))]">
            {story.title}
          </h1>

          <p className="mt-4 text-sm text-muted-foreground">{story.excerpt}</p>

          <div className="mt-6 flex items-center gap-3">
            <img
              src={story.authorAvatar || "/assets/artisan-1.jpg"}
              alt={story.authorName || "Author"}
              className="h-10 w-10 rounded-full object-cover"
            />
            <div className="text-sm text-muted-foreground">
              By <span className="font-medium text-[hsl(var(--foreground))]">{story.authorName || "Ceylon360 Team"}</span>
            </div>
          </div>

          <div className="mt-10 whitespace-pre-line text-[15px] leading-8 text-[hsl(var(--foreground))]">
            {story.content || "No content available."}
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}