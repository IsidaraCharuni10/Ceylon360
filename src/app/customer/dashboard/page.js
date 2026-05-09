"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/layout/Navbar";
import CustomerSidebar from "@/components/customer/CustomerSidebar";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Link from "next/link";
import {
    Package,
    ShoppingBag,
    Heart,
    Store,
    MapPin,
    TrendingUp,
    HelpCircle,
    Phone,
    BarChart3
} from "lucide-react";
import { useAuth } from "@/state/auth/AuthProvider";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/useTranslation";

export default function CustomerDashboard() {
    const { t } = useTranslation();
    const { firebaseUser, dbUser } = useAuth();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalOrders: 0,
        activeOrders: 0,
        totalSpent: 0,
        wishlistItems: 0,
        recentOrders: [],
    });

    useEffect(() => {
        if (firebaseUser && dbUser) {
            fetchDashboardData();
        }
    }, [firebaseUser, dbUser]);

    async function fetchDashboardData() {
        try {
            const ordersRes = await fetch(`/api/orders?userId=${dbUser._id}`);

            let orders = [];
            if (ordersRes.ok) {
                orders = await ordersRes.json();
            }

            const totalOrders = orders.length;
            const activeOrders = orders.filter(o => ["Pending", "Processing", "Shipped"].includes(o.status)).length;
            const totalSpent = orders.reduce((sum, order) => sum + (order.total || 0), 0);

            const recentOrders = orders.slice(0, 3).map(order => ({
                id: order.orderId || order._id,
                date: order.createdAt || order.date,
                total: order.total,
                status: order.status,
                itemCount: order.items?.reduce((sum, item) => sum + item.qty, 0) || 0,
            }));

            const wishlistItems = dbUser.wishlist?.length || 0;

            setStats({
                totalOrders,
                activeOrders,
                totalSpent,
                wishlistItems,
                recentOrders,
            });
        } catch (err) {
            console.error(err);
            toast.error(t("customer.dashboard.loadError"));
        } finally {
            setLoading(false);
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-[#f6f2ed] flex flex-col">
                <Navbar />
                <div className="flex flex-1 pt-16">
                    <CustomerSidebar />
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
        <ProtectedRoute requiredRole="customer">
            <div className="min-h-screen bg-[#f6f2ed] flex flex-col">
                <Navbar />

                <div className="flex flex-1 pt-16">
                    <CustomerSidebar />

                    <main className="flex-1 p-8 overflow-x-hidden">
                        <div className="max-w-6xl mx-auto">
                            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                                <div>
                                    <h1 className="text-2xl font-semibold text-[#3b2f2a]">
                                        {t("customer.dashboard.welcome")}, {dbUser?.name?.split(' ')[0] || t("customer.dashboard.guest")}! 👋
                                    </h1>
                                    <p className="text-sm text-[#7a6f66] mt-1">
                                        {t("customer.dashboard.welcomeMessage")}
                                    </p>
                                </div>

                                <div className="flex items-center gap-4">
                                    <Link
                                        href="/crafts"
                                        className="flex items-center gap-2 h-10 px-5 bg-[#8b2942] text-white rounded-xl text-sm font-medium hover:bg-[#6d1f35] transition"
                                    >
                                        <ShoppingBag size={16} />
                                        {t("customer.dashboard.continueShopping")}
                                    </Link>
                                </div>
                            </div>

                            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
                                <StatCard
                                    icon={<Package size={18} />}
                                    title={t("customer.dashboard.totalOrders")}
                                    value={stats.totalOrders}
                                    sub={t("customer.dashboard.allTimePurchases")}
                                />
                                <StatCard
                                    icon={<TrendingUp size={18} />}
                                    title={t("customer.dashboard.activeOrders")}
                                    value={stats.activeOrders}
                                    sub={t("customer.dashboard.currentlyProcessing")}
                                    badge={stats.activeOrders > 0 ? t("customer.dashboard.inTransit") : null}
                                    badgeColor="blue"
                                />
                                <StatCard
                                    icon={<Store size={18} />}
                                    title={t("customer.dashboard.totalSpent")}
                                    value={`Rs. ${stats.totalSpent.toLocaleString()}`}
                                    sub={t("customer.dashboard.acrossArtisans")}
                                />
                                <StatCard
                                    icon={<Heart size={18} />}
                                    title={t("customer.dashboard.wishlistItems")}
                                    value={stats.wishlistItems}
                                    sub={t("customer.dashboard.savedForLater")}
                                />
                            </div>

                            <div className="grid lg:grid-cols-3 gap-6 mt-8">
                                <div className="bg-white border border-[#e7e2dc] rounded-2xl p-6">
                                    <h2 className="text-lg font-semibold text-[#3b2f2a]">
                                        {t("customer.dashboard.quickActions")}
                                    </h2>
                                    <p className="text-sm text-[#7a6f66] mt-1">
                                        {t("customer.dashboard.frequentlyUsed")}
                                    </p>

                                    <div className="mt-6 space-y-4">
                                        <QuickLink
                                            href="/customer/analytics"
                                            icon={<BarChart3 size={16} />}
                                            text={t("customer.dashboard.myImpact")}
                                        />
                                        <QuickLink
                                            href="/orders"
                                            icon={<Package size={16} />}
                                            text={t("customer.dashboard.trackPackages")}
                                        />
                                        <QuickLink
                                            href="/customer/wishlist"
                                            icon={<Heart size={16} />}
                                            text={t("customer.dashboard.viewWishlist")}
                                        />
                                        <QuickLink
                                            href="/customer/settings"
                                            icon={<MapPin size={16} />}
                                            text={t("customer.dashboard.manageAddresses")}
                                        />
                                        <QuickActionButton
                                            icon={<HelpCircle size={16} />}
                                            text={t("customer.dashboard.contactSupport")}
                                            onClick={() => toast.info(t("customer.dashboard.supportComingSoon"))}
                                        />
                                    </div>
                                </div>

                                <div className="lg:col-span-2 bg-white border border-[#e7e2dc] rounded-2xl p-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <div>
                                            <h2 className="text-lg font-semibold text-[#3b2f2a]">
                                                {t("customer.dashboard.recentOrders")}
                                            </h2>
                                            <p className="text-sm text-[#7a6f66] mt-1">
                                                {t("customer.dashboard.latestPurchases")}
                                            </p>
                                        </div>

                                        <Link
                                            href="/customer/orders"
                                            className="text-sm text-[#8b2942] hover:underline"
                                        >
                                            {t("customer.dashboard.viewAllHistory")}
                                        </Link>
                                    </div>

                                    {stats.recentOrders.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center text-center text-[#7a6f66] py-12">
                                            <ShoppingBag size={40} className="opacity-40" />
                                            <p className="mt-4 text-sm font-medium">
                                                {t("customer.dashboard.noOrdersYet")}
                                            </p>
                                            <Link href="/crafts" className="text-sm mt-3 text-[#8b2942] hover:underline">
                                                {t("customer.dashboard.startShopping")}
                                            </Link>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            {stats.recentOrders.map((order, i) => (
                                                <div
                                                    key={i}
                                                    className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-4 border-b border-[#f0ebe6] last:border-0 gap-4"
                                                >
                                                    <div>
                                                        <p className="font-semibold text-[#3b2f2a]">{t("customer.dashboard.order")} #{order.id.slice(-6).toUpperCase()}</p>
                                                        <p className="text-sm text-[#7a6f66] mt-1">
                                                            {new Date(order.date).toLocaleDateString()} · {order.itemCount} {t("customer.dashboard.items")}
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center justify-between sm:flex-col sm:items-end sm:justify-center gap-2">
                                                        <p className="font-semibold">Rs. {order.total.toLocaleString()}</p>
                                                        <span className={`text-xs px-3 py-1 rounded-full font-medium ${order.status === "Pending" ? "bg-yellow-100 text-yellow-800" :
                                                            order.status === "Processing" ? "bg-blue-100 text-blue-700" :
                                                                order.status === "Shipped" ? "bg-purple-100 text-purple-700" :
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

                            <div className="mt-8 bg-[#8b2942] rounded-2xl p-8 text-white relative overflow-hidden">
                                <div className="relative z-10 max-w-lg">
                                    <h2 className="text-2xl font-bold">{t("customer.dashboard.discoverArtisans")}</h2>
                                    <p className="mt-2 text-[#f3e6e9] text-sm leading-relaxed">
                                        {t("customer.dashboard.discoverArtisansDesc")}
                                    </p>
                                    <Link
                                        href="/artisans"
                                        className="inline-block mt-6 px-6 py-3 bg-white text-[#8b2942] rounded-full text-sm font-semibold hover:bg-[#faf7f4] transition"
                                    >
                                        {t("customer.dashboard.exploreArtisans")}
                                    </Link>
                                </div>
                                <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-[#6d1f35] to-transparent opacity-50"></div>
                                <Heart size={120} className="absolute right-[-20px] bottom-[-20px] text-white opacity-10 rotate-12" />
                            </div>

                        </div>
                    </main>
                </div>
            </div>
        </ProtectedRoute>
    );
}

function StatCard({ icon, title, value, sub, badge, badgeColor = "yellow" }) {
    const { t } = useTranslation();
    const badgeColors = {
        yellow: "bg-yellow-100 text-yellow-800",
        green: "bg-green-100 text-green-700",
        red: "bg-red-100 text-red-700",
        blue: "bg-blue-100 text-blue-700",
    };

    return (
        <div className="bg-white border border-[#e7e2dc] rounded-2xl p-6 flex justify-between items-start">
            <div>
                <div className="flex items-center gap-2">
                    <p className="text-sm text-[#7a6f66]">{title}</p>
                    {badge && (
                        <span className={`px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded-md ${badgeColors[badgeColor]}`}>
                            {badge}
                        </span>
                    )}
                </div>

                <h3 className="text-2xl font-bold mt-2 text-[#3b2f2a]">
                    {value}
                </h3>

                {sub && (
                    <p className="text-xs text-[#7a6f66] mt-1">
                        {sub}
                    </p>
                )}
            </div>

            <div className="h-10 w-10 rounded-full bg-[#f6f2ed] flex items-center justify-center text-[#8b2942]">
                {icon}
            </div>
        </div>
    );
}

function QuickLink({ icon, text, href }) {
    return (
        <Link
            href={href}
            className="flex items-center gap-3 text-sm text-[#3b2f2a] font-medium hover:text-[#8b2942] transition p-2 rounded-lg hover:bg-[#faf7f4]"
        >
            <div className="text-[#8b2942]">{icon}</div>
            {text}
        </Link>
    );
}

function QuickActionButton({ icon, text, onClick }) {
    return (
        <button
            onClick={onClick}
            className="w-full flex items-center gap-3 text-sm text-[#3b2f2a] font-medium hover:text-[#8b2942] transition p-2 rounded-lg hover:bg-[#faf7f4]"
        >
            <div className="text-[#8b2942]">{icon}</div>
            {text}
        </button>
    );
}