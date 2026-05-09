"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Store, Plus, X, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/state/auth/AuthProvider";
import { toast } from "sonner";
import Link from "next/link";
import { useTranslation } from "@/hooks/useTranslation";

export default function ArtisanRegisterStep1() {
  const { t } = useTranslation();
  const router = useRouter();
  const { registerArtisan } = useAuth();

  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });

  function validate() {
    if (!form.name.trim()) {
      toast.error(t("artisan.registerStep1.nameRequired"));
      return false;
    }
    if (!/\S+@\S+\.\S+/.test(form.email)) {
      toast.error(t("artisan.registerStep1.validEmail"));
      return false;
    }
    if (form.password.length < 6) {
      toast.error(t("artisan.registerStep1.passwordLength"));
      return false;
    }
    if (form.password !== form.confirm) {
      toast.error(t("artisan.registerStep1.passwordMismatch"));
      return false;
    }
    return true;
  }

  async function handleSubmit() {
    if (loading) return;

    if (!validate()) return;

    try {
      setLoading(true);
      const user = await registerArtisan(form.name, form.email, form.password);

      if (user) {
        toast.success(t("artisan.registerStep1.accountCreated"));
        router.replace("/artisan/register/profile");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f2ed] flex flex-col">
      <Navbar />
      <main className="flex-1 pt-28 pb-20 flex items-center justify-center px-4">
        <div className="w-full max-w-lg bg-white rounded-3xl border border-[#e5ddd5] p-12 shadow-sm">
          <div className="flex justify-center">
            <div className="h-16 w-16 rounded-full bg-[#f3e6e9] flex items-center justify-center">
              <Store className="text-[#8b2942]" size={28} />
            </div>
          </div>

          <h1 className="text-3xl font-display font-bold text-center mt-6 text-[#3b2f2a]">
            {t("artisan.registerStep1.becomeArtisan")}
          </h1>

          <p className="text-center text-sm text-[#7a6f66] mt-2">
            {t("artisan.registerStep1.joinCommunity")}
          </p>

          <div className="space-y-6 mt-8">
            <input
              placeholder={t("artisan.registerStep1.fullName")}
              className="w-full h-12 border px-4 rounded-xl"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <input
              placeholder={t("artisan.registerStep1.email")}
              type="email"
              className="w-full h-12 border px-4 rounded-xl"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <input
              type="password"
              placeholder={t("artisan.registerStep1.password")}
              className="w-full h-12 border px-4 rounded-xl"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            <input
              type="password"
              placeholder={t("artisan.registerStep1.confirmPassword")}
              className="w-full h-12 border px-4 rounded-xl"
              value={form.confirm}
              onChange={(e) => setForm({ ...form, confirm: e.target.value })}
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className={`w-full h-14 rounded-xl font-semibold mt-8
              ${loading ? "bg-gray-400 text-white/70 cursor-not-allowed" : "bg-[#8b2942] text-white hover:bg-[#6d1f35]"}`}
          >
            {loading ? t("artisan.registerStep1.creating") : t("artisan.registerStep1.continue")}
          </button>

          <div className="mt-6 text-center text-sm text-[#7a6f66]">
            {t("artisan.registerStep1.alreadyHaveAccount")}{" "}
            <Link href="/login" className="text-[#8b2942] font-semibold hover:underline">
              {t("artisan.registerStep1.signIn")}
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}