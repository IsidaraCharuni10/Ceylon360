"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import ArtisanSidebar from "@/components/artisan/ArtisanSidebar";
import { Upload, Box } from "lucide-react";
import { useAuth } from "@/state/auth/AuthProvider";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/useTranslation";

function AddProductContent() {
  const { t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  const { firebaseUser, dbUser } = useAuth();

  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);

  const [form, setForm] = useState({
    name: "",
    category: "",
    price: "",
    comparePrice: "",
    stock: "0",
    description: "",
    culturalStory: "",
    status: "Draft",
  });

  const [images, setImages] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadCategories();
  }, []);

  async function loadCategories() {
    try {
      const res = await fetch("/api/categories");
      const data = await res.json();
      setCategories(data || []);
    } catch (err) {
      console.error("Failed to load categories:", err);
    }
  }

  useEffect(() => {
    if (!editId) return;

    async function fetchProduct() {
      try {
        const res = await fetch(`/api/products/${editId}`);
        if (!res.ok) return;

        const data = await res.json();

        setForm({
          name: data.name || "",
          category: data.category || "",
          price: data.price || "",
          comparePrice: data.comparePrice || "",
          stock: data.stock || 0,
          description: data.description || "",
          culturalStory: data.culturalStory || "",
          status: data.status || "Draft",
        });

        setImages(data.images || []);
      } catch (err) {
        console.error(err);
      }
    }

    fetchProduct();
  }, [editId]);

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function validate() {
    const newErrors = {};

    if (!form.name.trim()) newErrors.name = t("artisan.products.nameRequired");
    if (!form.category) newErrors.category = t("artisan.products.categoryRequired");
    if (!form.price || Number(form.price) <= 0) newErrors.price = t("artisan.products.priceRequired");
    if (!form.stock || Number(form.stock) < 0) newErrors.stock = t("artisan.products.stockRequired");
    if (images.length === 0 && !editId) newErrors.images = t("artisan.products.imagesRequired");

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleImageUpload(e) {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    try {
      setLoading(true);

      const signRes = await fetch("/api/cloudinary/signature", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder: "ceylon360/products" }),
      });

      const { signature, timestamp, cloudName, apiKey } = await signRes.json();

      const uploaded = await Promise.all(
        files.map(async (file) => {
          const formData = new FormData();
          formData.append("file", file);
          formData.append("api_key", apiKey);
          formData.append("timestamp", timestamp);
          formData.append("signature", signature);
          formData.append("folder", "ceylon360/products");

          const uploadRes = await fetch(
            `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
            { method: "POST", body: formData }
          );

          const data = await uploadRes.json();
          return data.secure_url;
        })
      );

      setImages((prev) => [...prev, ...uploaded]);
      toast.success(t("artisan.products.imagesUploaded"));
    } catch (err) {
      console.error(err);
      toast.error(t("artisan.products.imageUploadFailed"));
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (loading) return;
    if (!validate()) return;

    try {
      setLoading(true);

      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firebaseUID: firebaseUser?.uid,
          editId,
          product: {
            ...form,
            price: Number(form.price),
            comparePrice: Number(form.comparePrice || 0),
            stock: Number(form.stock),
            images,
          },
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || t("artisan.products.saveFailed"));
      }

      toast.success(editId ? t("artisan.products.updated") : t("artisan.products.created"));
      router.push("/artisan/products");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f2ed] flex flex-col">
      <Navbar />

      <div className="flex flex-1 pt-16">
        <ArtisanSidebar />
        <main className="flex-1 p-8 overflow-x-hidden flex justify-center">
          <form onSubmit={handleSubmit} className="w-full max-w-3xl bg-white border border-[#e7e2dc] rounded-3xl p-10">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-[#f3e6e9] flex items-center justify-center">
                <Box size={20} className="text-[#8b2942]" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-[#3b2f2a]">
                  {editId ? t("artisan.products.editProduct") : t("artisan.products.addProduct")}
                </h1>
                <p className="text-sm text-[#7a6f66]">
                  {editId ? t("artisan.products.updateDetails") : t("artisan.products.addToShop")}
                </p>
              </div>
            </div>

            <div className="mt-8">
              <Label>{t("artisan.products.productImages")} *</Label>

              <label className="mt-3 block h-32 w-32 rounded-2xl border border-dashed border-[#d6cec6] bg-[#faf7f4] flex flex-col items-center justify-center cursor-pointer hover:bg-[#f2ece7] transition">
                <Upload size={24} className="text-[#7a6f66]" />
                <span className="text-xs text-[#7a6f66] mt-2">{t("artisan.products.addImages")}</span>
                <input type="file" multiple className="hidden" onChange={handleImageUpload} accept="image/*" />
              </label>

              {errors.images && <Error>{errors.images}</Error>}

              {images.length > 0 && (
                <div className="grid grid-cols-3 gap-3 mt-4">
                  {images.map((img, i) => (
                    <img key={i} src={img} className="h-20 w-full object-cover rounded-lg" />
                  ))}
                </div>
              )}
            </div>

            <Input
              label={t("artisan.products.productName")}
              value={form.name}
              onChange={(v) => handleChange("name", v)}
              error={errors.name}
            />

            <div className="mt-6">
              <Label>{t("artisan.products.category")} *</Label>
              <div className="relative mt-2">
                <select
                  value={form.category}
                  onChange={(e) => handleChange("category", e.target.value)}
                  className="w-full h-11 rounded-xl bg-[#f4f1ed] border border-[#e7e2dc] px-4 focus:outline-none focus:border-[#8b2942]"
                >
                  <option value="">{t("artisan.products.selectCategory")}</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              {errors.category && <Error>{errors.category}</Error>}
            </div>

            <div className="grid md:grid-cols-2 gap-6 mt-6">
              <Input
                label={t("artisan.products.price")}
                type="number"
                value={form.price}
                onChange={(v) => handleChange("price", v)}
                error={errors.price}
              />
              <Input
                label={t("artisan.products.comparePrice")}
                type="number"
                value={form.comparePrice}
                onChange={(v) => handleChange("comparePrice", v)}
              />
            </div>

            <Input
              label={t("artisan.products.stock")}
              type="number"
              value={form.stock}
              onChange={(v) => handleChange("stock", v)}
              error={errors.stock}
            />

            <Textarea
              label={t("artisan.products.description")}
              value={form.description}
              onChange={(v) => handleChange("description", v)}
            />

            <Textarea
              label={t("artisan.products.culturalStory")}
              value={form.culturalStory}
              onChange={(v) => handleChange("culturalStory", v)}
            />

            <div className="mt-6">
              <Label>{t("artisan.products.status")}</Label>
              <select
                value={form.status}
                onChange={(e) => handleChange("status", e.target.value)}
                className="w-full mt-2 h-11 rounded-xl bg-[#f4f1ed] border border-[#e7e2dc] px-4 focus:outline-none focus:border-[#8b2942]"
              >
                <option>Draft</option>
                <option>Published</option>
              </select>
            </div>

            <div className="flex justify-between items-center mt-10">
              <button
                type="button"
                onClick={() => router.back()}
                className="text-sm text-[#8b2942] hover:underline"
              >
                {t("common.cancel")}
              </button>

              <button
                type="submit"
                disabled={loading}
                className={`h-12 px-10 rounded-full font-semibold text-white ${loading ? "bg-gray-400 cursor-not-allowed" : "bg-[#8b2942] hover:bg-[#6d1f35]"
                  }`}
              >
                {loading ? t("common.saving") : editId ? t("common.update") : t("artisan.products.create")}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div >
  );
}

export default function AddProductPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f6f2ed] flex items-center justify-center">Loading...</div>}>
      <AddProductContent />
    </Suspense>
  );
}

function Label({ children }) {
  return <label className="block text-sm font-medium text-[#3b2f2a] mt-6">{children}</label>;
}

function Input({ label, value, onChange, error, type = "text" }) {
  return (
    <div className="mt-6">
      <Label>{label}</Label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full mt-2 h-11 rounded-xl bg-[#f4f1ed] border border-[#e7e2dc] px-4 focus:outline-none focus:border-[#8b2942]"
      />
      {error && <Error>{error}</Error>}
    </div>
  );
}

function Textarea({ label, value, onChange }) {
  return (
    <div className="mt-6">
      <Label>{label}</Label>
      <textarea
        rows={4}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full mt-2 rounded-xl bg-[#f4f1ed] border border-[#e7e2dc] px-4 py-3 focus:outline-none focus:border-[#8b2942]"
      />
    </div>
  );
}

function Error({ children }) {
  return <p className="text-xs text-red-600 mt-1">{children}</p>;
}