"use client";

import { useState } from "react";
import Navbar from "@/components/layout/Navbar";
import ArtisanSidebar from "@/components/artisan/ArtisanSidebar";
import { Plus, Loader2, AlertCircle } from "lucide-react";
import { useAuth } from "@/state/auth/AuthProvider";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/useTranslation";

export default function ArtisanCategoryRequestPage() {
  const { t } = useTranslation();
  const { firebaseUser, dbUser } = useAuth();
  const [categoryName, setCategoryName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const isApproved = dbUser?.artisanApproved === true;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!categoryName.trim()) {
      toast.error(t("artisan.categories.nameRequired"));
      return;
    }

    if (!isApproved) {
      toast.error(t("artisan.categories.approvalRequired"));
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: categoryName,
          description,
          submittedBy: firebaseUser?.uid,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success(t("artisan.categories.submitted"));
      setCategoryName("");
      setDescription("");
    } catch (err) {
      toast.error(err.message || t("artisan.categories.submitError"));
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
          <div className="w-full max-w-2xl bg-white border border-[#e7e2dc] rounded-3xl p-10">
            <h1 className="text-2xl font-semibold text-[#3b2f2a] mb-2">
              {t("artisan.categories.title")}
            </h1>
            <p className="text-sm text-[#7a6f66] mb-8">
              {t("artisan.categories.description")}
            </p>

            {!isApproved && (
              <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl flex items-start gap-3">
                <AlertCircle size={20} className="text-yellow-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-yellow-700">
                  {t("artisan.categories.pendingApproval")}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="text-sm font-medium text-[#3b2f2a]">
                  {t("artisan.categories.categoryName")} *
                </label>
                <input
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  placeholder={t("artisan.categories.namePlaceholder")}
                  className="w-full mt-2 h-11 rounded-xl bg-[#f4f1ed] border border-[#e7e2dc] px-4 focus:outline-none focus:border-[#8b2942]"
                  required
                  disabled={!isApproved}
                />
              </div>

              <div>
                <label className="text-sm font-medium text-[#3b2f2a]">
                  {t("artisan.categories.description")}
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  placeholder={t("artisan.categories.descriptionPlaceholder")}
                  className="w-full mt-2 rounded-xl bg-[#f4f1ed] border border-[#e7e2dc] px-4 py-3 focus:outline-none focus:border-[#8b2942]"
                  disabled={!isApproved}
                />
              </div>

              <button
                type="submit"
                disabled={loading || !isApproved}
                className="w-full h-12 bg-[#8b2942] text-white rounded-xl font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading && <Loader2 className="h-5 w-5 animate-spin" />}
                {loading ? t("artisan.categories.submitting") : t("artisan.categories.submit")}
              </button>
            </form>

            <p className="text-xs text-[#7a6f66] text-center mt-6">
              {t("artisan.categories.footer")}
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}