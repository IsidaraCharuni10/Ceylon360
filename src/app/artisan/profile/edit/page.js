"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/layout/Navbar";
import ArtisanSidebar from "@/components/artisan/ArtisanSidebar";
import { Store, Upload, Camera } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/state/auth/AuthProvider";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/useTranslation";

export default function ArtisanShopPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { firebaseUser, loading: authLoading } = useAuth();

  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    shopName: "",
    category: "",
    location: "",
    description: "",
    craftStory: "",
  });

  const [coverImage, setCoverImage] = useState(null);
  const [logo, setLogo] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (authLoading) return;

    if (!firebaseUser) {
      setLoading(false);
      return;
    }

    async function loadShop() {
      try {
        const res = await fetch("/api/artisan/shop", {
          headers: {
            "x-firebase-uid": firebaseUser.uid,
          },
        });

        if (!res.ok) throw new Error();

        const data = await res.json();

        if (data?.artisanShop) {
          const s = data.artisanShop;

          setForm({
            shopName: s.shopName ?? "",
            category: s.category ?? "",
            location: s.location ?? "",
            description: s.description ?? "",
            craftStory: s.craftStory ?? "",
          });

          setCoverImage(s.coverImage ?? null);
          setLogo(s.logo ?? null);
        }
      } catch (err) {
        console.error(err);
        toast.error(t("artisan.shop.loadError"));
      } finally {
        setLoading(false);
      }
    }

    loadShop();
  }, [firebaseUser, authLoading, t]);

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function validate() {
    const newErrors = {};
    if (!form.shopName.trim()) newErrors.shopName = t("artisan.shop.required");
    if (!form.category.trim()) newErrors.category = t("artisan.shop.required");
    if (!form.location.trim()) newErrors.location = t("artisan.shop.required");
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function uploadImage(file, folder) {
    const signRes = await fetch("/api/cloudinary/signature", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ folder }),
    });

    const { signature, timestamp, cloudName, apiKey } =
      await signRes.json();

    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", apiKey);
    formData.append("timestamp", timestamp);
    formData.append("signature", signature);
    formData.append("folder", folder);

    const uploadRes = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      { method: "POST", body: formData }
    );

    const data = await uploadRes.json();
    return data.secure_url;
  }

  async function handleCoverUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const url = await uploadImage(file, "ceylon360/shops/covers");
      setCoverImage(url);
      toast.success(t("artisan.shop.coverUploaded"));
    } catch {
      toast.error(t("artisan.shop.uploadFailed"));
    }
  }

  async function handleLogoUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const url = await uploadImage(file, "ceylon360/shops/logos");
      setLogo(url);
      toast.success(t("artisan.shop.logoUploaded"));
    } catch {
      toast.error(t("artisan.shop.uploadFailed"));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    if (!firebaseUser) {
      toast.error(t("artisan.shop.sessionExpired"));
      router.push("/login");
      return;
    }

    try {
      const res = await fetch("/api/artisan/shop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firebaseUID: firebaseUser.uid,
          shop: {
            ...form,
            coverImage,
            logo,
          },
        }),
      });

      if (!res.ok) throw new Error();

      toast.success(t("artisan.shop.updated"));
    } catch {
      toast.error(t("artisan.shop.saveError"));
    }
  }

  if (loading || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        {t("common.loading")}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f2ed] flex flex-col">
      <Navbar />
      <div className="flex flex-1 pt-16">
        <ArtisanSidebar />
        <main className="flex-1 p-8 overflow-x-hidden flex justify-center">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-4xl bg-white border border-[#e7e2dc] rounded-3xl p-10"
          >

            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-[#f3e6e9] flex items-center justify-center">
                <Store size={20} className="text-[#8b2942]" />
              </div>

              <div>
                <h1 className="text-xl font-semibold text-[#3b2f2a]">
                  {t("artisan.shop.editProfile")}
                </h1>
                <p className="text-sm text-[#7a6f66]">
                  {t("artisan.shop.updateInfo")}
                </p>
              </div>
            </div>

            <div className="mt-8">
              <Label>{t("artisan.shop.coverImage")}</Label>

              <label className="mt-3 block h-40 rounded-2xl border border-dashed border-[#d6cec6] bg-[#faf7f4] flex items-center justify-center cursor-pointer">
                {coverImage ? (
                  <img
                    src={coverImage}
                    className="h-full w-full object-cover rounded-2xl"
                  />
                ) : (
                  <div className="text-center text-[#7a6f66] text-sm">
                    <Upload size={24} className="mx-auto mb-2" />
                    {t("artisan.shop.clickToUpload")}
                  </div>
                )}
                <input
                  type="file"
                  className="hidden"
                  onChange={handleCoverUpload}
                />
              </label>
            </div>

            <div className="mt-8">
              <Label>{t("artisan.shop.logo")}</Label>

              <div className="flex items-center gap-6 mt-4">
                <label className="h-24 w-24 rounded-full bg-[#f4f1ed] border border-[#e7e2dc] flex items-center justify-center cursor-pointer overflow-hidden">
                  {logo ? (
                    <img
                      src={logo}
                      className="h-full w-full object-cover rounded-full"
                    />
                  ) : (
                    <Camera size={22} className="text-[#7a6f66]" />
                  )}
                  <input
                    type="file"
                    className="hidden"
                    onChange={handleLogoUpload}
                  />
                </label>

                <div className="text-sm text-[#7a6f66]">
                  {t("artisan.shop.clickForLogo")}
                  <div className="text-xs mt-1">
                    {t("artisan.shop.logoRecommendation")}
                  </div>
                </div>
              </div>
            </div>

            <Input
              label={t("artisan.shop.shopName")}
              value={form.shopName}
              onChange={(v) => handleChange("shopName", v)}
              error={errors.shopName}
              placeholder={t("artisan.shop.shopNamePlaceholder")}
            />

            <Input
              label={t("artisan.shop.craftCategory")}
              value={form.category}
              onChange={(v) => handleChange("category", v)}
              error={errors.category}
              placeholder={t("artisan.shop.categoryPlaceholder")}
            />

            <Input
              label={t("artisan.shop.location")}
              value={form.location}
              onChange={(v) => handleChange("location", v)}
              error={errors.location}
              placeholder={t("artisan.shop.locationPlaceholder")}
            />

            <Textarea
              label={t("artisan.shop.shopDescription")}
              value={form.description}
              onChange={(v) => handleChange("description", v)}
              placeholder={t("artisan.shop.descriptionPlaceholder")}
            />

            <Textarea
              label={t("artisan.shop.craftStory")}
              value={form.craftStory}
              onChange={(v) => handleChange("craftStory", v)}
              placeholder={t("artisan.shop.storyPlaceholder")}
            />

            <p className="text-xs text-[#7a6f66] mt-2">
              {t("artisan.shop.storyNote")}
            </p>

            <div className="flex justify-between items-center mt-10">
              <button
                type="button"
                className="text-sm text-[#8b2942]"
              >
                {t("common.cancel")}
              </button>

              <button
                type="submit"
                className="h-12 px-8 bg-[#8b2942] text-white rounded-full font-semibold"
              >
                {t("common.saveChanges")}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}

function Label({ children }) {
  return (
    <label className="block text-sm font-medium text-[#3b2f2a] mt-6">
      {children}
    </label>
  );
}

function Input({ label, value, onChange, placeholder, error }) {
  return (
    <div className="mt-6">
      <Label>{label}</Label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full mt-2 h-11 rounded-xl bg-[#f4f1ed] border border-[#e7e2dc] px-4"
      />
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
}

function Textarea({ label, value, onChange, placeholder }) {
  return (
    <div className="mt-6">
      <Label>{label}</Label>
      <textarea
        rows={4}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full mt-2 rounded-xl bg-[#f4f1ed] border border-[#e7e2dc] px-4 py-3"
      />
    </div>
  );
}