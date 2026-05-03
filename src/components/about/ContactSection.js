"use client";

import { useState } from "react";
import { MapPin, Phone, Mail } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";
import { toast } from "sonner";

export default function ContactSection() {
  const { t } = useTranslation();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState({ type: "idle", msg: "" });
  const [submitting, setSubmitting] = useState(false);

  function onChange(e) {
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      setStatus({ type: "error", msg: t("about.contact.error") });
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || t("about.contact.failed"));

      setStatus({ type: "success", msg: t("about.contact.success") });
      setForm({ name: "", email: "", subject: "", message: "" });
      setTimeout(() => setStatus({ type: "idle", msg: "" }), 2500);
    } catch (err) {
      setStatus({ type: "error", msg: err.message || t("about.contact.failed") });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="bg-[hsl(var(--ceylon-maroon))]">
      <div className="mx-auto max-w-6xl px-4 py-14 md:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:items-start">
          <div className="text-white">
            <div className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-[10px] font-semibold text-[hsl(var(--ceylon-gold))]">
              {t("about.contact.badge")}
            </div>

            <h3 className="mt-5 font-display text-2xl font-bold leading-tight md:text-3xl">
              {t("about.contact.title")}{" "}
              <span className="text-[hsl(var(--ceylon-gold))]}">{t("about.contact.titleHighlight")}</span>
            </h3>

            <p className="mt-4 max-w-md text-xs leading-6 text-white/80 md:text-sm">
              {t("about.contact.description")}
            </p>

            <div className="mt-8 space-y-5">
              <InfoRow
                icon={MapPin}
                title={t("about.contact.office")}
                value={t("about.contact.address")}
              />
              <InfoRow icon={Phone} title={t("about.contact.phone")} value="+94 11 234 5678" />
              <InfoRow icon={Mail} title={t("about.contact.email")} value="hello@ceylon360.lk" />
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-elevated border border-white/10">
            <div className="font-display text-sm font-bold text-[hsl(var(--foreground))]">
              {t("about.contact.formTitle")}
            </div>

            <form onSubmit={onSubmit} className="mt-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  name="name"
                  placeholder={t("about.contact.namePlaceholder")}
                  value={form.name}
                  onChange={onChange}
                />
                <Input
                  name="email"
                  placeholder={t("about.contact.emailPlaceholder")}
                  value={form.email}
                  onChange={onChange}
                />
              </div>

              <Input
                name="subject"
                placeholder={t("about.contact.subjectPlaceholder")}
                value={form.subject}
                onChange={onChange}
              />

              <textarea
                name="message"
                placeholder={t("about.contact.messagePlaceholder")}
                value={form.message}
                onChange={onChange}
                rows={4}
                className="w-full rounded-xl border border-border bg-[hsl(var(--muted))] px-4 py-3 text-sm outline-none focus:border-[hsl(var(--ceylon-maroon))]"
              />

              {status.type !== "idle" ? (
                <div
                  className={[
                    "rounded-xl px-4 py-2 text-xs font-semibold",
                    status.type === "success"
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-700",
                  ].join(" ")}
                >
                  {status.msg}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="h-11 w-full rounded-xl text-sm font-semibold text-white transition-transform active:scale-[0.99]"
                style={{
                  backgroundImage:
                    "linear-gradient(90deg, hsl(var(--ceylon-maroon)), hsl(var(--ceylon-brown)))",
                }}
              >
                {submitting ? t("about.contact.sending") : t("about.contact.send")}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

function Input({ name, placeholder, value, onChange }) {
  return (
    <input
      name={name}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="h-11 w-full rounded-xl border border-border bg-[hsl(var(--muted))] px-4 text-sm outline-none focus:border-[hsl(var(--ceylon-maroon))]"
    />
  );
}

function InfoRow({ icon: Icon, title, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 h-9 w-9 rounded-xl bg-white/10 flex items-center justify-center text-[hsl(var(--ceylon-gold))]">
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <div className="text-[11px] font-semibold text-white/90">{title}</div>
        <div className="mt-1 text-xs text-white/70">{value}</div>
      </div>
    </div>
  );
}