import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Story from "@/server/models/Story";
import User from "@/server/models/User";

function makeSlug(value = "") {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function GET(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const firebaseUID = searchParams.get("firebaseUID");

    if (!firebaseUID) return NextResponse.json([]);

    const user = await User.findOne({ firebaseUID }).lean();
    if (!user) return NextResponse.json([]);

    const stories = await Story.find({
      createdBy: user._id,
      createdByRole: "artisan",
    })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(stories || []);
  } catch (err) {
    console.error("ARTISAN STORIES FETCH ERROR:", err);
    return NextResponse.json([]);
  }
}

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();

    const firebaseUID = body?.firebaseUID;
    const title = body?.title?.trim();
    const excerpt = body?.excerpt?.trim();
    const type = body?.type === "video" ? "video" : "article";

    if (!firebaseUID) {
      return NextResponse.json({ error: "Missing user" }, { status: 400 });
    }
    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }
    if (!excerpt) {
      return NextResponse.json({ error: "Excerpt is required" }, { status: 400 });
    }

    const user = await User.findOne({ firebaseUID });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let slug = makeSlug(body?.slug?.trim() || title);
    if (!slug) slug = `story-${Date.now()}`;

    const existing = await Story.findOne({ slug }).lean();
    if (existing) slug = `${slug}-${Date.now()}`;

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
      isFeatured: false,
      status: body?.status === "Draft" ? "Draft" : "Published",
      authorName: user?.name || "Artisan",
      authorAvatar: user?.artisanProfile?.profilePhoto || "/assets/artisan-1.jpg",
      createdBy: user._id,
      createdByRole: "artisan",
      isSeed: false,
    });

    return NextResponse.json(story);
  } catch (err) {
    console.error("ARTISAN STORY CREATE ERROR:", err);
    return NextResponse.json(
      { error: "Failed to create story" },
      { status: 500 }
    );
  }
}
