"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/layout/Navbar";
import AdminSidebar from "@/components/admin/AdminSidebar";
import {
  Search,
  Plus,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Package,
  RefreshCw,
  ImagePlus,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/useTranslation";

const ROWS_PER_PAGE = 10;

export default function AdminCategoriesPage() {
  const { t } = useTranslation();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("Pending");
  const [page, setPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [viewingCategory, setViewingCategory] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [confirmModal, setConfirmModal] = useState({
    open: false,
    type: null,
    category: null,
  });
  const [rejectModalCategory, setRejectModalCategory] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const [stats, setStats] = useState({
    pending: 0,
    approved: 0,
    total: 0,
    popular: [],
  });

  useEffect(() => {
    loadCategories();
  }, [refreshKey]);

  async function loadCategories() {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/categories");
      const data = await res.json();

      if (!res.ok) throw new Error();

      setCategories(data.categories || []);
      setStats(data.stats || {});
    } catch (err) {
      console.error(err);
      toast.error(t("admin.categories.loadError"));
    } finally {
      setLoading(false);
    }
  }

  const filtered = categories.filter((cat) => {
    const matchesSearch =
      cat.name.toLowerCase().includes(search.toLowerCase()) ||
      cat.description?.toLowerCase().includes(search.toLowerCase()) ||
      cat.submittedBy?.name?.toLowerCase().includes(search.toLowerCase());

    const matchesTab =
      activeTab === "All" ||
      (activeTab === "Pending" && cat.status === "Pending") ||
      (activeTab === "Approved" && cat.status === "Approved") ||
      (activeTab === "Rejected" && cat.status === "Rejected");

    return matchesSearch && matchesTab;
  });

  const totalPages = Math.ceil(filtered.length / ROWS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE);

  function handleTabChange(tab) {
    setActiveTab(tab);
    setPage(1);
  }

  async function updateCategoryStatus(id, status, reason = "") {
    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, rejectionReason: reason }),
      });

      if (!res.ok) throw new Error();

      toast.success(t("admin.categories.statusUpdated", { status: status.toLowerCase() }));
      setRefreshKey((prev) => prev + 1);
      setViewingCategory(null);
      return true;
    } catch (err) {
      toast.error(t("admin.categories.updateError"));
      return false;
    }
  }

  async function deleteCategory(id) {
    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "DELETE",
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || t("admin.categories.deleteError"));
      }

      toast.success(t("admin.categories.deleted"));
      setRefreshKey((prev) => prev + 1);
      setViewingCategory(null);
      return true;
    } catch (err) {
      toast.error(err.message || t("admin.categories.deleteError"));
      return false;
    }
  }

  function openApproveModal(category) {
    setConfirmModal({ open: true, type: "approve", category });
  }

  function openDeleteModal(category) {
    setConfirmModal({ open: true, type: "delete", category });
  }

  function openRejectModal(category) {
    setRejectModalCategory(category);
    setRejectionReason("");
  }

  async function handleConfirmAction() {
    if (!confirmModal?.category) return;
    setActionLoading(true);

    if (confirmModal.type === "approve") {
      await updateCategoryStatus(confirmModal.category._id, "Approved");
    } else if (confirmModal.type === "delete") {
      await deleteCategory(confirmModal.category._id);
    }

    setActionLoading(false);
    setConfirmModal({ open: false, type: null, category: null });
  }

  async function handleRejectAction() {
    if (!rejectModalCategory?._id) return;
    setActionLoading(true);
    const success = await updateCategoryStatus(
      rejectModalCategory._id,
      "Rejected",
      rejectionReason.trim()
    );
    setActionLoading(false);

    if (success) {
      setRejectModalCategory(null);
      setRejectionReason("");
    }
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case "Approved":
        return <span className="px-3 py-1 text-xs rounded-full bg-green-100 text-green-700 flex items-center gap-1"><CheckCircle2 size={12} /> {t("admin.categories.approved")}</span>;
      case "Pending":
        return <span className="px-3 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800 flex items-center gap-1"><Clock size={12} /> {t("admin.categories.pending")}</span>;
      case "Rejected":
        return <span className="px-3 py-1 text-xs rounded-full bg-red-100 text-red-600 flex items-center gap-1"><XCircle size={12} /> {t("admin.categories.rejected")}</span>;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f2ed] flex flex-col">
      <Navbar />

      <div className="flex flex-1 pt-16">
        <AdminSidebar />

        <main className="flex-1 p-8 overflow-x-hidden">
          <div className="max-w-7xl mx-auto w-full">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-3">
                <Package className="text-[#8b2942]" size={24} />
                <div>
                  <h1 className="text-2xl font-semibold text-[#3b2f2a]">
                    {t("admin.categories.title")}
                  </h1>
                  <p className="text-sm text-[#7a6f66]">
                    {t("admin.categories.description")}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-2 h-11 px-5 bg-[#8b2942] text-white rounded-xl text-sm font-medium hover:bg-[#6d1f35] transition"
              >
                <Plus size={16} />
                {t("admin.categories.addNew")}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mt-6">
              <StatCard
                title={t("admin.categories.total")}
                value={stats.total || 0}
                icon={<Package size={18} />}
              />
              <StatCard
                title={t("admin.categories.pendingApproval")}
                value={stats.pending || 0}
                icon={<Clock size={18} />}
                highlight
              />
              <StatCard
                title={t("admin.categories.approved")}
                value={stats.approved || 0}
                icon={<CheckCircle2 size={18} />}
                color="green"
              />
              <StatCard
                title={t("admin.categories.inUse")}
                value={categories.reduce((sum, cat) => sum + (cat.usageCount || 0), 0)}
                icon={<RefreshCw size={18} />}
              />
            </div>

            <div className="mt-6 bg-white border border-[#e7e2dc] rounded-2xl p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search
                    size={16}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7a6f66]"
                  />
                  <input
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    placeholder={t("admin.categories.searchPlaceholder")}
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#f4f1ed] border border-[#e7e2dc] focus:outline-none focus:border-[#8b2942]"
                  />
                </div>

                <div className="flex gap-2">
                  {["Pending", "Approved", "Rejected", "All"].map((tab) => (
                    <TabButton
                      key={tab}
                      active={activeTab === tab}
                      onClick={() => handleTabChange(tab)}
                      label={t(`admin.categories.tabs.${tab.toLowerCase()}`)}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 bg-white border border-[#e7e2dc] rounded-2xl p-6">
              {loading ? (
                <div className="text-center py-20">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#8b2942] mx-auto"></div>
                  <p className="mt-4 text-sm text-[#7a6f66]">{t("common.loading")}</p>
                </div>
              ) : paginated.length === 0 ? (
                <div className="text-center py-20">
                  <Package size={48} className="mx-auto text-[#c2b8ae] mb-4" />
                  <p className="text-sm text-[#7a6f66]">{t("admin.categories.noCategories")}</p>
                  {(search || activeTab !== "All") && (
                    <button
                      onClick={() => {
                        setSearch("");
                        setActiveTab("All");
                      }}
                      className="mt-4 text-sm text-[#8b2942] hover:underline"
                    >
                      {t("admin.categories.clearFilters")}
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="min-w-[1000px] w-full text-sm">
                      <thead className="text-xs text-[#7a6f66] border-b border-[#e7e2dc]">
                        <tr>
                          <th className="py-3 text-left">{t("admin.categories.table.category")}</th>
                          <th className="py-3 text-left">{t("admin.categories.table.submittedBy")}</th>
                          <th className="py-3 text-left">{t("admin.categories.table.submitted")}</th>
                          <th className="py-3 text-left">{t("admin.categories.table.status")}</th>
                          <th className="py-3 text-left">{t("admin.categories.table.usage")}</th>
                          <th className="py-3 text-left">{t("admin.categories.table.actions")}</th>
                        </tr>
                      </thead>

                      <tbody>
                        {paginated.map((category) => (
                          <tr
                            key={category._id}
                            className="border-b border-[#f0ebe6] hover:bg-[#faf7f4]"
                          >
                            <td className="py-4">
                              <div className="flex items-start gap-3">
                                <img
                                  src={category.icon || "/assets/category-placeholder.jpg"}
                                  alt={category.name}
                                  className="h-12 w-12 rounded-lg object-cover border border-[#e7e2dc] bg-[#f4f1ed]"
                                />
                                <div>
                                  <p className="font-medium text-[#3b2f2a]">{category.name}</p>
                                  <p className="text-xs text-[#7a6f66] mt-1">
                                    {category.description || t("admin.categories.noDescription")}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="py-4">
                              <p className="font-medium">{category.submittedBy?.name || t("admin.categories.unknown")}</p>
                              <p className="text-xs text-[#7a6f66]">{category.submittedBy?.email || ""}</p>
                            </td>

                            <td className="py-4 text-[#7a6f66]">
                              {new Date(category.createdAt).toLocaleDateString("en-LK")}
                            </td>

                            <td className="py-4">{getStatusBadge(category.status)}</td>

                            <td className="py-4">
                              <span className="px-3 py-1 bg-[#f4f1ed] rounded-full text-xs">
                                {category.usageCount || 0} {t("admin.categories.used")}
                              </span>
                            </td>

                            <td className="py-4">
                              <div className="flex items-center gap-3">
                                <button
                                  onClick={() => setViewingCategory(category)}
                                  className="p-2 hover:bg-[#f4f1ed] rounded-lg"
                                  title={t("admin.categories.viewDetails")}
                                >
                                  <Eye size={16} />
                                </button>

                                {category.status === "Pending" && (
                                  <>
                                    <button
                                      onClick={() => openApproveModal(category)}
                                      className="p-2 hover:bg-green-100 text-green-600 rounded-lg"
                                      title={t("admin.categories.approve")}
                                    >
                                      <CheckCircle2 size={16} />
                                    </button>

                                    <button
                                      onClick={() => openRejectModal(category)}
                                      className="p-2 hover:bg-red-100 text-red-600 rounded-lg"
                                      title={t("admin.categories.reject")}
                                    >
                                      <XCircle size={16} />
                                    </button>
                                  </>
                                )}

                                <button
                                  onClick={() => setEditingCategory(category)}
                                  className="p-2 hover:bg-[#f4f1ed] rounded-lg"
                                  title={t("admin.categories.edit")}
                                >
                                  <Edit size={16} />
                                </button>

                                <button
                                  onClick={() => openDeleteModal(category)}
                                  className="p-2 hover:bg-red-100 text-red-600 rounded-lg"
                                  title={t("admin.categories.delete")}
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {totalPages > 1 && (
                    <div className="flex justify-between items-center mt-6 text-sm">
                      <span>
                        {t("admin.categories.page")} {page} {t("admin.categories.of")} {totalPages}
                      </span>
                      <div className="flex gap-2">
                        <button
                          disabled={page === 1}
                          onClick={() => setPage(page - 1)}
                          className="px-3 py-1 border rounded disabled:opacity-40"
                        >
                          <ChevronLeft size={14} />
                        </button>
                        <button
                          disabled={page === totalPages}
                          onClick={() => setPage(page + 1)}
                          className="px-3 py-1 border rounded disabled:opacity-40"
                        >
                          <ChevronRight size={14} />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </main>
      </div>

      {(showAddModal || editingCategory) && (
        <CategoryModal
          category={editingCategory}
          onClose={() => {
            setShowAddModal(false);
            setEditingCategory(null);
          }}
          onSuccess={() => {
            setRefreshKey((prev) => prev + 1);
            setShowAddModal(false);
            setEditingCategory(null);
          }}
        />
      )}

      {viewingCategory && (
        <ViewCategoryModal
          category={viewingCategory}
          onClose={() => setViewingCategory(null)}
          onApprove={() => openApproveModal(viewingCategory)}
          onReject={() => openRejectModal(viewingCategory)}
          onDelete={() => openDeleteModal(viewingCategory)}
        />
      )}

      {confirmModal.open && (
        <ActionConfirmModal
          title={confirmModal.type === "delete" ? t("admin.categories.deleteTitle") : t("admin.categories.approveTitle")}
          description={
            confirmModal.type === "delete"
              ? t("admin.categories.deleteConfirm", { name: confirmModal.category?.name })
              : t("admin.categories.approveConfirm", { name: confirmModal.category?.name })
          }
          confirmLabel={confirmModal.type === "delete" ? t("admin.categories.delete") : t("admin.categories.approve")}
          confirmClassName={
            confirmModal.type === "delete"
              ? "bg-red-600 hover:bg-red-700"
              : "bg-[#8b2942] hover:bg-[#6d1f35]"
          }
          loading={actionLoading}
          onCancel={() => setConfirmModal({ open: false, type: null, category: null })}
          onConfirm={handleConfirmAction}
        />
      )}

      {rejectModalCategory && (
        <RejectCategoryModal
          categoryName={rejectModalCategory.name}
          reason={rejectionReason}
          loading={actionLoading}
          onChangeReason={setRejectionReason}
          onClose={() => {
            if (actionLoading) return;
            setRejectModalCategory(null);
            setRejectionReason("");
          }}
          onConfirm={handleRejectAction}
        />
      )}
    </div>
  );
}

function StatCard({ title, value, icon, highlight, color = "default" }) {
  const colors = {
    default: "text-[#3b2f2a]",
    green: "text-green-600",
    red: "text-red-600",
  };

  return (
    <div className="bg-white border border-[#e7e2dc] rounded-2xl p-6">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-xs text-[#7a6f66]">{title}</p>
          <p className={`text-2xl font-semibold mt-2 ${highlight ? "text-[#8b2942]" : colors[color]}`}>
            {value}
          </p>
        </div>
        <div className="text-[#8b2942]">{icon}</div>
      </div>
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

function CategoryModal({ category, onClose, onSuccess }) {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    name: category?.name || "",
    description: category?.description || "",
    icon: category?.icon || "/assets/category-placeholder.jpg",
  });
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  async function uploadImage(file, folder) {
    const signRes = await fetch("/api/cloudinary/signature", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ folder }),
    });

    if (!signRes.ok) throw new Error("Signature failed");

    const { signature, timestamp, cloudName, apiKey } = await signRes.json();

    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", apiKey);
    formData.append("timestamp", timestamp);
    formData.append("signature", signature);
    formData.append("folder", folder);

    const uploadRes = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`,
      { method: "POST", body: formData }
    );

    if (!uploadRes.ok) throw new Error("Upload failed");

    const uploadData = await uploadRes.json();
    return uploadData.secure_url;
  }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingImage(true);
      const imageUrl = await uploadImage(file, "ceylon360/categories");
      setForm((prev) => ({ ...prev, icon: imageUrl }));
      toast.success(t("admin.categories.imageUploaded"));
    } catch (err) {
      console.error(err);
      toast.error(t("admin.categories.imageUploadError"));
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error(t("admin.categories.nameRequired"));
      return;
    }

    try {
      setLoading(true);
      const url = category ? `/api/admin/categories/${category._id}` : "/api/admin/categories";
      const method = category ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error();

      toast.success(category ? t("admin.categories.updated") : t("admin.categories.created"));
      onSuccess();
    } catch (err) {
      toast.error(t("admin.categories.saveError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md">
        <div className="p-6 border-b border-[#e7e2dc]">
          <h2 className="text-lg font-semibold">
            {category ? t("admin.categories.editCategory") : t("admin.categories.addCategory")}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-[#3b2f2a]">{t("admin.categories.categoryImage")}</label>
            <div className="mt-2 flex items-start gap-4">
              <img
                src={form.icon || "/assets/category-placeholder.jpg"}
                alt="Category preview"
                className="h-20 w-20 rounded-xl object-cover border border-[#e7e2dc] bg-[#f4f1ed]"
              />
              <div className="flex-1">
                <label className="h-11 px-4 rounded-xl border border-[#e7e2dc] bg-[#f4f1ed] text-sm text-[#3b2f2a] inline-flex items-center gap-2 cursor-pointer hover:bg-[#efeae4] transition">
                  {uploadingImage ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />}
                  {uploadingImage ? t("admin.categories.uploading") : t("admin.categories.uploadImage")}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    disabled={uploadingImage}
                  />
                </label>
                <p className="text-xs text-[#7a6f66] mt-2">
                  {t("admin.categories.imageRecommendation")}
                </p>
              </div>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-[#3b2f2a]">{t("admin.categories.categoryName")} *</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder={t("admin.categories.namePlaceholder")}
              className="w-full mt-2 h-11 rounded-xl bg-[#f4f1ed] border border-[#e7e2dc] px-4 focus:outline-none focus:border-[#8b2942]"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-[#3b2f2a]">{t("admin.categories.description")}</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder={t("admin.categories.descriptionPlaceholder")}
              rows={3}
              className="w-full mt-2 rounded-xl bg-[#f4f1ed] border border-[#e7e2dc] px-4 py-3 focus:outline-none focus:border-[#8b2942]"
            />
          </div>

          <div className="flex justify-end gap-4 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 border border-[#8b2942] text-[#8b2942] rounded-lg text-sm"
            >
              {t("common.cancel")}
            </button>
            <button
              type="submit"
              disabled={loading || uploadingImage}
              className="px-5 py-2 bg-[#8b2942] text-white rounded-lg text-sm"
            >
              {loading ? t("common.saving") : category ? t("common.update") : t("common.create")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ViewCategoryModal({ category, onClose, onApprove, onReject, onDelete }) {
  const { t } = useTranslation();

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl">
        <div className="p-6 border-b border-[#e7e2dc] flex justify-between items-center">
          <h2 className="text-lg font-semibold">{t("admin.categories.categoryDetails")}</h2>
          <button onClick={onClose} className="text-[#7a6f66] hover:text-[#3b2f2a]">
            ✕
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#7a6f66]">{t("admin.categories.status")}</span>
            <span className={`px-3 py-1 text-xs rounded-full ${
              category.status === "Approved" ? "bg-green-100 text-green-700" :
              category.status === "Pending" ? "bg-yellow-100 text-yellow-800" :
              "bg-red-100 text-red-600"
            }`}>
              {category.status}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-xs text-[#7a6f66]">{t("admin.categories.categoryName")}</p>
              <p className="font-medium mt-1">{category.name}</p>
            </div>
            <div>
              <p className="text-xs text-[#7a6f66]">{t("admin.categories.slug")}</p>
              <p className="font-medium mt-1">{category.slug}</p>
            </div>
          </div>

          <div>
            <p className="text-xs text-[#7a6f66] mb-2">{t("admin.categories.categoryImage")}</p>
            <img
              src={category.icon || "/assets/category-placeholder.jpg"}
              alt={category.name}
              className="w-full h-52 rounded-xl object-cover border border-[#e7e2dc] bg-[#f4f1ed]"
            />
          </div>

          <div>
            <p className="text-xs text-[#7a6f66]">{t("admin.categories.description")}</p>
            <p className="mt-1 text-sm">{category.description || t("admin.categories.noDescription")}</p>
          </div>

          <div className="bg-[#faf7f4] rounded-xl p-4">
            <p className="text-xs text-[#7a6f66] mb-2">{t("admin.categories.submittedBy")}</p>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-[#8b2942] text-white flex items-center justify-center font-bold">
                {category.submittedBy?.name?.charAt(0) || "?"}
              </div>
              <div>
                <p className="font-medium">{category.submittedBy?.name || t("admin.categories.unknown")}</p>
                <p className="text-xs text-[#7a6f66]">{category.submittedBy?.email || ""}</p>
              </div>
            </div>
            <p className="text-xs text-[#7a6f66] mt-2">
              {t("admin.categories.submitted")}: {new Date(category.createdAt).toLocaleString("en-LK")}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#faf7f4] rounded-xl p-4 text-center">
              <p className="text-2xl font-semibold text-[#8b2942]">{category.usageCount || 0}</p>
              <p className="text-xs text-[#7a6f66]">{t("admin.categories.productsUsing")}</p>
            </div>
            <div className="bg-[#faf7f4] rounded-xl p-4 text-center">
              <p className="text-2xl font-semibold text-[#8b2942]">
                {category.reviewedAt ? new Date(category.reviewedAt).toLocaleDateString() : t("admin.categories.notReviewed")}
              </p>
              <p className="text-xs text-[#7a6f66]">{t("admin.categories.reviewedDate")}</p>
            </div>
          </div>

          {category.status === "Pending" && (
            <div className="flex justify-end gap-4 pt-4 border-t border-[#e7e2dc]">
              <button
                onClick={onReject}
                className="px-5 py-2 border border-red-500 text-red-500 rounded-lg text-sm hover:bg-red-50"
              >
                {t("admin.categories.reject")}
              </button>
              <button
                onClick={onApprove}
                className="px-5 py-2 bg-[#8b2942] text-white rounded-lg text-sm"
              >
                {t("admin.categories.approveCategory")}
              </button>
            </div>
          )}

          <div className="flex justify-end pt-2 border-t border-[#e7e2dc]">
            <button
              onClick={onDelete}
              className="px-5 py-2 border border-red-500 text-red-600 rounded-lg text-sm hover:bg-red-50"
            >
              {t("admin.categories.deleteCategory")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ActionConfirmModal({
  title,
  description,
  confirmLabel,
  confirmClassName,
  loading,
  onCancel,
  onConfirm,
}) {
  const { t } = useTranslation();

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-[60] p-4">
      <div className="bg-white rounded-2xl w-full max-w-md border border-[#e7e2dc]">
        <div className="p-6 border-b border-[#e7e2dc]">
          <h3 className="text-lg font-semibold text-[#3b2f2a]">{title}</h3>
          <p className="text-sm text-[#7a6f66] mt-2">{description}</p>
        </div>
        <div className="p-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-5 py-2 border border-[#8b2942] text-[#8b2942] rounded-lg text-sm disabled:opacity-60"
          >
            {t("common.cancel")}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`px-5 py-2 text-white rounded-lg text-sm disabled:opacity-60 ${confirmClassName}`}
          >
            {loading ? t("common.processing") : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function RejectCategoryModal({
  categoryName,
  reason,
  loading,
  onChangeReason,
  onClose,
  onConfirm,
}) {
  const { t } = useTranslation();

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-[60] p-4">
      <div className="bg-white rounded-2xl w-full max-w-md border border-[#e7e2dc]">
        <div className="p-6 border-b border-[#e7e2dc]">
          <h3 className="text-lg font-semibold text-[#3b2f2a]">{t("admin.categories.rejectTitle")}</h3>
          <p className="text-sm text-[#7a6f66] mt-2">
            {t("admin.categories.rejectDescription", { name: categoryName })}
          </p>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-[#3b2f2a]">{t("admin.categories.rejectionReason")}</label>
            <textarea
              value={reason}
              onChange={(e) => onChangeReason(e.target.value)}
              rows={4}
              placeholder={t("admin.categories.reasonPlaceholder")}
              className="w-full mt-2 rounded-xl bg-[#f4f1ed] border border-[#e7e2dc] px-4 py-3 focus:outline-none focus:border-[#8b2942]"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-5 py-2 border border-[#8b2942] text-[#8b2942] rounded-lg text-sm disabled:opacity-60"
            >
              {t("common.cancel")}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm disabled:opacity-60"
            >
              {loading ? t("common.processing") : t("admin.categories.reject")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}