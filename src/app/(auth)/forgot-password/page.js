"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, ArrowLeft, ShoppingBag, CheckCircle, AlertCircle } from "lucide-react";
import AuthInput from "@/components/auth/AuthInput";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Link from "next/link";
import { toast } from "sonner";
import { getAuth, sendPasswordResetEmail } from "firebase/auth";
import { useTranslation } from "@/hooks/useTranslation";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [errorDetails, setErrorDetails] = useState("");

  function validate() {
    if (!email) {
      toast.error(t("forgot.emailRequired"));
      return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error(t("forgot.invalidEmail"));
      return false;
    }
    
    return true;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (loading) return;
    if (!validate()) return;

    setLoading(true);
    setErrorDetails("");

    try {
      const auth = getAuth();
      
      const actionCodeSettings = {
        url: `${window.location.origin}/login`,
        handleCodeInApp: false,
      };

      console.log("Attempting to send reset email to:", email);
      
      await sendPasswordResetEmail(auth, email, actionCodeSettings);
      
      console.log("Reset email sent successfully");
      setEmailSent(true);
      toast.success(t("forgot.emailSent"));
      
    } catch (error) {
      console.error("Password reset error details:", {
        code: error.code,
        message: error.message,
        stack: error.stack
      });
      
      setErrorDetails(error.message);
      
      switch (error.code) {
        case 'auth/user-not-found':
          toast.error(t("forgot.userNotFound"));
          break;
        case 'auth/invalid-email':
          toast.error(t("forgot.invalidEmail"));
          break;
        case 'auth/too-many-requests':
          toast.error(t("forgot.tooManyRequests"));
          break;
        case 'auth/missing-android-pkg-name':
        case 'auth/missing-ios-bundle-id':
        case 'auth/invalid-dynamic-link-domain':
          toast.error(t("forgot.configIssue"));
          break;
        case 'auth/unauthorized-continue-uri':
          toast.error(t("forgot.unauthorizedUri"));
          break;
        default:
          toast.error(t("forgot.failed") + error.message);
      }
    } finally {
      setLoading(false);
    }
  }

  async function checkEmailExists() {
    try {
      const response = await fetch('/api/auth/check-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      
      const data = await response.json();
      
      if (data.exists) {
        toast.success(t("forgot.emailExists"));
      } else {
        toast.error(t("forgot.emailNotFound"));
      }
    } catch (err) {
      console.error("Check email error:", err);
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f2ed] flex flex-col">
      <Navbar />

      <main className="flex-1 pt-28 pb-20 flex items-center justify-center px-4">
        <div className="w-full max-w-lg">
          
          {/* Back Button */}
          <button
            onClick={() => router.back()}
            className="mb-6 flex items-center gap-2 text-sm text-[#7a6f66] hover:text-[#8b2942] transition"
          >
            <ArrowLeft size={16} />
            {t("forgot.backToLogin")}
          </button>

          <div className="bg-white rounded-3xl border border-[#e6ddd6] p-12 shadow-sm text-center">
            
            {/* Icon */}
            <div className="mx-auto h-20 w-20 rounded-full bg-[#f3e6e9] flex items-center justify-center mb-6">
              {emailSent ? (
                <CheckCircle className="text-[#8b2942]" size={32} />
              ) : (
                <ShoppingBag className="text-[#8b2942]" size={32} />
              )}
            </div>

            {/* Heading */}
            <h1 className="text-4xl font-display font-bold text-[#3b2f2a]">
              {emailSent ? t("forgot.checkEmail") : t("forgot.title")}
            </h1>

            <p className="mt-4 text-base text-[#7a6f66] leading-relaxed">
              {emailSent 
                ? `${t("forgot.sentTo")} ${email}`
                : t("forgot.description")
              }
            </p>

            {!emailSent ? (
              /* Reset Form */
              <form onSubmit={handleSubmit} className="mt-10 text-left">
                
                <AuthInput
                  label={t("forgot.emailLabel")}
                  type="email"
                  placeholder={t("forgot.emailPlaceholder")}
                  icon={<Mail size={18} />}
                  value={email}
                  onChange={setEmail}
                />

                {/* Debug info - remove in production */}
                {errorDetails && process.env.NODE_ENV === 'development' && (
                  <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-left">
                    <p className="text-xs text-red-600 font-medium flex items-center gap-1">
                      <AlertCircle size={12} />
                      {t("forgot.errorDetails")}
                    </p>
                    <p className="text-xs text-red-500 mt-1 break-words">{errorDetails}</p>
                  </div>
                )}

                {/* Debug button - remove in production */}
                {process.env.NODE_ENV === 'development' && (
                  <button
                    type="button"
                    onClick={checkEmailExists}
                    className="mt-2 text-xs text-[#7a6f66] hover:text-[#8b2942]"
                  >
                    {t("forgot.checkEmailDebug")}
                  </button>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-14 rounded-2xl bg-[#8b2942] text-white font-semibold text-base hover:opacity-95 transition disabled:opacity-50 disabled:cursor-not-allowed mt-6"
                >
                  {loading ? t("forgot.sending") : t("forgot.sendLink")}
                </button>
              </form>
            ) : (
              /* Success State */
              <div className="mt-10 space-y-6">
                
                {/* Email Info Card */}
                <div className="bg-[#faf7f4] border border-[#e6ddd6] rounded-2xl p-6 text-left">
                  <p className="text-sm text-[#3b2f2a] font-medium mb-2">
                    📧 {t("forgot.whatHappensNext")}
                  </p>
                  <ul className="text-xs text-[#7a6f66] space-y-2">
                    <li className="flex items-start gap-2">
                      <span className="text-[#8b2942]">1.</span>
                      <span>{t("forgot.step1")}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#8b2942]">2.</span>
                      <span>{t("forgot.step2")}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#8b2942]">3.</span>
                      <span>{t("forgot.step3")}</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-[#8b2942]">4.</span>
                      <span>{t("forgot.step4")}</span>
                    </li>
                  </ul>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  <button
                    onClick={() => router.push("/login")}
                    className="w-full h-14 rounded-2xl bg-[#8b2942] text-white font-semibold text-base hover:opacity-95 transition"
                  >
                    {t("forgot.returnToLogin")}
                  </button>

                  <button
                    onClick={() => setEmailSent(false)}
                    className="w-full text-sm text-[#8b2942] hover:underline"
                  >
                    {t("forgot.tryDifferentEmail")}
                  </button>
                </div>
              </div>
            )}

            {/* Help Link */}
            <div className="mt-8 pt-6 border-t border-[#e6ddd6]">
              <p className="text-sm text-[#7a6f66]">
                {t("forgot.needHelp")}{" "}
                <Link href="/contact" className="text-[#8b2942] font-medium hover:underline">
                  {t("forgot.contactSupport")}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}