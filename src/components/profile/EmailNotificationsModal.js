"use client";

import { useState } from "react";
import { Bell, X } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

export default function EmailNotificationsModal({ onClose }) {
  const { t } = useTranslation();
  const [settings, setSettings] = useState({
    orders: true,
    products: true,
    promos: false,
    newsletter: true,
  });

  const Toggle = ({ value, onChange }) => (
    <button
      onClick={onChange}
      className={`w-12 h-6 rounded-full relative transition ${
        value ? "bg-[#8b2942]" : "bg-[#d9d2cc]"
      }`}
    >
      <div
        className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition ${
          value ? "translate-x-6" : ""
        }`}
      />
    </button>
  );

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white w-[520px] rounded-2xl p-8 shadow-xl">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2 text-lg font-semibold">
            <Bell className="h-5 w-5 text-[#8b2942]" />
            {t("profile.emailNotifications")}
          </div>
          <X className="cursor-pointer" onClick={onClose} />
        </div>

        <p className="text-sm text-[#8a8a8a] mt-2">
          {t("profile.chooseNotifications")}
        </p>

        <div className="mt-6 space-y-6">

          <Row
            title={t("profile.orderUpdates")}
            desc={t("profile.orderUpdatesDesc")}
            toggle={
              <Toggle
                value={settings.orders}
                onChange={() =>
                  setSettings({ ...settings, orders: !settings.orders })
                }
              />
            }
          />

          <Row
            title={t("profile.newProducts")}
            desc={t("profile.newProductsDesc")}
            toggle={
              <Toggle
                value={settings.products}
                onChange={() =>
                  setSettings({ ...settings, products: !settings.products })
                }
              />
            }
          />

          <Row
            title={t("profile.promotions")}
            desc={t("profile.promotionsDesc")}
            toggle={
              <Toggle
                value={settings.promos}
                onChange={() =>
                  setSettings({ ...settings, promos: !settings.promos })
                }
              />
            }
          />

          <Row
            title={t("profile.newsletter")}
            desc={t("profile.newsletterDesc")}
            toggle={
              <Toggle
                value={settings.newsletter}
                onChange={() =>
                  setSettings({
                    ...settings,
                    newsletter: !settings.newsletter,
                  })
                }
              />
            }
          />

        </div>

        <div className="mt-8 flex justify-end gap-6">
          <button
            onClick={onClose}
            className="text-[#8b2942] text-sm"
          >
            {t("common.cancel")}
          </button>
          <button className="px-6 py-2 rounded-xl bg-[#8b2942] text-white text-sm">
            {t("profile.savePreferences")}
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({ title, desc, toggle }) {
  return (
    <div className="flex justify-between items-center border-b border-[#eee] pb-4">
      <div>
        <div className="font-medium">{title}</div>
        <div className="text-sm text-[#8a8a8a]">{desc}</div>
      </div>
      {toggle}
    </div>
  );
}