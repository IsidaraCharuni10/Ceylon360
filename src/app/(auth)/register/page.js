"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/state/auth/AuthProvider";
import AuthInput from "@/components/auth/AuthInput";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/useTranslation";

export default function CustomerRegister() {
  const router = useRouter();
  const { t } = useTranslation();
  const { registerCustomer } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });

  const [loading, setLoading] = useState(false);

  function validate() {
    if (!form.name.trim()) {
      toast.error(t("register.fullNameRequired"));
      return false;
    }

    if (!/\S+@\S+\.\S+/.test(form.email)) {
      toast.error(t("register.validEmailRequired"));
      return false;
    }

    if (form.password.length < 6) {
      toast.error(t("register.passwordLength"));
      return false;
    }

    if (form.password !== form.confirm) {
      toast.error(t("register.passwordsDoNotMatch"));
      return false;
    }

    return true;
  }

  async function handleRegister(e) {
    e.preventDefault();

    if (loading) return;
    if (!validate()) return;

    try {
      setLoading(true);

      const success = await registerCustomer(
        form.name,
        form.email,
        form.password
      );

      if (success) {
        router.replace("/login");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f2ed] flex flex-col">
      <Navbar />

      <main className="flex-1 pt-28 pb-20 flex items-center justify-center px-4">
        <div className="w-full max-w-lg bg-white rounded-3xl border border-[#e6ddd6] p-12 shadow-sm">

          <h1 className="text-4xl font-display font-bold text-center text-[#3b2f2a]">
            {t("register.createAccount")}
          </h1>

          <form onSubmit={handleRegister} className="space-y-6 mt-8">

            <AuthInput
              label={t("register.fullName")}
              value={form.name}
              onChange={(v) => setForm({ ...form, name: v })}
            />

            <AuthInput
              label={t("register.email")}
              type="email"
              value={form.email}
              onChange={(v) => setForm({ ...form, email: v })}
            />

            <AuthInput
              label={t("register.password")}
              type="password"
              value={form.password}
              onChange={(v) => setForm({ ...form, password: v })}
            />

            <AuthInput
              label={t("register.confirmPassword")}
              type="password"
              value={form.confirm}
              onChange={(v) => setForm({ ...form, confirm: v })}
            />

            <button
              disabled={loading}
              className="w-full h-14 rounded-2xl bg-[#8b2942] text-white font-semibold text-base"
            >
              {loading ? t("register.creating") : t("register.createAccount")}
            </button>
          </form>

          <div className="mt-8 text-center">
            {t("register.alreadyHaveAccount")}{" "}
            <Link href="/login" className="text-[#8b2942] font-semibold">
              {t("register.signIn")}
            </Link>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}