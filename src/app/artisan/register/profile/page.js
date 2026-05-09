"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Store, Upload, User, Loader2, Plus, X, Search, AlertCircle, CheckCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/state/auth/AuthProvider";
import { toast } from "sonner";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useTranslation } from "@/hooks/useTranslation";

export default function ArtisanRegisterStep2() {
  const { t } = useTranslation();
  const router = useRouter();
  const { firebaseUser, loading: authLoading } = useAuth();

  const [form, setForm] = useState({
    fullName: "",
    craftType: "",
    province: "",
    city: "",
    story: "",
    phone: "",
    email: "",
    address: "",
  });

  const [profilePhoto, setProfilePhoto] = useState(null);
  const [workshopPhotos, setWorkshopPhotos] = useState([]);
  const [specialties, setSpecialties] = useState([""]);
  const [achievements, setAchievements] = useState([""]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [submittingCategory, setSubmittingCategory] = useState(false);
  const [pendingCategory, setPendingCategory] = useState(null);
  const [categorySearch, setCategorySearch] = useState("");
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!firebaseUser) {
      router.push("/login");
    }
  }, [firebaseUser, authLoading, router]);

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
    async function loadExistingProfile() {
      if (!firebaseUser) return;

      try {
        const res = await fetch("/api/artisan/profile?uid=" + firebaseUser.uid);
        if (!res.ok) return;

        const data = await res.json();

        if (data?.artisanProfile) {
          const p = data.artisanProfile;

          setForm({
            fullName: p.fullName || "",
            craftType: p.craftType || "",
            province: p.province || "",
            city: p.city || "",
            story: p.story || "",
            phone: p.phone || "",
            email: p.email || "",
            address: p.address || "",
          });

          setSelectedCategory(p.craftType || "");
          setSpecialties(p.specialties || [""]);
          setAchievements(p.achievements || [""]);
          setWorkshopPhotos(p.workshopPhotos || []);
          setProfilePhoto(p.profilePhoto || null);

          toast.info(t("artisan.register.progressRestored"));
        }
      } catch {
        toast.error(t("artisan.register.loadError"));
      }
    }

    loadExistingProfile();
  }, [firebaseUser, t]);

  const filteredCategories = categories.filter(cat =>
    cat.name.toLowerCase().includes(categorySearch.toLowerCase())
  );
 
  async function submitNewCategory() {
    if (!customCategory.trim()) {
      toast.error(t("artisan.register.categoryNameRequired"));
      return;
    }

    setSubmittingCategory(true);

    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: customCategory,
          description: `${t("artisan.register.customCategoryDesc")} ${form.fullName || "artisan"}`,
          submittedBy: firebaseUser?.uid,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || t("artisan.register.categorySubmitError"));
        return;
      }

      setPendingCategory({
        name: customCategory,
        status: "pending",
      });

      setCustomCategory("");
      setShowNewCategory(false);
      toast.success(t("artisan.register.categorySubmitted"));
      
    } catch (err) {
      toast.error(t("artisan.register.categorySubmitError"));
    } finally {
      setSubmittingCategory(false);
    }
  }

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function validate() {
    const newErrors = {};

    if (!profilePhoto) newErrors.profilePhoto = t("artisan.register.profilePhotoRequired");
    if (!form.fullName.trim()) newErrors.fullName = t("artisan.register.required");
    if (!selectedCategory && !customCategory) newErrors.craftType = t("artisan.register.categoryRequired");
    if (!form.province.trim()) newErrors.province = t("artisan.register.required");
    if (!form.city.trim()) newErrors.city = t("artisan.register.required");
    if (form.story.trim().length < 100) newErrors.story = t("artisan.register.storyMinLength");
    if (!form.phone.trim()) newErrors.phone = t("artisan.register.required");
    if (!form.email.trim()) newErrors.email = t("artisan.register.required");
    if (workshopPhotos.length < 1) newErrors.workshopPhotos = t("artisan.register.workshopPhotosRequired");

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (loading) return;
    if (!validate()) return;

    setLoading(true);

    try {
      const craftCategory = selectedCategory || customCategory;

      const res = await fetch("/api/artisan/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firebaseUID: firebaseUser.uid,
          profile: {
            ...form,
            craftType: craftCategory,
            specialties: specialties.filter(s => s.trim()),
            achievements: achievements.filter(a => a.trim()),
            workshopPhotos,
            profilePhoto,
            pendingCategory: pendingCategory ? {
              name: pendingCategory.name,
              submittedAt: new Date(),
            } : null,
          },
        }),
      });

      if (!res.ok) throw new Error();

      await signOut(auth);
      toast.success(t("artisan.register.completed"));
      router.push("/");
    } catch {
      toast.error(t("artisan.register.error"));
    } finally {
      setLoading(false);
    }
  }

  async function uploadImage(file, folder) {
    try {
      const signRes = await fetch("/api/cloudinary/signature", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder }),
      });

      if (!signRes.ok) throw new Error("Signature failed");

      const { signature, timestamp, cloudName, apiKey } = await signRes.json();

      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", apiKey);
      formData.append("timestamp", timestamp);
      formData.append("signature", signature);
      formData.append("folder", folder);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`,
        { method: "POST", body: formData }
      );

      if (!uploadRes.ok) throw new Error("Upload failed");

      const uploadData = await uploadRes.json();
      return uploadData.secure_url;
    } catch (err) {
      console.error("Upload error:", err);
      throw err;
    }
  }

  async function handleProfileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const url = await uploadImage(file, "ceylon360/artisans/profile");
      setProfilePhoto(url);
      toast.success(t("artisan.register.profileImageUploaded"));
    } catch {
      toast.error(t("artisan.register.uploadFailed"));
    }
  }

  async function handleWorkshopUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    if (workshopPhotos.length >= 1) {
      toast.error(t("artisan.register.oneImageAllowed"));
      return;
    }

    try {
      setLoading(true);
      const url = await uploadImage(file, "ceylon360/artisans/workshops");
      setWorkshopPhotos([url]);
      toast.success(t("artisan.register.workshopImageUploaded"));
    } catch {
      toast.error(t("artisan.register.workshopUploadFailed"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f2ed] flex flex-col">
      <Navbar />

      <main className="flex-1 pt-28 pb-20 px-4 flex justify-center">
        <form onSubmit={handleSubmit} className="w-full max-w-3xl bg-white border border-[#e7e2dc] rounded-3xl p-10">
          <div className="text-center">
            <div className="mx-auto h-14 w-14 rounded-full bg-[#f3e6e9] flex items-center justify-center">
              <Store size={22} className="text-[#8b2942]" />
            </div>

            <h1 className="text-2xl font-semibold mt-6 text-[#3b2f2a]">
              {t("artisan.register.createProfile")}
            </h1>

            <p className="text-[#7a6f66] text-sm mt-2">
              {t("artisan.register.shareStory")}
            </p>

            <div className="h-1 w-8 bg-[#8b2942] mx-auto mt-4 rounded-full" />
          </div>

          <div className="mt-10">
            <Label>{t("artisan.register.profilePhoto")} *</Label>
            <p className="text-xs text-[#7a6f66] mt-1">
              {t("artisan.register.uploadProfessionalPhoto")}
            </p>

            <div className="mt-4">
              <label className="h-28 w-28 rounded-2xl border border-dashed border-[#d6cec6] bg-[#faf7f4] flex items-center justify-center cursor-pointer overflow-hidden">
                {profilePhoto ? (
                  <img src={profilePhoto} alt="preview" className="h-full w-full object-cover" />
                ) : (
                  <div className="text-center text-[#7a6f66] text-xs">
                    <User size={20} className="mx-auto mb-1" />
                    {t("artisan.register.uploadPhoto")}
                  </div>
                )}
                <input type="file" className="hidden" onChange={handleProfileUpload} accept="image/*" />
              </label>
              {errors.profilePhoto && <Error>{errors.profilePhoto}</Error>}
            </div>
          </div>

          <Input
            label={t("artisan.register.fullName")}
            value={form.fullName}
            onChange={(v) => handleChange("fullName", v)}
            error={errors.fullName}
          />

          <div className="mt-6">
            <Label>{t("artisan.register.craftCategory")} *</Label>
            <p className="text-xs text-[#7a6f66] mt-1">
              {t("artisan.register.selectOrRequest")}
            </p>

            {pendingCategory ? (
              <div className="mt-3 p-4 bg-yellow-50 border border-yellow-200 rounded-xl flex items-start gap-3">
                <AlertCircle size={20} className="text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-yellow-800">{t("artisan.register.categoryPending")}</p>
                  <p className="text-sm text-yellow-700 mt-1">
                    {t("artisan.register.categoryPendingDesc", { name: pendingCategory.name })}
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="relative mt-2">
                  <div
                    className="w-full h-11 rounded-xl bg-[#f4f1ed] border border-[#e7e2dc] px-4 flex items-center justify-between cursor-pointer"
                    onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
                  >
                    <span className={selectedCategory ? "text-[#3b2f2a]" : "text-[#7a6f66]"}>
                      {selectedCategory || t("artisan.register.selectCategory")}
                    </span>
                    <span>▼</span>
                  </div>

                  {showCategoryDropdown && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-[#e7e2dc] rounded-xl shadow-lg max-h-60 overflow-y-auto">
                      <div className="p-2 sticky top-0 bg-white border-b border-[#e7e2dc]">
                        <div className="relative">
                          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7a6f66]" />
                          <input
                            value={categorySearch}
                            onChange={(e) => setCategorySearch(e.target.value)}
                            placeholder={t("artisan.register.searchCategories")}
                            className="w-full h-8 pl-8 pr-3 text-sm rounded-lg bg-[#f4f1ed] border border-[#e7e2dc] focus:outline-none focus:border-[#8b2942]"
                            onClick={(e) => e.stopPropagation()}
                          />
                        </div>
                      </div>

                      {filteredCategories.length === 0 ? (
                        <div className="p-4 text-center text-sm text-[#7a6f66]">
                          {t("artisan.register.noCategories")}
                        </div>
                      ) : (
                        filteredCategories.map((cat) => (
                          <button
                            key={cat._id}
                            type="button"
                            className="w-full text-left px-4 py-2 hover:bg-[#faf7f4] text-sm"
                            onClick={() => {
                              setSelectedCategory(cat.name);
                              setShowCategoryDropdown(false);
                              setCategorySearch("");
                            }}
                          >
                            {cat.name}
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-3">
                  {!showNewCategory ? (
                    <button
                      type="button"
                      onClick={() => setShowNewCategory(true)}
                      className="text-sm text-[#8b2942] hover:underline flex items-center gap-1"
                    >
                      <Plus size={14} />
                      {t("artisan.register.requestNewCategory")}
                    </button>
                  ) : (
                    <div className="mt-3 p-4 bg-[#faf7f4] rounded-xl">
                      <p className="text-sm font-medium mb-2">{t("artisan.register.requestNew")}</p>
                      <div className="flex gap-2">
                        <input
                          value={customCategory}
                          onChange={(e) => setCustomCategory(e.target.value)}
                          placeholder={t("artisan.register.categoryPlaceholder")}
                          className="flex-1 h-10 px-3 rounded-lg bg-white border border-[#e7e2dc] text-sm"
                        />
                        <button
                          type="button"
                          onClick={submitNewCategory}
                          disabled={submittingCategory}
                          className="px-4 h-10 bg-[#8b2942] text-white rounded-lg text-sm whitespace-nowrap"
                        >
                          {submittingCategory ? t("artisan.register.submitting") : t("artisan.register.submit")}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowNewCategory(false)}
                        className="mt-2 text-xs text-[#7a6f66] hover:underline"
                      >
                        {t("common.cancel")}
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}

            {errors.craftType && <Error>{errors.craftType}</Error>}
          </div>

          <div className="grid md:grid-cols-2 gap-6 mt-6">
            <Input
              label={t("artisan.register.province")}
              value={form.province}
              onChange={(v) => handleChange("province", v)}
              placeholder={t("artisan.register.provincePlaceholder")}
              error={errors.province}
            />
            <Input
              label={t("artisan.register.city")}
              value={form.city}
              onChange={(v) => handleChange("city", v)}
              placeholder={t("artisan.register.cityPlaceholder")}
              error={errors.city}
            />
          </div>

          <div className="mt-6">
            <Label>{t("artisan.register.myStory")} *</Label>
            <textarea
              rows={5}
              value={form.story}
              onChange={(e) => handleChange("story", e.target.value)}
              className="w-full mt-2 rounded-xl bg-[#f4f1ed] border border-[#e7e2dc] px-4 py-3 focus:outline-none focus:border-[#8b2942]"
              placeholder={t("artisan.register.storyPlaceholder")}
            />
            <p className="text-xs text-[#7a6f66] mt-2">{t("artisan.register.minChars")}</p>
            {errors.story && <Error>{errors.story}</Error>}
          </div>

          <SectionTitle>{t("artisan.register.specialties")}</SectionTitle>
          {specialties.map((sp, i) => (
            <div key={i} className="flex gap-2 mt-3">
              <input
                value={sp}
                onChange={(v) => {
                  const arr = [...specialties];
                  arr[i] = v.target.value;
                  setSpecialties(arr);
                }}
                placeholder={`${t("artisan.register.specialty")} ${i + 1}`}
                className="flex-1 h-10 rounded-lg bg-[#f4f1ed] border border-[#e7e2dc] px-3 text-sm"
              />
              {specialties.length > 1 && (
                <button
                  type="button"
                  onClick={() => setSpecialties(specialties.filter((_, idx) => idx !== i))}
                  className="px-3 text-[#7a6f66] hover:text-red-600"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          ))}
          <AddBtn onClick={() => setSpecialties([...specialties, ""])}>{t("artisan.register.addSpecialty")}</AddBtn>

          <SectionTitle>{t("artisan.register.achievements")}</SectionTitle>
          {achievements.map((ac, i) => (
            <div key={i} className="flex gap-2 mt-3">
              <input
                value={ac}
                onChange={(v) => {
                  const arr = [...achievements];
                  arr[i] = v.target.value;
                  setAchievements(arr);
                }}
                placeholder={t("artisan.register.achievementPlaceholder")}
                className="flex-1 h-10 rounded-lg bg-[#f4f1ed] border border-[#e7e2dc] px-3 text-sm"
              />
              {achievements.length > 1 && (
                <button
                  type="button"
                  onClick={() => setAchievements(achievements.filter((_, idx) => idx !== i))}
                  className="px-3 text-[#7a6f66] hover:text-red-600"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          ))}
          <AddBtn onClick={() => setAchievements([...achievements, ""])}>{t("artisan.register.addAchievement")}</AddBtn>

          <SectionTitle>{t("artisan.register.workshopPhotos")} *</SectionTitle>
          <label className="mt-3 block h-36 border border-dashed border-[#d6cec6] rounded-2xl bg-[#faf7f4] flex flex-col items-center justify-center text-[#7a6f66] cursor-pointer hover:bg-[#f2ece7] transition">
            <Upload size={24} />
            <span className="text-xs mt-2">{t("artisan.register.clickToUpload")}</span>
            <input type="file" className="hidden" onChange={handleWorkshopUpload} accept="image/*" />
          </label>

          {workshopPhotos.length > 0 && (
            <div className="grid grid-cols-3 gap-3 mt-4">
              {workshopPhotos.map((img, i) => (
                <img key={i} src={img} className="h-20 w-full object-cover rounded-lg" />
              ))}
            </div>
          )}
          {errors.workshopPhotos && <Error>{errors.workshopPhotos}</Error>}

          <SectionTitle>{t("artisan.register.contactInfo")}</SectionTitle>
          <Input
            label={t("artisan.register.phoneNumber")}
            value={form.phone}
            onChange={(v) => handleChange("phone", v)}
            placeholder="+94 XX XXX XXXX"
            error={errors.phone}
          />
          <Input
            label={t("artisan.register.emailAddress")}
            value={form.email}
            onChange={(v) => handleChange("email", v)}
            placeholder="your@email.com"
            error={errors.email}
          />
          <Input
            label={t("artisan.register.workshopAddress")}
            value={form.address}
            onChange={(v) => handleChange("address", v)}
            placeholder={t("artisan.register.addressPlaceholder")}
          />

          <button
            type="submit"
            disabled={loading}
            className={`w-full mt-8 h-12 rounded-xl font-semibold flex items-center justify-center gap-2
              ${loading ? "bg-gray-400 cursor-not-allowed text-white/70" : "bg-[#8b2942] hover:bg-[#6d1f35] text-white"}`}
          >
            {loading && <Loader2 className="h-5 w-5 animate-spin" />}
            {loading ? t("artisan.register.saving") : t("artisan.register.createProfile")}
          </button>

          <p className="text-center text-xs text-[#7a6f66] mt-4">
            {pendingCategory 
              ? t("artisan.register.profileWillBeReviewed")
              : t("artisan.register.afterCreating")}
          </p>
        </form>
      </main>

      <Footer />
    </div>
  );
}

function Label({ children }) {
  return <label className="block text-sm font-medium text-[#3b2f2a] mt-6">{children}</label>;
}

function Input({ label, value, onChange, placeholder, error, type = "text" }) {
  return (
    <div className="mt-6">
      {label && <Label>{label}</Label>}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full mt-2 h-11 rounded-xl bg-[#f4f1ed] border border-[#e7e2dc] px-4 focus:outline-none focus:border-[#8b2942]"
      />
      {error && <Error>{error}</Error>}
    </div>
  );
}

function SectionTitle({ children }) {
  return <h2 className="mt-8 text-sm font-medium text-[#3b2f2a]">{children}</h2>;
}

function AddBtn({ children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full mt-3 h-10 border border-dashed border-[#d6cec6] rounded-xl text-xs text-[#7a6f66] hover:bg-[#faf7f4] transition"
    >
      {children}
    </button>
  );
}

function Error({ children }) {
  return <p className="text-xs text-red-600 mt-1">{children}</p>;
}