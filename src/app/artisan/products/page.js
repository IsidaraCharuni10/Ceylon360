"use client";

import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/state/auth/AuthProvider";
import Navbar from "@/components/layout/Navbar";
import ArtisanSidebar from "@/components/artisan/ArtisanSidebar";
import Link from "next/link";
import {
  Search,
  Plus,
  MoreVertical,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

const ROWS_PER_PAGE = 5;

export default function ManageProductsPage() {
  const { t } = useTranslation();
  const { firebaseUser } = useAuth();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  const [activeMenu, setActiveMenu] = useState(null);
  const [menuPosition, setMenuPosition] = useState(null);
  const [activeStatus, setActiveStatus] = useState(null);

  useEffect(() => {
    if (!firebaseUser) return;

    async function fetchProducts() {
      try {
        setLoading(true);

        const res = await fetch(
          `/api/products?firebaseUID=${firebaseUser.uid}`
        );

        const data = await res.json();
        setProducts(data || []);
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, [firebaseUser]);

  async function deleteProduct(id) {
    if (!confirm(t("artisan.products.deleteConfirm"))) return;

    await fetch("/api/products", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firebaseUID: firebaseUser.uid,
        productId: id,
      }),
    });

    setProducts((prev) => prev.filter((p) => p._id !== id));
  }

  async function updateStatus(id, status) {
    await fetch("/api/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firebaseUID: firebaseUser.uid,
        productId: id,
        status,
      }),
    });

    setProducts((prev) =>
      prev.map((p) =>
        p._id === id ? { ...p, status } : p
      )
    );

    setActiveStatus(null);
  }

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filtered.length / ROWS_PER_PAGE);
  const paginated = filtered.slice(
    (page - 1) * ROWS_PER_PAGE,
    page * ROWS_PER_PAGE
  );

  function openMenu(e, id) {
    const rect = e.currentTarget.getBoundingClientRect();
    setMenuPosition({
      top: rect.bottom + window.scrollY,
      left: rect.right - 140 + window.scrollX,
    });
    setActiveMenu(id);
  }

  function closeMenu() {
    setActiveMenu(null);
  }

  return (
    <div className="min-h-screen bg-[#f6f2ed] flex flex-col">
      <Navbar />

      <div className="flex flex-1 pt-16">
        <ArtisanSidebar />
        <main className="flex-1 p-8 overflow-x-hidden">
          <div className="max-w-7xl mx-auto w-full">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-xl font-semibold text-[#3b2f2a]">
                  {t("artisan.products.title")}
                </h1>
                <p className="text-sm text-[#7a6f66]">
                  {t("artisan.products.manageCatalog")}
                </p>
              </div>

              <Link
                href="/artisan/products/new"
                className="flex items-center gap-2 h-10 px-5 bg-[#8b2942] text-white rounded-xl text-sm font-medium"
              >
                <Plus size={16} />
                {t("artisan.products.addProduct")}
              </Link>
            </div>

            <div className="mt-6 relative">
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
                placeholder={t("artisan.products.searchPlaceholder")}
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#f4f1ed] border border-[#e7e2dc]"
              />
            </div>

            <div className="mt-6 bg-white border border-[#e7e2dc] rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-[900px] w-full text-sm">
                  <thead className="bg-[#faf7f4] text-[#7a6f66] text-xs">
                    <tr>
                      <th className="px-6 py-4 text-left">{t("artisan.products.image")}</th>
                      <th className="px-6 py-4 text-left">{t("artisan.products.name")}</th>
                      <th className="px-6 py-4 text-left">{t("artisan.products.category")}</th>
                      <th className="px-6 py-4 text-left">{t("artisan.products.price")}</th>
                      <th className="px-6 py-4 text-left">{t("artisan.products.stock")}</th>
                      <th className="px-6 py-4 text-left">{t("artisan.products.status")}</th>
                      <th className="px-6 py-4"></th>
                    </tr>
                  </thead>

                  <tbody>
                    {paginated.map((product) => (
                      <tr
                        key={product._id}
                        className="border-t border-[#e7e2dc]"
                      >
                        <td className="px-6 py-4">
                          {product.images?.[0] ? (
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="h-12 w-12 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="h-12 w-12 rounded-lg bg-[#f4f1ed] flex items-center justify-center text-xs text-[#7a6f66]">
                              {t("artisan.products.noImage")}
                            </div>
                          )}
                        </td>

                        <td className="px-6 py-4">{product.name}</td>
                        <td className="px-6 py-4">{product.category}</td>
                        <td className="px-6 py-4">
                          Rs. {product.price.toLocaleString()}
                        </td>
                        <td className="px-6 py-4">{product.stock}</td>

                        <td className="px-6 py-4">
                          <button
                            onClick={() =>
                              setActiveStatus(
                                activeStatus === product._id
                                  ? null
                                  : product._id
                              )
                            }
                            className={`px-3 py-1 text-xs rounded-full ${product.status === "Draft"
                              ? "bg-[#f4d79b] text-[#7a4b00]"
                              : "bg-green-100 text-green-700"
                              }`}
                          >
                            {product.status}
                          </button>

                          {activeStatus === product._id && (
                            <div className="absolute mt-2 w-32 bg-white border rounded-xl shadow-md">
                              <button
                                onClick={() =>
                                  updateStatus(product._id, "Draft")
                                }
                                className="block w-full px-4 py-2 text-left text-sm hover:bg-[#faf7f4]"
                              >
                                Draft
                              </button>

                              <button
                                onClick={() =>
                                  updateStatus(product._id, "Published")
                                }
                                className="block w-full px-4 py-2 text-left text-sm hover:bg-[#faf7f4]"
                              >
                                Published
                              </button>
                            </div>
                          )}
                        </td>

                        <td className="px-6 py-4">
                          <button
                            onClick={(e) =>
                              openMenu(e, product._id)
                            }
                          >
                            <MoreVertical size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>

      {activeMenu && menuPosition && (
        <DropdownMenu
          position={menuPosition}
          close={closeMenu}
          productId={activeMenu}
          deleteProduct={deleteProduct}
        />
      )}
    </div>
  );
}

function DropdownMenu({
  position,
  close,
  productId,
  deleteProduct,
}) {
  const { t } = useTranslation();

  return (
    <div
      style={{
        position: "absolute",
        top: position.top,
        left: position.left,
      }}
      className="w-36 bg-white border rounded-xl shadow-lg z-[999]"
    >
      <Link
        href={`/artisan/products/new?edit=${productId}`}
        onClick={close}
        className="flex items-center gap-2 w-full px-4 py-3 text-sm hover:bg-[#faf7f4]"
      >
        <Pencil size={14} />
        {t("artisan.products.edit")}
      </Link>

      <button
        onClick={() => {
          deleteProduct(productId);
          close();
        }}
        className="flex items-center gap-2 w-full px-4 py-3 text-sm text-red-600 hover:bg-[#faf7f4]"
      >
        <Trash2 size={14} />
        {t("artisan.products.delete")}
      </button>
    </div>
  );
}