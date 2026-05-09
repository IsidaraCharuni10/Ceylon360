"use client";

import { useState, useEffect, useMemo } from "react";
import Navbar from "@/components/layout/Navbar";
import ArtisanSidebar from "@/components/artisan/ArtisanSidebar";
import { Search, Package, ChevronLeft, ChevronRight, Eye, Download, Filter } from "lucide-react";
import { useAuth } from "@/state/auth/AuthProvider";
import { toast } from "sonner";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/hooks/useTranslation";

const ROWS_PER_PAGE = 5;

export default function ArtisanOrdersPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { firebaseUser, dbUser, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(t("artisan.orders.allStatus"));
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [dateFilter, setDateFilter] = useState("all");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (!authLoading) {
      if (!firebaseUser) {
        router.push("/login");
      } else if (dbUser?.role !== "artisan") {
        router.push("/");
      }
    }
  }, [firebaseUser, dbUser, authLoading, router]);

  useEffect(() => {
    if (firebaseUser && dbUser && dbUser.role === "artisan") {
      fetchOrders();
    }
  }, [firebaseUser, dbUser]);

  async function fetchOrders() {
    try {
      setLoading(true);

      const response = await fetch(`/api/admin/orders?artisanId=${dbUser._id}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error("Failed to fetch orders");
      }

      const transformedOrders = data.map(order => {
        const artisanItems = order.items?.filter(
          item => item.artisanId === dbUser._id
        ) || [];

        return {
          id: order.orderId || order.id,
          customer: order.shipping?.fullName || order.customer || t("artisan.orders.customer"),
          product: artisanItems.map(item => item.name).join(", ") || t("artisan.orders.product"),
          total: artisanItems.reduce((sum, item) => sum + (item.price * item.qty), 0),
          status: order.status || "Pending",
          date: formatDate(order.createdAt || order.date),
          items: artisanItems,
          allItems: order.items || [],
          shipping: order.shipping || {},
          paymentMethod: order.paymentMethod || "cod",
          orderId: order.orderId || order.id,
        };
      });

      setOrders(transformedOrders);
    } catch (err) {
      console.error("Error fetching orders:", err);
      toast.error(t("artisan.orders.loadError"));
    } finally {
      setLoading(false);
    }
  }

  function formatDate(dateString) {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-LK", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchMatch =
        order.id?.toLowerCase().includes(search.toLowerCase()) ||
        order.customer?.toLowerCase().includes(search.toLowerCase()) ||
        order.product?.toLowerCase().includes(search.toLowerCase());

      const statusMatch =
        statusFilter === t("artisan.orders.allStatus") ||
        order.status === statusFilter;

      let dateMatch = true;
      if (dateFilter !== "all") {
        const orderDate = new Date(order.date);
        const today = new Date();

        if (dateFilter === "today") {
          dateMatch = orderDate.toDateString() === today.toDateString();
        } else if (dateFilter === "week") {
          const weekAgo = new Date(today.setDate(today.getDate() - 7));
          dateMatch = orderDate >= weekAgo;
        } else if (dateFilter === "month") {
          const monthAgo = new Date(today.setMonth(today.getMonth() - 1));
          dateMatch = orderDate >= monthAgo;
        }
      }

      return searchMatch && statusMatch && dateMatch;
    });
  }, [orders, search, statusFilter, dateFilter, t]);

  const totalPages = Math.ceil(filteredOrders.length / ROWS_PER_PAGE);
  const paginatedOrders = filteredOrders.slice(
    (page - 1) * ROWS_PER_PAGE,
    page * ROWS_PER_PAGE
  );

  function handleSearchChange(value) {
    setSearch(value);
    setPage(1);
  }

  function handleFilterChange(value) {
    setStatusFilter(value);
    setPage(1);
  }

  function handleDateFilterChange(value) {
    setDateFilter(value);
    setPage(1);
  }

  function getStatusColor(status) {
    switch (status?.toLowerCase()) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "processing":
        return "bg-blue-100 text-blue-700";
      case "shipped":
        return "bg-purple-100 text-purple-700";
      case "delivered":
      case "completed":
        return "bg-green-100 text-green-700";
      case "cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  }

  async function updateOrderStatus(orderId, newStatus) {
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || t("artisan.orders.updateError"));
      }

      toast.success(t("artisan.orders.statusUpdated", { status: newStatus }));
      fetchOrders();
    } catch (err) {
      console.error(err);
      toast.error(t("artisan.orders.updateFailed"));
    }
  }

  function exportToCSV() {
    const headers = [
      t("artisan.orders.orderId"),
      t("artisan.orders.customer"),
      t("artisan.orders.product"),
      t("artisan.orders.total"),
      t("artisan.orders.status"),
      t("artisan.orders.date")
    ];
    
    const csvData = filteredOrders.map(order => [
      order.id,
      order.customer,
      order.product,
      order.total,
      order.status,
      order.date,
    ]);

    const csvContent = [
      headers.join(","),
      ...csvData.map(row => row.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `orders-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#f6f2ed] flex flex-col">
        <Navbar />
        <div className="flex flex-1 pt-16">
          <ArtisanSidebar />
          <main className="flex-1 p-8 flex items-center justify-center">
            <div className="text-center">{t("common.loading")}</div>
          </main>
        </div>
      </div>
    );
  }

  if (!firebaseUser || dbUser?.role !== "artisan") {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#f6f2ed] flex flex-col">
      <Navbar />

      <div className="flex flex-1 pt-16">
        <ArtisanSidebar />

        <main className="flex-1 p-8 overflow-x-hidden">
          <div className="max-w-7xl mx-auto w-full">
            <div className="bg-white border border-[#e7e2dc] rounded-2xl p-8 w-full">

              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Package size={24} className="text-[#3b2f2a]" />
                  <div>
                    <h1 className="text-2xl font-semibold text-[#3b2f2a]">
                      {t("artisan.orders.title")}
                    </h1>
                    <p className="text-sm text-[#7a6f66]">
                      {t("artisan.orders.description")}
                    </p>
                  </div>
                </div>

                {filteredOrders.length > 0 && (
                  <button
                    onClick={exportToCSV}
                    className="flex items-center gap-2 px-4 py-2 border border-[#8b2942] text-[#8b2942] rounded-lg text-sm hover:bg-[#faf4f6] transition"
                  >
                    <Download size={16} />
                    {t("artisan.orders.exportCSV")}
                  </button>
                )}
              </div>

              <div className="mt-6 space-y-4">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#7a6f66]"
                    />
                    <input
                      value={search}
                      onChange={(e) => handleSearchChange(e.target.value)}
                      placeholder={t("artisan.orders.searchPlaceholder")}
                      className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#f4f1ed] border border-[#e7e2dc] focus:outline-none focus:border-[#8b2942]"
                    />
                  </div>

                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="flex items-center gap-2 px-4 py-2 border border-[#8b2942] text-[#8b2942] rounded-xl text-sm hover:bg-[#faf4f6] transition md:hidden"
                  >
                    <Filter size={16} />
                    {t("artisan.orders.filters")}
                  </button>

                  <div className={`${showFilters ? "flex" : "hidden"} md:flex gap-4 flex-col md:flex-row`}>
                    <select
                      value={statusFilter}
                      onChange={(e) => handleFilterChange(e.target.value)}
                      className="h-11 px-4 rounded-xl bg-[#f4f1ed] border border-[#e7e2dc] text-sm text-[#3b2f2a] focus:outline-none focus:border-[#8b2942]"
                    >
                      <option>{t("artisan.orders.allStatus")}</option>
                      <option>Pending</option>
                      <option>Processing</option>
                      <option>Shipped</option>
                      <option>Delivered</option>
                      <option>Cancelled</option>
                    </select>

                    <select
                      value={dateFilter}
                      onChange={(e) => handleDateFilterChange(e.target.value)}
                      className="h-11 px-4 rounded-xl bg-[#f4f1ed] border border-[#e7e2dc] text-sm text-[#3b2f2a] focus:outline-none focus:border-[#8b2942]"
                    >
                      <option value="all">{t("artisan.orders.allTime")}</option>
                      <option value="today">{t("artisan.orders.today")}</option>
                      <option value="week">{t("artisan.orders.last7Days")}</option>
                      <option value="month">{t("artisan.orders.last30Days")}</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="mt-8 w-full">
                {loading ? (
                  <div className="text-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#8b2942] mx-auto"></div>
                    <p className="mt-4 text-sm text-[#7a6f66]">{t("common.loading")}</p>
                  </div>
                ) : filteredOrders.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="mx-auto h-16 w-16 rounded-full bg-[#f3f0ec] flex items-center justify-center">
                      <Package size={28} className="text-[#c2b8ae]" />
                    </div>

                    <h2 className="mt-6 text-lg font-medium text-[#3b2f2a]">
                      {t("artisan.orders.noOrders")}
                    </h2>

                    <p className="mt-2 text-sm text-[#7a6f66] max-w-md mx-auto">
                      {search || statusFilter !== t("artisan.orders.allStatus") || dateFilter !== "all"
                        ? t("artisan.orders.adjustFilters")
                        : t("artisan.orders.noOrdersDesc")}
                    </p>

                    {(search || statusFilter !== t("artisan.orders.allStatus") || dateFilter !== "all") && (
                      <button
                        onClick={() => {
                          setSearch("");
                          setStatusFilter(t("artisan.orders.allStatus"));
                          setDateFilter("all");
                          setPage(1);
                        }}
                        className="mt-6 text-sm text-[#8b2942] hover:underline"
                      >
                        {t("artisan.orders.clearFilters")}
                      </button>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="overflow-x-auto">
                      <table className="min-w-[1000px] w-full text-sm">
                        <thead className="bg-[#faf7f4] text-[#7a6f66] text-xs">
                          <tr>
                            <th className="px-6 py-4 text-left">{t("artisan.orders.orderId")}</th>
                            <th className="px-6 py-4 text-left">{t("artisan.orders.customer")}</th>
                            <th className="px-6 py-4 text-left">{t("artisan.orders.products")}</th>
                            <th className="px-6 py-4 text-left">{t("artisan.orders.total")}</th>
                            <th className="px-6 py-4 text-left">{t("artisan.orders.status")}</th>
                            <th className="px-6 py-4 text-left">{t("artisan.orders.date")}</th>
                            <th className="px-6 py-4 text-left">{t("artisan.orders.actions")}</th>
                          </tr>
                        </thead>

                        <tbody>
                          {paginatedOrders.map((order) => (
                            <tr
                              key={order.id}
                              className="border-t border-[#e7e2dc] hover:bg-[#faf7f4] transition"
                            >
                              <td className="px-6 py-4 font-medium text-[#8b2942]">
                                {order.id}
                              </td>

                              <td className="px-6 py-4">
                                <div>
                                  <p className="font-medium text-[#3b2f2a]">{order.customer}</p>
                                  <p className="text-xs text-[#7a6f66]">
                                    {order.shipping?.phone || ""}
                                  </p>
                                </div>
                              </td>

                              <td className="px-6 py-4">
                                <div className="max-w-[250px]">
                                  <p className="font-medium text-[#3b2f2a] truncate">
                                    {order.product}
                                  </p>
                                  {order.items?.length > 1 && (
                                    <p className="text-xs text-[#7a6f66] mt-1">
                                      {order.items.length} {t("artisan.orders.items")}
                                    </p>
                                  )}
                                  {order.allItems?.length > order.items?.length && (
                                    <p className="text-xs text-[#7a6f66] mt-1">
                                      + {order.allItems.length - order.items.length} {t("artisan.orders.fromOthers")}
                                    </p>
                                  )}
                                </div>
                              </td>

                              <td className="px-6 py-4 font-medium text-[#3b2f2a]">
                                Rs. {order.total.toLocaleString()}
                              </td>

                              <td className="px-6 py-4">
                                <span
                                  className={`px-3 py-1 text-xs rounded-full cursor-pointer ${getStatusColor(order.status)}`}
                                >
                                  {order.status}
                                </span>
                              </td>

                              <td className="px-6 py-4 text-[#7a6f66]">
                                {order.date}
                              </td>

                              <td className="px-6 py-4">
                                <button
                                  onClick={() => setSelectedOrder(order)}
                                  className="text-[#8b2942] hover:text-[#6d1f35] transition p-2 hover:bg-[#faf7f4] rounded-lg"
                                  title={t("artisan.orders.viewDetails")}
                                >
                                  <Eye size={18} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {totalPages > 1 && (
                      <div className="flex flex-col sm:flex-row justify-between items-center px-6 py-4 border-t border-[#e7e2dc] text-sm gap-4">
                        <span className="text-[#7a6f66]">
                          {t("artisan.orders.showing")} {(page - 1) * ROWS_PER_PAGE + 1} {t("artisan.orders.to")} {Math.min(page * ROWS_PER_PAGE, filteredOrders.length)} {t("artisan.orders.of")} {filteredOrders.length} {t("artisan.orders.orders")}
                        </span>

                        <div className="flex gap-2">
                          <button
                            disabled={page === 1}
                            onClick={() => setPage(page - 1)}
                            className="px-3 py-1 border rounded-lg disabled:opacity-40 hover:bg-[#faf7f4] transition flex items-center gap-1"
                          >
                            <ChevronLeft size={16} />
                            {t("artisan.orders.previous")}
                          </button>

                          <span className="px-4 py-1 bg-[#8b2942] text-white rounded-lg">
                            {page}
                          </span>

                          <button
                            disabled={page === totalPages}
                            onClick={() => setPage(page + 1)}
                            className="px-3 py-1 border rounded-lg disabled:opacity-40 hover:bg-[#faf7f4] transition flex items-center gap-1"
                          >
                            {t("artisan.orders.next")}
                            <ChevronRight size={16} />
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>

      {selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onStatusChange={updateOrderStatus}
        />
      )}
    </div >
  );
}

function OrderDetailsModal({ order, onClose, onStatusChange }) {
  const { t } = useTranslation();
  const [updating, setUpdating] = useState(false);

  async function handleStatusChange(newStatus) {
    if (updating) return;
    setUpdating(true);
    await onStatusChange(order.id, newStatus);
    setUpdating(false);
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">

        <div className="sticky top-0 bg-white border-b border-[#e7e2dc] p-6 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold text-[#3b2f2a]">
              {t("artisan.orders.orderDetails")}
            </h2>
            <p className="text-sm text-[#7a6f66] mt-1">{order.id}</p>
          </div>
          <button
            onClick={onClose}
            className="text-[#7a6f66] hover:text-[#3b2f2a] transition p-2 hover:bg-[#faf7f4] rounded-lg"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-6">

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <span className="text-sm font-medium text-[#7a6f66]">{t("artisan.orders.updateStatus")}</span>
            <div className="flex flex-wrap gap-2">
              {["Pending", "Processing", "Shipped", "Delivered", "Cancelled"].map((status) => (
                <button
                  key={status}
                  onClick={() => handleStatusChange(status)}
                  disabled={updating || status === order.status}
                  className={`px-3 py-1 text-xs rounded-full transition ${status === order.status
                    ? "bg-[#8b2942] text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-[#8b2942] hover:text-white"
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[#faf7f4] rounded-xl p-6">
            <h3 className="text-sm font-semibold text-[#3b2f2a] mb-4">
              {t("artisan.orders.customerInfo")}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-[#7a6f66] text-xs">{t("artisan.orders.name")}</p>
                <p className="font-medium text-[#3b2f2a]">{order.customer}</p>
              </div>
              {order.shipping?.phone && (
                <div>
                  <p className="text-[#7a6f66] text-xs">{t("artisan.orders.phone")}</p>
                  <p className="font-medium text-[#3b2f2a]">{order.shipping.phone}</p>
                </div>
              )}
              {order.shipping?.email && (
                <div>
                  <p className="text-[#7a6f66] text-xs">{t("artisan.orders.email")}</p>
                  <p className="font-medium text-[#3b2f2a]">{order.shipping.email}</p>
                </div>
              )}
              {order.shipping?.address && (
                <div className="md:col-span-2">
                  <p className="text-[#7a6f66] text-xs">{t("artisan.orders.address")}</p>
                  <p className="font-medium text-[#3b2f2a]">{order.shipping.address}</p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-[#faf7f4] rounded-xl p-6">
            <h3 className="text-sm font-semibold text-[#3b2f2a] mb-4">
              {t("artisan.orders.yourItems")}
            </h3>
            <div className="space-y-4">
              {order.items?.map((item, index) => (
                <div key={index} className="flex justify-between items-center border-b border-[#e7e2dc] pb-3 last:border-0 last:pb-0">
                  <div>
                    <p className="font-medium text-[#3b2f2a]">{item.name}</p>
                    <p className="text-xs text-[#7a6f66] mt-1">{t("artisan.orders.quantity")}: {item.qty}</p>
                  </div>
                  <p className="font-medium text-[#8b2942]">
                    Rs. {(item.price * item.qty).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#faf7f4] rounded-xl p-6">
            <h3 className="text-sm font-semibold text-[#3b2f2a] mb-4">
              {t("artisan.orders.paymentSummary")}
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-[#7a6f66]">{t("artisan.orders.itemsSubtotal")}</span>
                <span className="font-medium text-[#3b2f2a]">Rs. {order.total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#7a6f66]">{t("artisan.orders.paymentMethod")}</span>
                <span className="font-medium capitalize text-[#3b2f2a]">{order.paymentMethod}</span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 bg-[#8b2942] text-white rounded-xl text-sm font-medium hover:bg-[#6d1f35] transition"
          >
            {t("common.close")}
          </button>
        </div>
      </div>
    </div>
  );
}