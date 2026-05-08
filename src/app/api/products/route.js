import { connectDB } from "@/lib/db";
import Product from "@/server/models/Product";
import User from "@/server/models/User";

/* ===================== */
/* GET PRODUCTS (artisan only) */
/* ===================== */
export async function GET(req) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const firebaseUID = searchParams.get("firebaseUID");

    if (!firebaseUID)
      return Response.json({ error: "Unauthorized" }, { status: 401 });

    const artisan = await User.findOne({
      firebaseUID,
      role: "artisan",
    });

    if (!artisan)
      return Response.json({ error: "Not artisan" }, { status: 403 });

    const products = await Product.find({
      artisan: artisan._id,
    })
      .sort({ createdAt: -1 })
      .lean();

    return Response.json(products);
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Server error" }, { status: 500 });
  }
}

/* ===================== */
/* CREATE + UPDATE */
/* ===================== */
export async function POST(req) {
  try {
    await connectDB();

    const { firebaseUID, editId, product } = await req.json();

    const artisan = await User.findOne({
      firebaseUID,
      role: "artisan",
    });

    if (!artisan)
      return Response.json({ error: "Unauthorized" }, { status: 401 });

    // ✅ Block if not approved
    if (!artisan.artisanApproved) {
      return Response.json(
        { error: "Your artisan account is not yet approved. You cannot create or edit products." },
        { status: 403 }
      );
    }

    if (editId) {
      await Product.findOneAndUpdate(
        { _id: editId, artisan: artisan._id },
        product
      );
      return Response.json({ success: true });
    }

    await Product.create({
      ...product,
      artisan: artisan._id,
    });

    return Response.json({ success: true });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Server error" }, { status: 500 });
  }
}

/* ===================== */
/* DELETE */
/* ===================== */
export async function DELETE(req) {
  try {
    await connectDB();

    const { firebaseUID, productId } = await req.json();

    const artisan = await User.findOne({
      firebaseUID,
      role: "artisan",
    });

    if (!artisan)
      return Response.json({ error: "Unauthorized" }, { status: 401 });

    await Product.findOneAndDelete({
      _id: productId,
      artisan: artisan._id,
    });

    return Response.json({ success: true });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Server error" }, { status: 500 });
  }
}

/* ===================== */
/* STATUS UPDATE */
/* ===================== */
export async function PATCH(req) {
  try {
    await connectDB();

    const { firebaseUID, productId, status } = await req.json();

    const artisan = await User.findOne({
      firebaseUID,
      role: "artisan",
    });

    if (!artisan)
      return Response.json({ error: "Unauthorized" }, { status: 401 });

    // ✅ Block publishing if not approved
    if (!artisan.artisanApproved && status === "Published") {
      return Response.json(
        { error: "You cannot publish products until your account is approved." },
        { status: 403 }
      );
    }

    await Product.findOneAndUpdate(
      { _id: productId, artisan: artisan._id },
      { status }
    );

    return Response.json({ success: true });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Server error" }, { status: 500 });
  }
}