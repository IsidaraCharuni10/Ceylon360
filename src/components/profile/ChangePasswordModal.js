"use client";

import { useState } from "react";
import { Lock, X } from "lucide-react";
import { useAuth } from "@/state/auth/AuthProvider";
import {
  getAuth,
  updatePassword,
  sendPasswordResetEmail,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from "firebase/auth";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/useTranslation";

export default function ChangePasswordModal({ onClose }) {
  const { t } = useTranslation();
  const { firebaseUser } = useAuth();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const isGoogleUser = firebaseUser?.providerData?.some(
    (p) => p.providerId === "google.com"
  );

  async function handleUpdate() {
    if (!firebaseUser) return;

    if (!newPassword || newPassword.length < 6) {
      toast.error(t("profile.passwordLength"));
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error(t("profile.passwordMismatch"));
      return;
    }

    try {
      setLoading(true);

      if (isGoogleUser) {
        await sendPasswordResetEmail(getAuth(), firebaseUser.email);
        toast.success(t("profile.resetEmailSent"));
        onClose();
        return;
      }

      const credential = EmailAuthProvider.credential(
        firebaseUser.email,
        currentPassword
      );

      await reauthenticateWithCredential(firebaseUser, credential);
      await updatePassword(firebaseUser, newPassword);

      toast.success(t("profile.passwordUpdated"));
      onClose();

    } catch (err) {
      console.error(err);

      if (err.code === "auth/wrong-password") {
        toast.error(t("profile.incorrectPassword"));
      } else {
        toast.error(t("profile.updateFailed"));
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white w-[480px] rounded-2xl p-8 shadow-xl">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2 text-lg font-semibold">
            <Lock className="h-5 w-5 text-[#8b2942]" />
            {t("profile.changePassword")}
          </div>
          <X className="cursor-pointer" onClick={onClose} />
        </div>

        <p className="text-sm text-[#8a8a8a] mt-2">
          {t("profile.enterNewPassword")}
        </p>

        <div className="mt-6 space-y-5">

          {!isGoogleUser && (
            <Input
              label={t("profile.currentPassword")}
              value={currentPassword}
              onChange={setCurrentPassword}
            />
          )}

          <Input
            label={t("profile.newPassword")}
            value={newPassword}
            onChange={setNewPassword}
          />

          <Input
            label={t("profile.confirmNewPassword")}
            value={confirmPassword}
            onChange={setConfirmPassword}
          />

          <p className="text-xs text-[#8a8a8a]">
            {t("profile.passwordHint")}
          </p>
        </div>

        <div className="mt-8 flex justify-end gap-4">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl border border-[#8b2942] text-[#8b2942] text-sm"
          >
            {t("common.cancel")}
          </button>

          <button
            onClick={handleUpdate}
            disabled={loading}
            className="px-6 py-2 rounded-xl bg-[#8b2942] text-white text-sm"
          >
            {loading ? t("profile.updating") : t("profile.updatePassword")}
          </button>
        </div>
      </div>
    </div>
  );
}

function Input({ label, value, onChange }) {
  return (
    <div>
      <label className="text-sm font-medium">{label}</label>
      <input
        type="password"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={label}
        className="mt-2 w-full h-12 rounded-xl border border-[#e7e2dc] px-4 text-sm outline-none focus:border-[#8b2942]"
      />
    </div>
  );
}