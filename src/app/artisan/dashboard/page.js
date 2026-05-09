"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/layout/Navbar";
import ArtisanSidebar from "@/components/artisan/ArtisanSidebar";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Link from "next/link";
import {
  Package,
  Clock,
  DollarSign,
  Store,
  Settings,
  Plus,
  Box,
  Eye,
  TrendingUp,
  ShoppingBag,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/state/auth/AuthProvider";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/useTranslation";

export default function ArtisanDashboard() {
  const { t } = useTranslation();
  const { firebaseUser, dbUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalProducts: 0,
    publishedProducts: 0,
    pendingOrders: 0,
    totalSales: 0,
    shopViews: 0,
    averageRating: 0,
    recentOrders: [],
    topProducts: [],
    pendingVerification: false,
  });

  const isApproved = dbUser?.artisanApproved === true;

  useEffect(() => {
    if (firebaseUser && dbUser) {
      fetchDashboardData();
    }
  }, [firebaseUser, dbUser]);

  async function fetchDashboardData() {
    try {
      const productsRes = await fetch(`/api/products?firebaseUID=${firebaseUser.uid}`);
      const products = await productsRes.json();

      const ordersRes = await fetch(`/api/admin/orders?artisanId=${dbUser._id}`);
      const orders = await ordersRes.json();

      const totalProducts = products.length;
      const publishedProducts = products.filter(p => p.status === "Published").length;

      const totalSales = orders.reduce((sum, order) => {
        const artisanItems = order.items?.filter(
          item => item.artisanId === dbUser._id
        ) || [];
        return sum + artisanItems.reduce((itemSum, item) =>
          itemSum + (item.price * item.qty), 0
        );
      }, 0);

      const recentOrders = orders.slice(0, 5).map(order => {
        const artisanItems = order.items?.filter(
          item => item.artisanId === dbUser._id
        ) || [];
        const orderTotal = artisanItems.reduce((sum, item) =>
          sum + (item.price * item.qty), 0
        );

        return {
          id: order.orderId || order.id,
          customer: order.shipping?.fullName || order.customer,
          total: orderTotal,
          status: order.status,
          date: order.date,
        };
      });

      const productSales = {};
      orders.forEach(order => {
        order.items?.forEach(item => {
          if (item.artisanId === dbUser._id) {
            productSales[item.id] = (productSales[item.id] || 0) + item.qty;
          }
        });
      });

      const topProducts = products
        .map(p => ({
          id: p._id,
          name: p.name,
          sales: productSales[p._id] || 0,
          revenue: (productSales[p._id] || 0) * p.price,
        }))
        .sort((a, b) => b.sales - a.sales)
        .slice(0, 3);

      setStats({
        totalProducts,
        publishedProducts,
        pendingOrders: orders.filter(o => o.status === "Pending").length,
        totalSales,
        shopViews: 0,
        averageRating: 0,
        recentOrders,
        topProducts,
        pendingVerification: dbUser?.artisanApproved === false,
      });
    } catch (err) {
      console.error(err);
      toast.error(t("artisan.dashboard.loadError"));
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f6f2ed] flex flex-col">
        <Navbar />
        <div className="flex flex-1 pt-16">
          <ArtisanSidebar />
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

  return (
    <ProtectedRoute requiredRole="artisan">
      <div className="min-h-screen bg-[#f6f2ed] flex flex-col">
        <Navbar />

        <div className="flex flex-1 pt-16">
          <ArtisanSidebar />

          <main className="flex-1 p-8 overflow-x-hidden">
            <div className="max-w-7xl mx-auto">
              {!isApproved && (
                <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-2xl p-6 flex items-start gap-4">
                  <AlertCircle size={24} className="text-yellow-600 flex-shrink-0 mt-1" />
                  <div className="flex-1">
                    <h3 className="font-semibold text-yellow-800">{t("artisan.dashboard.pendingTitle")}</h3>
                    <p className="text-sm text-yellow-700 mt-1">
                      {t("artisan.dashboard.pendingDescription")}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div>
                  <h1 className="text-2xl font-semibold text-[#3b2f2a]">
                    {t("artisan.dashboard.welcome")} {dbUser?.name?.split(' ')[0] || t("artisan.dashboard.artisan")}!
                  </h1>
                  <p className="text-sm text-[#7a6f66] mt-1">
                    {t("artisan.dashboard.description")}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  {!isApproved && (
                    <div className="px-4 py-2 bg-yellow-100 text-yellow-800 rounded-lg text-sm flex items-center gap-2">
                      <Clock size={16} />
                      <span>{t("artisan.dashboard.pendingVerification")}</span>
                    </div>
                  )}

                  <Link
                    href="/artisan/profile/edit"
                    className="flex items-center gap-2 text-sm text-[#8b2942] hover:underline"
                  >
                    <Settings size={16} />
                    {t("artisan.dashboard.shopSettings")}
                  </Link>

                  <Link
                    href="/artisan/products/new"
                    className="flex items-center gap-2 h-10 px-5 bg-[#8b2942] text-white rounded-xl text-sm font-medium hover:bg-[#6d1f35] transition"
                  >
                    <Plus size={16} />
                    {t("artisan.dashboard.addProduct")}
                  </Link>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
                <StatCard
                  icon={<Package size={18} />}
                  title={t("artisan.dashboard.totalProducts")}
                  value={stats.totalProducts}
                  sub={`${stats.publishedProducts} ${t("artisan.dashboard.published")}`}
                />
                <StatCard
                  icon={<Clock size={18} />}
                  title={t("artisan.dashboard.pendingOrders")}
                  value={stats.pendingOrders}
                  sub={t("artisan.dashboard.awaitingAction")}
                />
                <StatCard
                  icon={<DollarSign size={18} />}
                  title={t("artisan.dashboard.totalSales")}
                  value={`Rs. ${stats.totalSales.toLocaleString()}`}
                  sub={t("artisan.dashboard.allTime")}
                />
                <StatCard
                  icon={<Store size={18} />}
                  title={t("artisan.dashboard.shopStatus")}
                  badge={isApproved ? t("artisan.dashboard.active") : t("artisan.dashboard.pendingVerification")}
                  badgeColor={isApproved ? "green" : "yellow"}
                />
              </div>

              <div className="grid lg:grid-cols-3 gap-6 mt-8">
                <div className="bg-white border border-[#e7e2dc] rounded-2xl p-6">
                  <h2 className="text-lg font-semibold text-[#3b2f2a]">
                    {t("artisan.dashboard.quickActions")}
                  </h2>
                  <p className="text-sm text-[#7a6f66] mt-1">
                    {t("artisan.dashboard.manageShop")}
                  </p>

                  <div className="mt-6 space-y-4">
                    <QuickLink
                      href="/artisan/products"
                      icon={<Box size={16} />}
                      text={t("artisan.dashboard.manageProducts")}
                    />
                    <QuickLink
                      href="/artisan/orders"
                      icon={<ShoppingBag size={16} />}
                      text={t("artisan.dashboard.viewOrders")}
                    />
                    <QuickLink
                      href="/artisan/analytics"
                      icon={<TrendingUp size={16} />}
                      text={t("artisan.dashboard.salesSummary")}
                    />
                    <QuickLink
                      href={`/artisans/${dbUser?._id}`}
                      icon={<Eye size={16} />}
                      text={t("artisan.dashboard.viewPublicShop")}
                    />
                    <QuickLink
                      href="/artisan/categories"
                      icon={<Plus size={16} />}
                      text={t("artisan.dashboard.requestCategory")}
                    />
                  </div>
                </div>

                <div className="lg:col-span-2 bg-white border border-[#e7e2dc] rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-lg font-semibold text-[#3b2f2a]">
                        {t("artisan.dashboard.recentOrders")}
                      </h2>
                      <p className="text-sm text-[#7a6f66] mt-1">
                        {t("artisan.dashboard.latestOrders")}
                      </p>
                    </div>

                    <Link
                      href="/artisan/orders"
                      className="text-sm text-[#8b2942] hover:underline"
                    >
                      {t("artisan.dashboard.viewAll")}
                    </Link>
                  </div>

                  {stats.recentOrders.length === 0 ? (
                    <div className="flex flex-col items-center justify-center text-center text-[#7a6f66] py-12">
                      <Package size={40} className="opacity-40" />
                      <p className="mt-4 text-sm font-medium">
                        {t("artisan.dashboard.noOrders")}
                      </p>
                      <p className="text-xs mt-2 max-w-sm">
                        {t("artisan.dashboard.noOrdersDesc")}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {stats.recentOrders.map((order) => (
                        <div
                          key={order.id}
                          className="flex justify-between items-center py-3 border-b border-[#f0ebe6] last:border-0"
                        >
                          <div>
                            <p className="font-medium text-[#3b2f2a]">{order.id}</p>
                            <p className="text-xs text-[#7a6f66]">{order.customer}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">Rs. {order.total.toLocaleString()}</p>
                            <span className={`text-xs px-2 py-1 rounded-full ${order.status === "Pending" ? "bg-yellow-100 text-yellow-800" :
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
              </div>

              {stats.topProducts.length > 0 && (
                <div className="mt-8 bg-white border border-[#e7e2dc] rounded-2xl p-6">
                  <h2 className="text-lg font-semibold text-[#3b2f2a] mb-4">
                    {t("artisan.dashboard.topProducts")}
                  </h2>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {stats.topProducts.map((product) => (
                      <div
                        key={product.id}
                        className="flex items-center justify-between p-4 bg-[#faf7f4] rounded-xl"
                      >
                        <div>
                          <p className="font-medium text-[#3b2f2a]">{product.name}</p>
                          <p className="text-xs text-[#7a6f66] mt-1">
                            {product.sales} {t("artisan.dashboard.sales")} · Rs. {product.revenue.toLocaleString()}
                          </p>
                        </div>
                        <div className="text-[#8b2942]">
                          <TrendingUp size={18} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}

function StatCard({ icon, title, value, sub, badge, badgeColor = "yellow" }) {
  const badgeColors = {
    yellow: "bg-yellow-100 text-yellow-800",
    green: "bg-green-100 text-green-700",
    red: "bg-red-100 text-red-700",
    blue: "bg-blue-100 text-blue-700",
  };

  return (
    <div className="bg-white border border-[#e7e2dc] rounded-2xl p-6 flex justify-between items-start">
      <div>
        <p className="text-sm text-[#7a6f66]">{title}</p>

        {badge ? (
          <div className="mt-3">
            <span className={`inline-block px-3 py-1 text-xs rounded-full ${badgeColors[badgeColor]}`}>
              {badge}
            </span>
          </div>
        ) : (
          <h3 className="text-xl font-semibold mt-3 text-[#3b2f2a]">
            {value}
          </h3>
        )}

        {sub && (
          <p className="text-xs text-[#7a6f66] mt-2">
            {sub}
          </p>
        )}
      </div>

      <div className="text-[#7a6f66] opacity-60">
        {icon}
      </div>
    </div>
  );
}

function QuickLink({ icon, text, href }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 text-sm text-[#8b2942] hover:underline"
    >
      {icon}
      {text}
    </Link>
  );
}