"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/layout/Navbar";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { MessageSquare, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/useTranslation";

export default function AdminMessagesPage() {
  const { t } = useTranslation();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMessages();
  }, []);

  async function loadMessages() {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/contact-messages");
      const data = await res.json();
      setMessages(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(t("admin.messages.loadError"));
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(id, status) {
    try {
      const res = await fetch(`/api/admin/contact-messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || t("admin.messages.updateError"));
      toast.success(t("admin.messages.statusUpdated"));
      loadMessages();
    } catch (err) {
      toast.error(err.message || t("admin.messages.updateError"));
    }
  }

  async function deleteMessage(id) {
    try {
      const res = await fetch(`/api/admin/contact-messages/${id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || t("admin.messages.deleteError"));
      toast.success(t("admin.messages.deleted"));
      loadMessages();
    } catch (err) {
      toast.error(err.message || t("admin.messages.deleteError"));
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f2ed] flex flex-col">
      <Navbar />
      <div className="flex flex-1 pt-16">
        <AdminSidebar />
        <main className="flex-1 p-8 overflow-x-hidden">
          <div className="max-w-7xl mx-auto w-full">
            <div className="flex items-center gap-3">
              <MessageSquare className="text-[#8b2942]" size={22} />
              <div>
                <h1 className="text-2xl font-semibold text-[#3b2f2a]">{t("admin.messages.title")}</h1>
                <p className="text-sm text-[#7a6f66]">{t("admin.messages.description")}</p>
              </div>
            </div>

            <div className="mt-6 bg-white rounded-2xl border border-[#e7e2dc] p-6">
              {loading ? (
                <p className="text-sm text-[#7a6f66]">{t("common.loading")}</p>
              ) : messages.length === 0 ? (
                <p className="text-sm text-[#7a6f66]">{t("admin.messages.noMessages")}</p>
              ) : (
                <div className="space-y-4">
                  {messages.map((m) => (
                    <div key={m._id} className="border border-[#ece4dd] rounded-xl p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-medium text-[#3b2f2a]">{m.subject || t("admin.messages.noSubject")}</p>
                          <p className="text-xs text-[#7a6f66] mt-1">
                            {m.name} ({m.email}) • {new Date(m.createdAt).toLocaleString("en-LK")}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <select
                            value={m.status}
                            onChange={(e) => updateStatus(m._id, e.target.value)}
                            className="h-9 rounded-lg border border-[#e7e2dc] bg-[#f4f1ed] px-3 text-xs"
                          >
                            <option value="New">{t("admin.messages.new")}</option>
                            <option value="Reviewed">{t("admin.messages.reviewed")}</option>
                            <option value="Resolved">{t("admin.messages.resolved")}</option>
                          </select>
                          <button
                            onClick={() => deleteMessage(m._id)}
                            className="h-9 w-9 rounded-lg border border-red-200 text-red-600 flex items-center justify-center hover:bg-red-50"
                            title={t("admin.messages.delete")}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                      <p className="mt-3 text-sm text-[#3b2f2a] whitespace-pre-line">{m.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}