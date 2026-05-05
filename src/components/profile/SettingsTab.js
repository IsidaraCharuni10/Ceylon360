"use client";

import { useState } from "react";
import EmailNotificationsModal from "./EmailNotificationsModal";
import ChangePasswordModal from "./ChangePasswordModal";
import { useAuth } from "@/state/auth/AuthProvider";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/hooks/useTranslation";

export default function SettingsTab() {
  const { t } = useTranslation();
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  const { logout, role, userData } = useAuth();
  const router = useRouter();

  async function handleSignOut() {
    await logout();

    if (userData?.registrationStep !== "completed") {
      if (role === "artisan") {
        router.push("/login");
      } else {
        router.push("/login");
      }
    } else {
      router.push("/");
    }
  }

  return (
    <>
      <div className="text-xl font-semibold text-[#2c2c2c]">
        {t("profile.accountSettings")}
      </div>
      <div className="text-sm text-[#8a8a8a] mb-8">
        {t("profile.managePreferences")}
      </div>

      <div
        onClick={() => setShowEmailModal(true)}
        className="rounded-2xl border border-[#ebe6e1] p-6 flex justify-between items-center mb-4 cursor-pointer hover:bg-[#faf7f4]"
      >
        <div>
          <div className="font-medium text-[#2c2c2c]">
            {t("profile.emailNotifications")}
          </div>
          <div className="text-sm text-[#8a8a8a]">
            {t("profile.emailNotificationsDesc")}
          </div>
        </div>
        <span className="text-sm font-medium text-[#8b2942]">
          {t("profile.configure")}
        </span>
      </div>

      <div
        onClick={() => setShowPasswordModal(true)}
        className="rounded-2xl border border-[#ebe6e1] p-6 flex justify-between items-center mb-4 cursor-pointer hover:bg-[#faf7f4]"
      >
        <div>
          <div className="font-medium text-[#2c2c2c]">
            {t("profile.changePassword")}
          </div>
          <div className="text-sm text-[#8a8a8a]">
            {t("profile.changePasswordDesc")}
          </div>
        </div>
        <span className="text-sm font-medium text-[#8b2942]">
          {t("profile.update")}
        </span>
      </div>

      <div className="mt-6 rounded-2xl border border-[#f3d6d6] bg-[#fff5f5] p-6 flex justify-between items-center">
        <div>
          <div className="font-medium text-[#c23b3b]">
            {t("profile.signOut")}
          </div>
          <div className="text-sm text-[#8a8a8a]">
            {t("profile.signOutDesc")}
          </div>
        </div>
        <button
          onClick={handleSignOut}
          className="px-5 py-2 rounded-full bg-[#e54848] text-white text-sm"
        >
          {t("profile.signOut")}
        </button>
      </div>

      {showEmailModal && (
        <EmailNotificationsModal onClose={() => setShowEmailModal(false)} />
      )}

      {showPasswordModal && (
        <ChangePasswordModal onClose={() => setShowPasswordModal(false)} />
      )}
    </>
  );
}