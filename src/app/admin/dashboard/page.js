"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/layout/Navbar";
import AdminSidebar from "@/components/admin/AdminSidebar";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import {
  Users,
  Store,
  Package,
  ShoppingCart,
  AlertCircle,
  Shield,
  DollarSign,
  FolderTree,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { useTranslation } from "@/hooks/useTranslation";

export default function AdminDashboardPage() {
  const { t } = useTranslation();
  const [stats, setStats] = useState({
    totalUsers: 0,
    artisanShops: 0,
    pendingVerifications: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    recentOrders: [],
    pendingShops: [],
    pendingCategories: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  async function fetchDashboardData() {
    try {
      setLoading(true);
      setError(null);

      const [usersRes, shopsRes, productsRes, ordersRes, categoriesRes] = await Promise.all([
        fetch("/api/admin/users").catch(err => ({ ok: false, error: err })),
        fetch("/api/admin/shops").catch(err => ({ ok: false, error: err })),
        fetch("/api/admin/products").catch(err => ({ ok: false, error: err })),
        fetch("/api/admin/orders").catch(err => ({ ok: false, error: err })),
        fetch("/api/admin/categories").catch(err => ({ ok: false, error: err })),
      ]);

      let users = [];
      if (usersRes.ok) {
        users = await usersRes.json().catch(() => []);
      }

      let shops = [];
      if (shopsRes.ok) {
        shops = await shopsRes.json().catch(() => []);
      }

      let products = [];
      if (productsRes.ok) {
        products = await productsRes.json().catch(() => []);
      }

      let orders = [];
      if (ordersRes.ok) {
        orders = await ordersRes.json().catch(() => []);
      }

      let categories = { categories: [], stats: {} };
      if (categoriesRes.ok) {
        categories = await categoriesRes.json().catch(() => ({ categories: [], stats: {} }));
      }

      const ordersArray = Array.isArray(orders) ? orders : [];
      
      const totalUsers = users.length || 0;
      const artisanShops = shops.length || 0;
      const pendingVerifications = shops.filter(s => s?.status === "Pending").length || 0;
      const totalProducts = products.length || 0;
      const totalOrders = ordersArray.length;
      
      const totalRevenue = ordersArray.reduce((sum, order) => {
        return sum + (Number(order?.total) || 0);
      }, 0);

      const recentOrders = ordersArray
        .sort((a, b) => new Date(b?.date || 0) - new Date(a?.date || 0))
        .slice(0, 5)
        .map(order => ({
          id: order?.id || order?.orderId || "N/A",
          customer: order?.customer || order?.shipping?.fullName || t("admin.dashboard.customer"),
          total: order?.total || 0,
          status: order?.status || "Pending",
        }));

      const pendingShops = shops
        .filter(s => s?.status === "Pending")
        .slice(0, 3)
        .map(shop => ({
          id: shop?.id || shop?._id,
          name: shop?.name || shop?.shopName || t("admin.dashboard.unnamedShop"),
          category: shop?.category || t("admin.dashboard.craft"),
        }));

      const pendingCategories = categories.stats?.pending || 0;

      setStats({
        totalUsers,
        artisanShops,
        pendingVerifications,
        totalProducts,
        totalOrders,
        totalRevenue,
        recentOrders,
        pendingShops,
        pendingCategories,
      });
    } catch (err) {
      console.error("Dashboard fetch error:", err);
      setError(t("admin.dashboard.loadError"));
      toast.error(t("admin.dashboard.loadError"));
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f6f2ed] flex flex-col">
        <Navbar />
        <div className="flex flex-1 pt-16">
          <AdminSidebar />
          <main className="flex-1 p-8 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#8b2942] mx-auto"></div>
              <p className="mt-4 text-sm text-[#7a6f66]">{t("common.loading")}</p>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#f6f2ed] flex flex-col">
        <Navbar />
        <div className="flex flex-1 pt-16">
          <AdminSidebar />
          <main className="flex-1 p-8 flex items-center justify-center">
            <div className="text-center">
              <AlertCircle size={48} className="mx-auto text-red-500 mb-4" />
              <p className="text-sm text-red-600">{error}</p>
              <button
                onClick={fetchDashboardData}
                className="mt-4 px-4 py-2 bg-[#8b2942] text-white rounded-lg text-sm"
              >
                {t("admin.dashboard.retry")}
              </button>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f2ed] flex flex-col">
      <Navbar />

      <div className="flex flex-1 pt-16">
        <AdminSidebar />

        <main className="flex-1 p-8 overflow-x-hidden">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-3">
              <Shield className="text-[#8b2942]" size={24} />
              <div>
                <h1 className="text-2xl font-semibold text-[#3b2f2a]">
                  {t("admin.dashboard.title")}
                </h1>
                <p className="text-sm text-[#7a6f66]">
                  {t("admin.dashboard.description")}
                </p>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                title={t("admin.dashboard.totalUsers")}
                value={stats.totalUsers}
                icon={<Users size={20} />}
              />
              <StatCard
                title={t("admin.dashboard.artisanShops")}
                value={stats.artisanShops}
                icon={<Store size={20} />}
              />
              <StatCard
                title={t("admin.dashboard.totalProducts")}
                value={stats.totalProducts}
                icon={<Package size={20} />}
              />
              <StatCard
                title={t("admin.dashboard.totalOrders")}
                value={stats.totalOrders}
                icon={<ShoppingCart size={20} />}
              />
              <StatCard
                title={t("admin.dashboard.totalRevenue")}
                value={`Rs. ${stats.totalRevenue.toLocaleString()}`}
                icon={<DollarSign size={20} />}
              />
              <StatCard
                title={t("admin.dashboard.pendingVerifications")}
                value={stats.pendingVerifications}
                icon={<AlertCircle size={20} />}
                highlight
              />
              <StatCard
                title={t("admin.dashboard.pendingCategories")}
                value={stats.pendingCategories}
                icon={<FolderTree size={20} />}
                highlight
              />
            </div>

            <div className="mt-8 grid lg:grid-cols-2 gap-6">
              <div className="bg-white border border-[#e7e2dc] rounded-2xl p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-semibold text-[#3b2f2a]">
                    {t("admin.dashboard.recentOrders")}
                  </h2>
                  <Link
                    href="/admin/orders"
                    className="text-sm text-[#8b2942] hover:underline"
                  >
                    {t("admin.dashboard.viewAll")}
                  </Link>
                </div>

                {stats.recentOrders.length === 0 ? (
                  <div className="text-center py-8 text-sm text-[#7a6f66]">
                    {t("admin.dashboard.noOrders")}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {stats.recentOrders.map((order, index) => (
                      <div key={order.id || index} className="flex justify-between items-center py-2 border-b border-[#f0ebe6] last:border-0">
                        <div>
                          <p className="font-medium text-[#3b2f2a]">{order.id}</p>
                          <p className="text-xs text-[#7a6f66]">{order.customer}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">Rs. {order.total.toLocaleString()}</p>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            order.status === "Pending" ? "bg-yellow-100 text-yellow-800" :
                            order.status === "Processing" ? "bg-blue-100 text-blue-700" :
                            order.status === "Delivered" ? "bg-green-100 text-green-700" :
                            "bg-gray-100 text-gray-700"
                          }`}>
                            {order.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white border border-[#e7e2dc] rounded-2xl p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-semibold text-[#3b2f2a]">
                    {t("admin.dashboard.pendingShops")}
                  </h2>
                  <Link
                    href="/admin/shops"
                    className="text-sm text-[#8b2942] hover:underline"
                  >
                    {t("admin.dashboard.reviewAll")}
                  </Link>
                </div>

                {stats.pendingShops.length === 0 ? (
                  <div className="text-center py-8 text-sm text-[#7a6f66]">
                    {t("admin.dashboard.noPendingShops")}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {stats.pendingShops.map((shop, index) => (
                      <div key={shop.id || index} className="flex items-center gap-4 py-2 border-b border-[#f0ebe6] last:border-0">
                        <div className="h-10 w-10 rounded-lg bg-[#f4f1ed] flex items-center justify-center">
                          <Store size={18} className="text-[#7a6f66]" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-[#3b2f2a]">{shop.name}</p>
                          <p className="text-xs text-[#7a6f66]">{shop.category}</p>
                        </div>
                        <Link
                          href="/admin/shops"
                          className="text-xs px-3 py-1 border border-[#8b2942] text-[#8b2942] rounded-full hover:bg-[#faf4f6]"
                        >
                          {t("admin.dashboard.review")}
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-8 bg-white border border-[#e7e2dc] rounded-2xl p-6">
              <h2 className="text-lg font-semibold text-[#3b2f2a] mb-6">
                {t("admin.dashboard.quickActions")}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <QuickAction
                  href="/admin/users"
                  icon={<Users size={18} />}
                  text={t("admin.dashboard.manageUsers")}
                />
                <QuickAction
                  href="/admin/shops"
                  icon={<Store size={18} />}
                  text={t("admin.dashboard.verifyShops")}
                />
                <QuickAction
                  href="/admin/products"
                  icon={<Package size={18} />}
                  text={t("admin.dashboard.moderateProducts")}
                />
                <QuickAction
                  href="/admin/categories"
                  icon={<FolderTree size={18} />}
                  text={t("admin.dashboard.manageCategories")}
                />
              </div>
            </div>

            {(stats.pendingVerifications > 0 || stats.pendingCategories > 0) && (
              <div className="mt-8 bg-[#fff3f3] border border-[#f0c6c6] rounded-xl p-6 flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-3 text-[#8b2942] text-sm">
                  <AlertCircle size={18} />
                  <span className="font-medium">
                    {t("admin.dashboard.pendingAlert", { 
                      shops: stats.pendingVerifications, 
                      categories: stats.pendingCategories 
                    })}
                  </span>
                </div>

                <div className="flex gap-3">
                  <Link
                    href="/admin/shops"
                    className="px-6 py-2 bg-[#8b2942] text-white rounded-lg text-sm hover:bg-[#6d1f35] transition"
                  >
                    {t("admin.dashboard.reviewShops")}
                  </Link>
                  <Link
                    href="/admin/categories"
                    className="px-6 py-2 border border-[#8b2942] text-[#8b2942] rounded-lg text-sm hover:bg-[#faf4f6] transition"
                  >
                    {t("admin.dashboard.reviewCategories")}
                  </Link>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, highlight }) {
  return (
    <div className="bg-white border border-[#e7e2dc] rounded-2xl p-6 flex justify-between items-start min-h-[110px]">
      <div>
        <p className="text-xs text-[#7a6f66]">{title}</p>
        <p className={`mt-2 text-2xl font-semibold ${highlight ? "text-[#8b2942]" : "text-[#3b2f2a]"}`}>
          {value}
        </p>
      </div>
      <div className="text-[#8b2942]">{icon}</div>
    </div>
  );
}

function QuickAction({ icon, text, href }) {
  return (
    <Link
      href={href}
      className="flex items-center justify-center gap-2 border border-[#8b2942] text-[#8b2942] rounded-xl py-4 text-sm hover:bg-[#faf4f6] transition"
    >
      {icon}
      {text}
    </Link>
  );
}