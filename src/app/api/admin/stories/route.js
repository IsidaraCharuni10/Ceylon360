import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Story from "@/server/models/Story";

function makeSlug(value = "") {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function GET() {
  try {
    await connectDB();

    const stories = await Story.find({})
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(stories || []);
  } catch (err) {
    console.error("ADMIN STORIES FETCH ERROR:", err);
    return NextResponse.json([]);
  }
}

export async function POST(req) {
  try {
    await connectDB();

    const body = await req.json();
    const title = body?.title?.trim();
    const excerpt = body?.excerpt?.trim();
    const type = body?.type === "video" ? "video" : "article";

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    if (!excerpt) {
      return NextResponse.json({ error: "Excerpt is required" }, { status: 400 });
    }

    let slug = makeSlug(body?.slug?.trim() || title);
    if (!slug) slug = `story-${Date.now()}`;

    const existing = await Story.findOne({ slug }).lean();
    if (existing) slug = `${slug}-${Date.now()}`;

    if (body?.isFeatured) {
      await Story.updateMany({ isFeatured: true }, { $set: { isFeatured: false } });
    }

    const story = await Story.create({
      title,
      slug,
      type,
      excerpt,
      content: body?.content?.trim() || "",
      coverImage: body?.coverImage?.trim() || "/assets/story-hero.jpg",
      tag: body?.tag?.trim() || (type === "video" ? "Documentary" : "Heritage"),
      readMins: Number(body?.readMins) > 0 ? Number(body.readMins) : 5,
      duration: body?.duration?.trim() || "",
      videoUrl: body?.videoUrl?.trim() || "",
      isFeatured: Boolean(body?.isFeatured),
      status: body?.status === "Draft" ? "Draft" : "Published",
      authorName: body?.authorName?.trim() || "Administrator",
      authorAvatar: body?.authorAvatar?.trim() || "/assets/artisan-1.jpg",
      createdByRole: "admin",
      isSeed: false,
    });

    return NextResponse.json(story);
  } catch (err) {
    console.error("ADMIN STORY CREATE ERROR:", err);
    return NextResponse.json(
      { error: "Failed to create story" },
      { status: 500 }
    );
  }
}
