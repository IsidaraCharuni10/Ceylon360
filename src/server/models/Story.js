import mongoose from "mongoose";

const StorySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    type: {
      type: String,
      enum: ["article", "video"],
      default: "article",
    },
    excerpt: { type: String, default: "" },
    content: { type: String, default: "" },
    coverImage: { type: String, default: "/assets/story-hero.jpg" },
    tag: { type: String, default: "Heritage" },
    readMins: { type: Number, default: 5 },
    duration: { type: String, default: "" },
    videoUrl: { type: String, default: "" },
    isFeatured: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["Draft", "Published"],
      default: "Published",
    },
    authorName: { type: String, default: "Ceylon360 Team" },
    authorAvatar: { type: String, default: "/assets/artisan-1.jpg" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    createdByRole: {
      type: String,
      enum: ["admin", "artisan"],
      default: "artisan",
    },
    isSeed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

StorySchema.pre("save", function () {
  if (this.isModified("title") || !this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }
});

export default mongoose.models.Story || mongoose.model("Story", StorySchema);
