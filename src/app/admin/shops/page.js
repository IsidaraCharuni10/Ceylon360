"use client";

import { useState, useMemo, useEffect } from "react";
import Navbar from "@/components/layout/Navbar";
import AdminSidebar from "@/components/admin/AdminSidebar";
import {
  Search,
  Store,
  MapPin,
  Eye,
  X,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/useTranslation";

const ROWS_PER_PAGE = 4;

export default function ShopVerificationPage() {
  const { t } = useTranslation();
  const [shops, setShops] = useState([]);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("Pending");
  const [page, setPage] = useState(1);
  const [selectedShop, setSelectedShop] = useState(null);

  useEffect(() => {
    loadShops();
  }, []);

  async function loadShops() {
    try {
      const res = await fetch("/api/admin/shops");
      const data = await res.json();

      if (!res.ok) throw new Error();

      setShops(data);
    } catch {
      toast.error(t("admin.shops.loadError"));
    }
  }

  const filtered = useMemo(() => {
    return shops.filter((shop) => {
      const matchesSearch =
        shop.name.toLowerCase().includes(search.toLowerCase()) ||
        shop.category.toLowerCase().includes(search.toLowerCase()) ||
        shop.location.toLowerCase().includes(search.toLowerCase());

      const matchesTab =
        activeTab === "Pending"
          ? shop.status === "Pending"
          : shop.status === "Verified";

      return matchesSearch && matchesTab;
    });
  }, [shops, search, activeTab]);

  const totalPages = Math.ceil(filtered.length / ROWS_PER_PAGE);
  const paginated = filtered.slice(
    (page - 1) * ROWS_PER_PAGE,
    page * ROWS_PER_PAGE
  );

  function handleTabChange(tab) {
    setActiveTab(tab);
    setPage(1);
  }

  function handleSearch(value) {
    setSearch(value);
    setPage(1);
  }

  async function updateApproval(id, approved) {
    try {
      const res = await fetch(`/api/admin/shops/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approved }),
      });

      if (!res.ok) throw new Error();

      toast.success(
        approved ? t("admin.shops.approved") : t("admin.shops.revoked")
      );

      setShops((prev) =>
        prev.map((s) =>
          s.id === id
            ? { ...s, status: approved ? "Verified" : "Pending" }
            : s
        )
      );

      setSelectedShop(null);
    } catch {
      toast.error(t("admin.shops.actionFailed"));
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f2ed] flex flex-col">
      <Navbar />

      <div className="flex flex-1 pt-16">
        <AdminSidebar />

        <main className="flex-1 p-8 overflow-x-hidden">
          <div className="max-w-6xl mx-auto w-full">

            <div className="flex items-center gap-3">
              <Store className="text-[#8b2942]" size={20} />
              <div>
                <h1 className="text-xl font-semibold text-[#3b2f2a]">
                  {t("admin.shops.title")}
                </h1>
                <p className="text-sm text-[#7a6f66]">
                  {t("admin.shops.description")}
                </p>
              </div>
            </div>

            <div className="mt-6 bg-white border border-[#e7e2dc] rounded-2xl p-6">
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7a6f66]"
                />
                <input
                  value={search}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder={t("admin.shops.searchPlaceholder")}
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#f4f1ed] border border-[#e7e2dc] focus:outline-none focus:border-[#8b2942]"
                />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <TabButton
                active={activeTab === "Pending"}
                onClick={() => handleTabChange("Pending")}
                label={`${t("admin.shops.pending")} (${shops.filter(s => s.status === "Pending").length})`}
              />
              <TabButton
                active={activeTab === "Verified"}
                onClick={() => handleTabChange("Verified")}
                label={`${t("admin.shops.verified")} (${shops.filter(s => s.status === "Verified").length})`}
              />
            </div>

            <div className="mt-6 space-y-4 min-h-[320px]">
              {paginated.length === 0 ? (
                <div className="text-center py-20 text-sm text-[#7a6f66]">
                  {t("admin.shops.noShops")}
                </div>
              ) : (
                paginated.map((shop) => (
                  <div
                    key={shop.id}
                    className="bg-white border border-[#e7e2dc] rounded-2xl p-6 flex justify-between items-center"
                  >
                    <div className="flex items-start gap-4">
                      <div className="h-12 w-12 rounded-lg bg-[#f4f1ed] flex items-center justify-center">
                        <Store size={20} className="text-[#7a6f66]" />
                      </div>

                      <div>
                        <h3 className="font-medium text-[#3b2f2a]">
                          {shop.name}
                        </h3>

                        <p className="text-sm text-[#7a6f66]">
                          {shop.category}
                        </p>

                        <div className="flex items-center gap-1 text-xs text-[#7a6f66] mt-1">
                          <MapPin size={12} />
                          {shop.location}
                        </div>

                        {shop.status === "Pending" && (
                          <span className="inline-flex items-center gap-1 mt-2 px-3 py-1 text-xs rounded-full bg-red-100 text-red-600">
                            <X size={12} />
                            {t("admin.shops.pendingVerification")}
                          </span>
                        )}

                        {shop.status === "Verified" && (
                          <span className="inline-flex items-center gap-1 mt-2 px-3 py-1 text-xs rounded-full bg-green-100 text-green-700">
                            <CheckCircle2 size={12} />
                            {t("admin.shops.verified")}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedShop(shop)}
                      className="flex items-center gap-2 border border-[#8b2942] text-[#8b2942] px-4 py-2 rounded-lg text-sm hover:bg-[#faf4f6]"
                    >
                      <Eye size={14} />
                      {t("admin.shops.review")}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </main>
      </div>

      {selectedShop && (
        <ShopModal
          shop={selectedShop}
          onClose={() => setSelectedShop(null)}
          updateApproval={updateApproval}
        />
      )}
    </div>
  );
}

function TabButton({ active, onClick, label }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-full text-sm border transition ${
        active
          ? "bg-[#8b2942] text-white border-[#8b2942]"
          : "bg-white border-[#e7e2dc] text-[#7a6f66] hover:bg-[#faf7f4]"
      }`}
    >
      {label}
    </button>
  );
}

function ShopModal({ shop, onClose, updateApproval }) {
  const { t } = useTranslation();
  const isVerified = shop.status === "Verified";

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 w-full max-w-lg relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#7a6f66]"
        >
          <X size={18} />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <Store size={18} />
          <h2 className="text-lg font-semibold">{shop.name}</h2>
        </div>

        <p className="text-sm text-[#7a6f66] mb-6">
          {t("admin.shops.reviewDetails")}
        </p>

        <div className="grid grid-cols-2 gap-6 text-sm mb-6">
          <div>
            <p className="text-[#7a6f66]">{t("admin.shops.category")}</p>
            <p>{shop.category}</p>
          </div>
          <div>
            <p className="text-[#7a6f66]">{t("admin.shops.location")}</p>
            <p>{shop.location}</p>
          </div>
        </div>

        <div className="mb-6">
          <p className="text-[#7a6f66] text-sm">{t("admin.shops.description")}</p>
          <p>{shop.description}</p>
        </div>

        <div className="mb-8">
          <p className="text-[#7a6f66] text-sm">{t("admin.shops.registered")}</p>
          <p>{new Date(shop.registered).toLocaleDateString("en-LK")}</p>
        </div>

        <div className="flex justify-end gap-4">
          {isVerified ? (
            <button
              onClick={() => updateApproval(shop.id, false)}
              className="px-5 py-2 bg-red-500 text-white rounded-lg"
            >
              {t("admin.shops.revoke")}
            </button>
          ) : (
            <button
              onClick={() => updateApproval(shop.id, true)}
              className="px-5 py-2 bg-[#8b2942] text-white rounded-lg flex items-center gap-2"
            >
              <CheckCircle2 size={16} />
              {t("admin.shops.approveAndVerify")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}