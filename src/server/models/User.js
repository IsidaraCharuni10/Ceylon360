import mongoose from "mongoose";

/* ===============================
   Sub Schemas
=================================*/

const CustomerProfileSchema = new mongoose.Schema(
  {
    phone: String,
    address: String,
  },
  { _id: false }
);

const ArtisanProfileSchema = new mongoose.Schema(
  {
    fullName: String,
    craftType: String,
    province: String,
    city: String,
    story: String,
    phone: String,
    email: String,
    address: String,

    profilePhoto: String, // store image URL

    specialties: [String],
    achievements: [String],
    workshopPhotos: [String],
  },
  { _id: false }
);

const ArtisanShopSchema = new mongoose.Schema(
  {
    shopName: String,
    category: String,
    location: String,
    description: String,
    craftStory: String,
    coverImage: String,
    logo: String,
  },
  { _id: false }
);

/* ===============================
   Main User Schema
=================================*/

const UserSchema = new mongoose.Schema(
  {
    firebaseUID: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },

    role: {
      type: String,
      enum: ["customer", "artisan", "admin"],
      default: "customer",
    },

    artisanApproved: {
      type: Boolean,
      default: false,
    },

    registrationStep: {
      type: String,
      default: "completed",
    },

    customerProfile: {
      type: CustomerProfileSchema,
      default: {},
    },

    artisanProfile: {
      type: ArtisanProfileSchema,
      default: {},
    },

    artisanShop: {
      type: ArtisanShopSchema,
      default: {},
    },
  },
  { timestamps: true }
);

export default mongoose.models.User ||
  mongoose.model("User", UserSchema);