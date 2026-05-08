import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import StoriesHero from "@/components/stories/StoriesHero";
import FeaturedStory from "@/components/stories/FeaturedStory";
import VideoSection from "@/components/stories/VideoSection";
import ArticlesSection from "@/components/stories/ArticlesSection";
import { connectDB } from "@/lib/db";
import Story from "@/server/models/Story";

async function getStoriesData() {
  await connectDB();

  const stories = await Story.find({ status: "Published" })
    .sort({ isFeatured: -1, createdAt: -1 })
    .lean();

  const featured =
    stories.find((s) => s.isFeatured && s.type === "article") ||
    stories.find((s) => s.type === "article") ||
    null;

  const videos = stories
    .filter((s) => s.type === "video")
    .slice(0, 3);

  const articles = stories
    .filter((s) => s.type === "article" && String(s._id) !== String(featured?._id))
    .slice(0, 3);

  return { featured, videos, articles };
}

export default async function StoriesPage() {
  const { featured, videos, articles } = await getStoriesData();

  return (
    <div className="min-h-screen bg-[hsl(var(--background))]">
      <Navbar />
      <main className="pt-12 md:pt-16">
        <StoriesHero />
        <div className="container mx-auto px-4">
          <FeaturedStory story={featured} />
        </div>
        <VideoSection videos={videos} />
        <ArticlesSection articles={articles} />
      </main>
      <Footer />
    </div>
  );
}