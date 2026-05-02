import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema(
  {
    artisan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
    },

    category: String,

    price: {
      type: Number,
      required: true,
    },

    comparePrice: Number,

    stock: {
      type: Number,
      default: 0,
    },

    description: String,

    culturalStory: String,

    images: [String],

    status: {
      type: String,
     enum: ["Draft", "Published" ],
      default: "Draft",
    },
  },
  { timestamps: true }
);

export default mongoose.models.Product ||
  mongoose.model("Product", ProductSchema);