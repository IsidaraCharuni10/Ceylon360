"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Mail, Lock, ShoppingBag } from "lucide-react";
import { useAuth } from "@/state/auth/AuthProvider";
import AuthInput from "@/components/auth/AuthInput";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/useTranslation";

export default function LoginPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const { loginWithEmail, loginWithGoogle } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  function validate() {
    if (!email || !password) {
      toast.error(t("login.allFieldsRequired"));
      return false;
    }
    return true;
  }

  async function handleLogin(e) {
    e.preventDefault();

    if (loading) return;

    if (!validate()) return;

    try {
      setLoading(true);

      const user = await loginWithEmail(email, password);

      if (!user) return;

      if (user.role === "admin") {
        router.replace("/admin/dashboard");
      } else {
        router.replace("/");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    const user = await loginWithGoogle();
    if (!user) return;

    if (user.role === "admin") router.push("/admin/dashboard");
    else router.push("/");
  }

  return (
    <div className="min-h-screen bg-[#f6f2ed] flex flex-col">
      <Navbar />

      <main className="flex-1 pt-28 pb-20 flex items-center justify-center px-4">
        <div className="w-full max-w-lg text-center">

          <div className="mx-auto h-20 w-20 rounded-full bg-[#f3e6e9] flex items-center justify-center mb-6">
            <ShoppingBag className="text-[#8b2942]" size={32} />
          </div>

          <h1 className="text-4xl font-display font-bold text-[#3b2f2a]">
            {t("login.welcomeBack")}
          </h1>

          <p className="mt-4 text-base text-[#7a6f66] leading-relaxed">
            {t("login.signInToContinue")}
          </p>

          <button
            onClick={handleGoogle}
            className="mt-10 w-full h-14 rounded-2xl border-2 border-[#8b2942] text-[#8b2942] font-medium flex items-center justify-center gap-3 hover:bg-[#faf4f6] transition"
          >
            <img
              src="https://www.svgrepo.com/show/475656/google-color.svg"
              className="h-5 w-5"
            />
            {t("login.continueWithGoogle")}
          </button>

          <div className="flex items-center gap-4 my-8">
            <div className="flex-1 h-px bg-[#e6ddd6]" />
            <span className="text-sm text-[#9c8f84]">{t("login.or")}</span>
            <div className="flex-1 h-px bg-[#e6ddd6]" />
          </div>

          <form onSubmit={handleLogin} className="space-y-6 text-left">

            <AuthInput
              label={t("login.emailLabel")}
              type="email"
              placeholder={t("login.emailPlaceholder")}
              icon={<Mail size={18} />}
              value={email}
              onChange={setEmail}
            />

            <div>
              <AuthInput
                label={t("login.passwordLabel")}
                type="password"
                placeholder={t("login.passwordPlaceholder")}
                icon={<Lock size={18} />}
                value={password}
                onChange={setPassword}
              />
              
              {/* Forgot Password Link */}
              <div className="mt-2 text-right">
                <Link 
                  href="/forgot-password"
                  className="text-sm text-[#8b2942] hover:underline"
                >
                  {t("login.forgotPassword")}
                </Link>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-14 rounded-2xl bg-[#8b2942] text-white font-semibold text-base hover:opacity-95 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? t("login.signingIn") : t("login.signIn")}
            </button>
          </form>

          <div className="mt-8 text-base text-[#7a6f66]">
            {t("login.noAccount")}{" "}
            <Link href="/register" className="text-[#8b2942] font-semibold">
              {t("login.createAccount")}
            </Link>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}