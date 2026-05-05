"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/state/auth/AuthProvider";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/useTranslation";

export default function ProfileTab() {
  const { t } = useTranslation();
  const { firebaseUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    about: "",
  });

  useEffect(() => {
    if (!firebaseUser) return;

    async function fetchProfile() {
      try {
        const res = await fetch("/api/profile", {
          headers: {
            "x-firebase-uid": firebaseUser.uid,
          },
        });

        const data = await res.json();

        if (!res.ok) throw new Error();

        setForm({
          name: data.name || "",
          email: data.email || "",
          phone: data.customerProfile?.phone || "",
          about: data.customerProfile?.about || "",
        });
      } catch (err) {
        console.error(err);
        toast.error(t("profile.loadError"));
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, [firebaseUser, t]);

  async function handleSave() {
    try {
      setSaving(true);

      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-firebase-uid": firebaseUser.uid,
        },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          about: form.about,
        }),
      });

      if (!res.ok) throw new Error();

      toast.success(t("profile.updated"));
    } catch (err) {
      console.error(err);
      toast.error(t("profile.updateError"));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="text-sm text-muted-foreground">{t("common.loading")}</div>;
  }

  return (
    <>
      <div className="text-xl font-semibold text-[#2c2c2c]">
        {t("profile.personalInfo")}
      </div>
      <div className="text-sm text-[#8a8a8a] mb-8">
        {t("profile.updateDetails")}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Input
          label={t("profile.fullName")}
          value={form.name}
          onChange={(v) => setForm((s) => ({ ...s, name: v }))}
        />
        <Input
          label={t("profile.email")}
          value={form.email}
          disabled
        />
      </div>

      <div className="mt-6">
        <Input
          label={t("profile.phoneNumber")}
          value={form.phone}
          onChange={(v) => setForm((s) => ({ ...s, phone: v }))}
        />
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="mt-8 px-6 py-3 rounded-lg bg-[#8b2942] text-white text-sm font-medium"
      >
        {saving ? t("profile.saving") : t("profile.saveChanges")}
      </button>
    </>
  );
}

function Input({ label, value, onChange, disabled }) {
  return (
    <div>
      <label className="text-sm font-medium text-[#2c2c2c]">{label}</label>
      <input
        value={value}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.value)}
        className="mt-2 w-full h-12 rounded-xl border border-[#ebe6e1] px-4 text-sm outline-none focus:border-[#8b2942]"
      />
    </div>
  );
}