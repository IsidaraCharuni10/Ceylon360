"use client";

import { useState, useMemo, useEffect } from "react";
import Navbar from "@/components/layout/Navbar";
import AdminSidebar from "@/components/admin/AdminSidebar";
import {
  Search,
  Box,
  Eye,
  EyeOff,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ViewIcon,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/useTranslation";

const ROWS_PER_PAGE = 5;

export default function ProductModerationPage() {
  const { t } = useTranslation();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    loadProducts();
  }, [])

  async function loadProducts() {
    try {
      const res = await fetch("/api/admin/products");
      const data = await res.json();

      if (!res.ok) throw new Error();

      setProducts(data);
    } catch {
      toast.error(t("admin.products.loadError"));
    }
  }

  const filtered = useMemo(() => {
    return products.filter((p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase()) ||
      p.shop.toLowerCase().includes(search.toLowerCase())
    )
  }, [search, products])

  const totalPages = Math.ceil(filtered.length / ROWS_PER_PAGE)

  const paginated = filtered.slice(
    (page - 1) * ROWS_PER_PAGE,
    page * ROWS_PER_PAGE
  )

  async function updateStatus(id, newStatus) {
    try {
      await fetch(`/api/admin/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      })

      setProducts(prev =>
        prev.map(p =>
          p.id === id ? { ...p, status: newStatus } : p
        )
      )
    } catch {
      toast.error(t("admin.products.updateError"))
    }
  }

  async function toggleEnable(id) {
    const product = products.find(p => p.id === id)
    const newStatus = product.enabled ? "Suspended" : "Published"
    updateStatus(id, newStatus)

    setProducts(prev =>
      prev.map(p =>
        p.id === id
          ? { ...p, enabled: !p.enabled, status: newStatus }
          : p
      )
    )
  }

  async function deleteProduct(id) {
    if (!confirm(t("admin.products.deleteConfirm"))) return

    try {
      await fetch(`/api/admin/products/${id}`, {
        method: "DELETE"
      })

      setProducts(prev => prev.filter(p => p.id !== id))
      toast.success(t("admin.products.deleted"))
    } catch {
      toast.error(t("admin.products.deleteError"))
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
              <Box className="text-[#8b2942]" size={20} />
              <div>
                <h1 className="text-xl font-semibold text-[#3b2f2a]">
                  {t("admin.products.title")}
                </h1>
                <p className="text-sm text-[#7a6f66]">
                  {t("admin.products.description")}
                </p>
              </div>
            </div>

            <div className="mt-6 bg-white border border-[#e7e2dc] rounded-2xl p-6">
              <div className="relative">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7a6f66]" />
                <input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value)
                    setPage(1)
                  }}
                  placeholder={t("admin.products.searchPlaceholder")}
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#f4f1ed] border border-[#e7e2dc] focus:outline-none focus:border-[#8b2942]"
                />
              </div>
            </div>

            <div className="mt-6 bg-white border border-[#e7e2dc] rounded-2xl p-6 min-h-[350px]">

              <h2 className="text-sm font-medium text-[#3b2f2a] mb-4">
                {t("admin.products.allProducts")} ({filtered.length})
              </h2>

              <div className="overflow-x-auto">
                <table className="min-w-[900px] w-full text-sm">

                  <thead className="text-xs text-[#7a6f66] border-b border-[#e7e2dc]">
                    <tr>
                      <th className="text-left py-3">{t("admin.products.product")}</th>
                      <th>{t("admin.products.shop")}</th>
                      <th>{t("admin.products.category")}</th>
                      <th>{t("admin.products.price")}</th>
                      <th>{t("admin.products.stock")}</th>
                      <th>{t("admin.products.status")}</th>
                      <th>{t("admin.products.actions")}</th>
                    </tr>
                  </thead>

                  <tbody>
                    {paginated.map(product => (
                      <tr
                        key={product.id}
                        className={`border-b border-[#e7e2dc] ${!product.enabled ? "opacity-40" : ""}`}
                      >
                        <td className="py-4 font-medium">{product.name}</td>
                        <td>{product.shop}</td>
                        <td>{product.category}</td>
                        <td>Rs. {product.price}</td>
                        <td>{product.stock}</td>

                        <td>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium inline-flex items-center
                              ${product.status === "Published"
                                ? "bg-[#8b2942] text-white"
                                : product.status === "Draft"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : "bg-gray-200 text-gray-700"
                              }`}
                          >
                            {product.status}
                          </span>
                        </td>

                        <td>
                          <div className="flex items-center gap-4">
                            <button onClick={() => setSelectedProduct(product)}>
                              <ViewIcon size={16} />
                            </button>

                            <button onClick={() => toggleEnable(product.id)}>
                              {product.enabled ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>

                            <button onClick={() => deleteProduct(product.id)} className="text-red-600">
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
                    {t("admin.products.page")} {page} {t("admin.products.of")} {totalPages}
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
            </div>
          </div>
        </main>
      </div>

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  )
}

function ProductModal({ product, onClose }) {
  const { t } = useTranslation();

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 w-full max-w-md relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4"
        >
          <X size={18} />
        </button>

        <h2 className="text-lg font-semibold mb-4">
          {product.name}
        </h2>

        <div className="text-sm space-y-2">
          <p><strong>{t("admin.products.shop")}:</strong> {product.shop}</p>
          <p><strong>{t("admin.products.category")}:</strong> {product.category}</p>
          <p><strong>{t("admin.products.price")}:</strong> Rs. {product.price}</p>
          <p><strong>{t("admin.products.stock")}:</strong> {product.stock}</p>
          <p><strong>{t("admin.products.status")}:</strong> {product.status}</p>
          <p className="mt-4 text-[#7a6f66]">
            {product.description}
          </p>
        </div>
      </div>
    </div>
  );
}