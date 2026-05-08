"use client";

import { useEffect, useMemo, useState } from "react";
import Navbar from "@/components/layout/Navbar";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { BookOpen, Trash2, Eye, Edit, Plus, Upload, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/useTranslation";

const initialForm = {
  type: "article",
  title: "",
  excerpt: "",
  content: "",
  coverImage: "/assets/story-hero.jpg",
  tag: "Heritage",
  readMins: 5,
  duration: "",
  videoUrl: "",
  authorName: "Administrator",
  authorAvatar: "/assets/artisan-1.jpg",
  isFeatured: false,
  status: "Published",
};

export default function AdminStoriesPage() {
  const { t } = useTranslation();
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [viewingStory, setViewingStory] = useState(null);
  const [editingStory, setEditingStory] = useState(null);
  const [editForm, setEditForm] = useState(initialForm);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  const visibleStories = useMemo(() => stories, [stories]);

  useEffect(() => {
    loadStories();
  }, []);

  async function loadStories() {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/stories");
      const data = await res.json();
      setStories(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(t("admin.stories.loadError"));
    } finally {
      setLoading(false);
    }
  }

  async function uploadMedia(file, folder) {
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
    const data = await uploadRes.json();
    return data.secure_url;
  }

  async function handleCreateCoverUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingCover(true);
      const url = await uploadMedia(file, "ceylon360/stories/images");
      setForm((p) => ({ ...p, coverImage: url }));
      toast.success(t("admin.stories.coverUploaded"));
    } catch (err) {
      toast.error(t("admin.stories.coverUploadError"));
    } finally {
      setUploadingCover(false);
      e.target.value = "";
    }
  }

  async function handleCreateVideoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingVideo(true);
      const url = await uploadMedia(file, "ceylon360/stories/videos");
      setForm((p) => ({ ...p, videoUrl: url }));
      toast.success(t("admin.stories.videoUploaded"));
    } catch (err) {
      toast.error(t("admin.stories.videoUploadError"));
    } finally {
      setUploadingVideo(false);
      e.target.value = "";
    }
  }

  async function createStory(e) {
    e.preventDefault();
    if (!form.title.trim()) return toast.error(t("admin.stories.titleRequired"));
    if (!form.excerpt.trim()) return toast.error(t("admin.stories.excerptRequired"));

    try {
      setSubmitting(true);
      const res = await fetch("/api/admin/stories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || t("admin.stories.createError"));

      toast.success(t("admin.stories.created"));
      setForm(initialForm);
      setShowCreateForm(false);
      loadStories();
    } catch (err) {
      toast.error(err.message || t("admin.stories.createError"));
    } finally {
      setSubmitting(false);
    }
  }

  async function updateStory(e) {
    e.preventDefault();
    if (!editingStory?._id) return;
    if (!editForm.title.trim()) return toast.error(t("admin.stories.titleRequired"));
    if (!editForm.excerpt.trim()) return toast.error(t("admin.stories.excerptRequired"));

    try {
      setSubmitting(true);
      const res = await fetch(`/api/admin/stories/${editingStory._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || t("admin.stories.updateError"));

      toast.success(t("admin.stories.updated"));
      setEditingStory(null);
      loadStories();
    } catch (err) {
      toast.error(err.message || t("admin.stories.updateError"));
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteStory(id) {
    try {
      const res = await fetch(`/api/admin/stories/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || t("admin.stories.deleteError"));
      toast.success(t("admin.stories.deleted"));
      setViewingStory((prev) => (prev?._id === id ? null : prev));
      loadStories();
    } catch (err) {
      toast.error(err.message || t("admin.stories.deleteError"));
    }
  }

  function openEditModal(story) {
    setEditingStory(story);
    setEditForm({
      type: story.type || "article",
      title: story.title || "",
      excerpt: story.excerpt || "",
      content: story.content || "",
      coverImage: story.coverImage || "/assets/story-hero.jpg",
      tag: story.tag || "Heritage",
      readMins: story.readMins || 5,
      duration: story.duration || "",
      videoUrl: story.videoUrl || "",
      authorName: story.authorName || "Administrator",
      authorAvatar: story.authorAvatar || "/assets/artisan-1.jpg",
      isFeatured: Boolean(story.isFeatured),
      status: story.status || "Published",
    });
  }

  return (
    <div className="min-h-screen bg-[#f6f2ed] flex flex-col">
      <Navbar />
      <div className="flex flex-1 pt-16">
        <AdminSidebar />
        <main className="flex-1 p-8 overflow-x-hidden">
          <div className="max-w-7xl mx-auto w-full">
            <div className="flex items-center gap-3">
              <BookOpen className="text-[#8b2942]" size={22} />
              <div>
                <h1 className="text-2xl font-semibold text-[#3b2f2a]">{t("admin.stories.title")}</h1>
                <p className="text-sm text-[#7a6f66]">{t("admin.stories.description")}</p>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowCreateForm((prev) => !prev)}
                className="h-11 px-5 rounded-xl bg-[#8b2942] text-white text-sm font-semibold inline-flex items-center gap-2"
              >
                <Plus size={16} />
                {showCreateForm ? t("admin.stories.closeForm") : t("admin.stories.newStory")}
              </button>
            </div>

            {showCreateForm && (
            <form onSubmit={createStory} className="mt-4 bg-white rounded-2xl border border-[#e7e2dc] p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder={t("admin.stories.titlePlaceholder")}
                  className="h-11 rounded-xl border border-[#e7e2dc] bg-[#f4f1ed] px-4"
                />
                <div className="flex items-center gap-3">
                  <label className="h-11 px-4 rounded-xl border border-[#e7e2dc] bg-[#f4f1ed] inline-flex items-center gap-2 text-sm cursor-pointer">
                    {uploadingCover ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                    {uploadingCover ? t("admin.stories.uploading") : t("admin.stories.uploadCover")}
                    <input type="file" accept="image/*" className="hidden" onChange={handleCreateCoverUpload} disabled={uploadingCover} />
                  </label>
                  <span className="text-xs text-[#7a6f66] truncate">{form.coverImage ? t("admin.stories.coverReady") : t("admin.stories.noCover")}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <select
                  value={form.type}
                  onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
                  className="h-11 rounded-xl border border-[#e7e2dc] bg-[#f4f1ed] px-4"
                >
                  <option value="article">{t("admin.stories.article")}</option>
                  <option value="video">{t("admin.stories.video")}</option>
                </select>
                <input
                  value={form.tag}
                  onChange={(e) => setForm((p) => ({ ...p, tag: e.target.value }))}
                  placeholder={t("admin.stories.tagPlaceholder")}
                  className="h-11 rounded-xl border border-[#e7e2dc] bg-[#f4f1ed] px-4"
                />
                <input
                  type="number"
                  min="1"
                  value={form.readMins}
                  onChange={(e) => setForm((p) => ({ ...p, readMins: e.target.value }))}
                  placeholder={t("admin.stories.readMinsPlaceholder")}
                  className="h-11 rounded-xl border border-[#e7e2dc] bg-[#f4f1ed] px-4"
                />
                <input
                  value={form.duration}
                  onChange={(e) => setForm((p) => ({ ...p, duration: e.target.value }))}
                  placeholder={t("admin.stories.durationPlaceholder")}
                  className="h-11 rounded-xl border border-[#e7e2dc] bg-[#f4f1ed] px-4"
                />
              </div>

              {form.type === "video" && (
                <div className="flex items-center gap-3">
                  <label className="h-11 px-4 rounded-xl border border-[#e7e2dc] bg-[#f4f1ed] inline-flex items-center gap-2 text-sm cursor-pointer">
                    {uploadingVideo ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                    {uploadingVideo ? t("admin.stories.uploading") : t("admin.stories.uploadVideo")}
                    <input type="file" accept="video/*" className="hidden" onChange={handleCreateVideoUpload} disabled={uploadingVideo} />
                  </label>
                  <span className="text-xs text-[#7a6f66] truncate">{form.videoUrl ? t("admin.stories.videoReady") : t("admin.stories.noVideo")}</span>
                </div>
              )}

              <textarea
                rows={2}
                value={form.excerpt}
                onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))}
                placeholder={t("admin.stories.excerptPlaceholder")}
                className="w-full rounded-xl border border-[#e7e2dc] bg-[#f4f1ed] px-4 py-3"
              />
              <textarea
                rows={5}
                value={form.content}
                onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
                placeholder={t("admin.stories.contentPlaceholder")}
                className="w-full rounded-xl border border-[#e7e2dc] bg-[#f4f1ed] px-4 py-3"
              />

              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-sm text-[#3b2f2a]">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm((p) => ({ ...p, isFeatured: e.target.checked }))}
                  />
                  {t("admin.stories.setFeatured")}
                </label>

                <button
                  disabled={submitting || uploadingCover || uploadingVideo}
                  className="h-11 px-6 rounded-xl bg-[#8b2942] text-white text-sm font-semibold disabled:opacity-60"
                >
                  {submitting ? t("admin.stories.publishing") : t("admin.stories.publish")}
                </button>
              </div>
            </form>
            )}

            <div className="mt-6 bg-white rounded-2xl border border-[#e7e2dc] p-6">
              <h2 className="text-base font-semibold text-[#3b2f2a]">{t("admin.stories.allStories")}</h2>
              {loading ? (
                <p className="text-sm text-[#7a6f66] mt-4">{t("common.loading")}</p>
              ) : visibleStories.length === 0 ? (
                <p className="text-sm text-[#7a6f66] mt-4">{t("admin.stories.noStories")}</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {visibleStories.map((story) => (
                    <div key={story._id} className="flex items-center justify-between border border-[#eee7e1] rounded-xl p-4">
                      <div>
                        <p className="font-medium text-[#3b2f2a]">{story.title}</p>
                        <p className="text-xs text-[#7a6f66] mt-1">
                          {story.type === "article" ? t("admin.stories.article") : t("admin.stories.video")} | {story.createdByRole} | {story.status}
                          {story.isFeatured ? ` | ${t("admin.stories.featured")}` : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setViewingStory(story)}
                          className="h-9 w-9 rounded-lg border border-[#e7e2dc] text-[#3b2f2a] flex items-center justify-center hover:bg-[#f4f1ed]"
                          title={t("admin.stories.view")}
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => openEditModal(story)}
                          className="h-9 w-9 rounded-lg border border-[#e7e2dc] text-[#3b2f2a] flex items-center justify-center hover:bg-[#f4f1ed]"
                          title={t("admin.stories.edit")}
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => deleteStory(story._id)}
                          className="h-9 w-9 rounded-lg border border-red-200 text-red-600 flex items-center justify-center hover:bg-red-50"
                          title={t("admin.stories.delete")}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {viewingStory && (
        <StoryViewModal story={viewingStory} onClose={() => setViewingStory(null)} />
      )}

      {editingStory && (
        <StoryEditModal
          form={editForm}
          setForm={setEditForm}
          submitting={submitting}
          onClose={() => setEditingStory(null)}
          onSubmit={updateStory}
        />
      )}
    </div>
  );
}

function StoryViewModal({ story, onClose }) {
  const { t } = useTranslation();

  return (
    <div className="fixed inset-0 z-[70] bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-3xl rounded-2xl border border-[#e7e2dc]">
        <div className="p-5 border-b border-[#e7e2dc] flex items-center justify-between">
          <h3 className="text-lg font-semibold">{story.title}</h3>
          <button onClick={onClose} className="text-sm text-[#7a6f66]">{t("common.close")}</button>
        </div>
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          <img src={story.coverImage || "/assets/story-hero.jpg"} alt={story.title} className="w-full h-64 object-cover rounded-xl" />
          <p className="text-xs text-[#7a6f66]">
            {story.type === "article" ? t("admin.stories.article") : t("admin.stories.video")} | {story.tag} | {story.status} | {story.readMins || 5} {t("stories.minRead")}
          </p>
          <p className="text-sm">{story.excerpt}</p>
          <p className="whitespace-pre-line text-sm">{story.content || t("admin.stories.noContent")}</p>
        </div>
      </div>
    </div>
  );
}

function StoryEditModal({ form, setForm, submitting, onClose, onSubmit }) {
  const { t } = useTranslation();
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  async function uploadMedia(file, folder) {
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
    const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`, {
      method: "POST",
      body: formData,
    });
    if (!uploadRes.ok) throw new Error("Upload failed");
    const data = await uploadRes.json();
    return data.secure_url;
  }

  async function handleCoverUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingCover(true);
      const url = await uploadMedia(file, "ceylon360/stories/images");
      setForm((p) => ({ ...p, coverImage: url }));
      toast.success(t("admin.stories.coverUploaded"));
    } catch {
      toast.error(t("admin.stories.coverUploadError"));
    } finally {
      setUploadingCover(false);
      e.target.value = "";
    }
  }

  async function handleVideoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingVideo(true);
      const url = await uploadMedia(file, "ceylon360/stories/videos");
      setForm((p) => ({ ...p, videoUrl: url }));
      toast.success(t("admin.stories.videoUploaded"));
    } catch {
      toast.error(t("admin.stories.videoUploadError"));
    } finally {
      setUploadingVideo(false);
      e.target.value = "";
    }
  }

  return (
    <div className="fixed inset-0 z-[70] bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-3xl rounded-2xl border border-[#e7e2dc]">
        <div className="p-5 border-b border-[#e7e2dc] flex items-center justify-between">
          <h3 className="text-lg font-semibold">{t("admin.stories.editStory")}</h3>
          <button onClick={onClose} className="text-sm text-[#7a6f66]">{t("common.close")}</button>
        </div>
        <form onSubmit={onSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} className="h-11 rounded-xl border border-[#e7e2dc] bg-[#f4f1ed] px-4" />
            <label className="h-11 px-4 rounded-xl border border-[#e7e2dc] bg-[#f4f1ed] inline-flex items-center gap-2 text-sm cursor-pointer">
              {uploadingCover ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
              {uploadingCover ? t("admin.stories.uploading") : t("admin.stories.uploadCover")}
              <input type="file" accept="image/*" className="hidden" onChange={handleCoverUpload} disabled={uploadingCover} />
            </label>
          </div>
          {form.coverImage && (
            <div className="space-y-2">
              <p className="text-xs text-[#7a6f66]">{t("admin.stories.currentCover")}</p>
              <img
                src={form.coverImage}
                alt={t("admin.stories.coverPreview")}
                className="w-full h-52 object-cover rounded-xl border border-[#e7e2dc]"
              />
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <select value={form.type} onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))} className="h-11 rounded-xl border border-[#e7e2dc] bg-[#f4f1ed] px-4">
              <option value="article">{t("admin.stories.article")}</option>
              <option value="video">{t("admin.stories.video")}</option>
            </select>
            <input value={form.tag} onChange={(e) => setForm((p) => ({ ...p, tag: e.target.value }))} className="h-11 rounded-xl border border-[#e7e2dc] bg-[#f4f1ed] px-4" />
            <input type="number" min="1" value={form.readMins} onChange={(e) => setForm((p) => ({ ...p, readMins: e.target.value }))} className="h-11 rounded-xl border border-[#e7e2dc] bg-[#f4f1ed] px-4" />
            <input value={form.duration} onChange={(e) => setForm((p) => ({ ...p, duration: e.target.value }))} className="h-11 rounded-xl border border-[#e7e2dc] bg-[#f4f1ed] px-4" />
          </div>
          <textarea rows={2} value={form.excerpt} onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))} className="w-full rounded-xl border border-[#e7e2dc] bg-[#f4f1ed] px-4 py-3" />
          <textarea rows={5} value={form.content} onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))} className="w-full rounded-xl border border-[#e7e2dc] bg-[#f4f1ed] px-4 py-3" />
          {form.type === "video" && (
            <div className="space-y-3">
              <label className="h-11 px-4 rounded-xl border border-[#e7e2dc] bg-[#f4f1ed] inline-flex items-center gap-2 text-sm cursor-pointer">
                {uploadingVideo ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                {uploadingVideo ? t("admin.stories.uploading") : t("admin.stories.uploadVideo")}
                <input type="file" accept="video/*" className="hidden" onChange={handleVideoUpload} disabled={uploadingVideo} />
              </label>
              {form.videoUrl && (
                <video
                  src={form.videoUrl}
                  controls
                  className="w-full rounded-xl border border-[#e7e2dc] bg-black"
                />
              )}
            </div>
          )}
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm((p) => ({ ...p, isFeatured: e.target.checked }))} />
            {t("admin.stories.setFeatured")}
          </label>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="h-10 px-5 rounded-lg border border-[#8b2942] text-[#8b2942]">{t("common.cancel")}</button>
            <button disabled={submitting || uploadingCover || uploadingVideo} className="h-10 px-5 rounded-lg bg-[#8b2942] text-white disabled:opacity-60">{submitting ? t("common.saving") : t("common.saveChanges")}</button>
          </div>
        </form>
      </div>
    </div>
  );
}