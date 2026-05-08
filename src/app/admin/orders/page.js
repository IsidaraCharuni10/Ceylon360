"use client";

import { useState, useMemo, useEffect } from "react";
import Navbar from "@/components/layout/Navbar";
import AdminSidebar from "@/components/admin/AdminSidebar";
import {
  Search,
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/useTranslation";

const ROWS_PER_PAGE = 5;

export default function AdminOrdersPage() {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(t("admin.orders.allStatuses"));
  const [page, setPage] = useState(1);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadOrders() {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/orders");
      const data = await res.json();

      if (!res.ok) throw new Error();
      setOrders(data);
    } catch (err) {
      toast.error(t("admin.orders.loadError"));
    } finally {
      setLoading(false);
    }
  }

  const filtered = useMemo(() => {
    return orders.filter((order) => {
      const searchMatch =
        order.id.toLowerCase().includes(search.toLowerCase()) ||
        order.customer.toLowerCase().includes(search.toLowerCase()) ||
        order.email.toLowerCase().includes(search.toLowerCase());

      const statusMatch =
        statusFilter === t("admin.orders.allStatuses") || order.status === statusFilter;

      return searchMatch && statusMatch;
    });
  }, [search, statusFilter, orders, t]);

  const totalPages = Math.ceil(filtered.length / ROWS_PER_PAGE);
  const paginated = filtered.slice(
    (page - 1) * ROWS_PER_PAGE,
    page * ROWS_PER_PAGE
  );

  function statusStyle(status) {
    switch (status) {
      case "Pending":
        return "bg-yellow-100 text-yellow-800";
      case "Processing":
        return "bg-blue-100 text-blue-700";
      case "Shipped":
        return "bg-purple-100 text-purple-700";
      case "Delivered":
        return "bg-green-100 text-green-700";
      case "Cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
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
              <ShoppingCart className="text-[#8b2942]" size={20} />
              <div>
                <h1 className="text-xl font-semibold text-[#3b2f2a]">
                  {t("admin.orders.title")}
                </h1>
                <p className="text-sm text-[#7a6f66]">
                  {t("admin.orders.description")}
                </p>
              </div>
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
                    placeholder={t("admin.orders.searchPlaceholder")}
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#f4f1ed] border border-[#e7e2dc] focus:outline-none focus:border-[#8b2942]"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  className="h-11 px-4 rounded-xl bg-[#f4f1ed] border border-[#e7e2dc] text-sm"
                >
                  <option>{t("admin.orders.allStatuses")}</option>
                  <option>Pending</option>
                  <option>Processing</option>
                  <option>Shipped</option>
                  <option>Delivered</option>
                  <option>Cancelled</option>
                </select>
              </div>
            </div>

            <div className="mt-6 bg-white border border-[#e7e2dc] rounded-2xl p-6 min-h-[400px]">
              <h2 className="text-sm font-medium text-[#3b2f2a] mb-4">
                {t("admin.orders.allOrders")} ({filtered.length})
              </h2>

              {loading ? (
                <div className="flex justify-center py-20">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#8b2942]"></div>
                </div>
              ) : paginated.length === 0 ? (
                <div className="text-center py-20 text-sm text-[#7a6f66]">
                  {t("admin.orders.noOrders")}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-[900px] w-full text-sm">
                    <thead className="text-xs text-[#7a6f66] border-b border-[#e7e2dc]">
                      <tr>
                        <th className="text-left py-3">{t("admin.orders.orderNumber")}</th>
                        <th className="text-left">{t("admin.orders.customer")}</th>
                        <th className="text-left">{t("admin.orders.total")}</th>
                        <th className="text-left">{t("admin.orders.payment")}</th>
                        <th className="text-left">{t("admin.orders.status")}</th>
                        <th className="text-left">{t("admin.orders.date")}</th>
                      </tr>
                    </thead>

                    <tbody>
                      {paginated.map((order) => (
                        <tr
                          key={order.id}
                          className="border-b border-[#e7e2dc] hover:bg-[#faf7f4]"
                        >
                          <td className="py-4 font-medium">{order.id}</td>
                          <td>
                            <div>
                              <p>{order.customer}</p>
                              <p className="text-xs text-[#7a6f66]">{order.email}</p>
                            </div>
                          </td>
                          <td>Rs. {order.total.toLocaleString()}</td>
                          <td>{order.payment}</td>
                          <td>
                            <span
                              className={`px-3 py-1 rounded-full text-xs ${statusStyle(
                                order.status
                              )}`}
                            >
                              {order.status}
                            </span>
                          </td>
                          <td>{order.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {totalPages > 1 && !loading && (
                <div className="flex justify-between items-center mt-6 text-sm">
                  <span>
                    {t("admin.orders.page")} {page} {t("admin.orders.of")} {totalPages}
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
    </div>
  );
}