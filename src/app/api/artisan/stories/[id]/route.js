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

async function getArtisanByUID(firebaseUID) {
  if (!firebaseUID) return null;
  return User.findOne({ firebaseUID, role: "artisan" });
}

export async function PUT(req, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await req.json();

    const user = await getArtisanByUID(body?.firebaseUID);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const story = await Story.findById(id);
    if (!story) {
      return NextResponse.json({ error: "Story not found" }, { status: 404 });
    }

    if (String(story.createdBy) !== String(user._id) || story.createdByRole !== "artisan") {
      return NextResponse.json({ error: "Not allowed to edit this story" }, { status: 403 });
    }

    if (body?.title?.trim()) {
      story.title = body.title.trim();
    }

    if (body?.slug?.trim() || body?.title?.trim()) {
      let slug = makeSlug(body?.slug?.trim() || body.title.trim());
      const existing = await Story.findOne({ _id: { $ne: id }, slug }).lean();
      if (existing) slug = `${slug}-${Date.now()}`;
      story.slug = slug;
    }

    story.type = body?.type === "video" ? "video" : "article";
    story.excerpt = body?.excerpt?.trim() || "";
    story.content = body?.content?.trim() || "";
    story.coverImage = body?.coverImage?.trim() || "/assets/story-hero.jpg";
    story.tag = body?.tag?.trim() || (story.type === "video" ? "Documentary" : "Heritage");
    story.readMins = Number(body?.readMins) > 0 ? Number(body.readMins) : 5;
    story.duration = body?.duration?.trim() || "";
    story.videoUrl = body?.videoUrl?.trim() || "";
    story.status = body?.status === "Draft" ? "Draft" : "Published";
    story.authorName = user?.name || "Artisan";
    story.authorAvatar = user?.artisanProfile?.profilePhoto || "/assets/artisan-1.jpg";

    await story.save();
    return NextResponse.json(story);
  } catch (err) {
    console.error("ARTISAN STORY UPDATE ERROR:", err);
    return NextResponse.json(
      { error: "Failed to update story" },
      { status: 500 }
    );
  }
}

export async function DELETE(req, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const { searchParams } = new URL(req.url);
    const firebaseUID = searchParams.get("firebaseUID");

    const user = await getArtisanByUID(firebaseUID);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const story = await Story.findById(id);
    if (!story) {
      return NextResponse.json({ error: "Story not found" }, { status: 404 });
    }

    if (String(story.createdBy) !== String(user._id) || story.createdByRole !== "artisan") {
      return NextResponse.json({ error: "Not allowed to delete this story" }, { status: 403 });
    }

    await Story.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("ARTISAN STORY DELETE ERROR:", err);
    return NextResponse.json(
      { error: "Failed to delete story" },
      { status: 500 }
    );
  }
}
