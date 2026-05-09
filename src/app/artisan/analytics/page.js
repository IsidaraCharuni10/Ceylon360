"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/layout/Navbar";
import ArtisanSidebar from "@/components/artisan/ArtisanSidebar";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import {
    TrendingUp,
    DollarSign,
    ShoppingBag,
    Package,
    Calendar,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/state/auth/AuthProvider";
import { useTranslation } from "@/hooks/useTranslation";

import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
    CartesianGrid,
} from "recharts";

const COLORS = ["#8b2942", "#d9a030", "#2e7d32", "#1976d2", "#9c27b0"];

export default function ArtisanAnalyticsPage() {
    const { t } = useTranslation();
    const { firebaseUser, dbUser } = useAuth();
    const [loading, setLoading] = useState(true);
    const [timeRange, setTimeRange] = useState("month");

    const [analytics, setAnalytics] = useState({
        revenueData: [],
        orderStatusData: [],
        categoryData: [],
        metrics: {
            totalRevenue: 0,
            totalOrders: 0,
            totalProducts: 0,
            avgOrderValue: 0,
        },
    });

    useEffect(() => {
        if (firebaseUser && dbUser) {
            fetchAnalyticsData();
        }
    }, [firebaseUser, dbUser, timeRange]);

    async function fetchAnalyticsData() {
        try {
            setLoading(true);
            const res = await fetch(`/api/artisan/analytics?firebaseUID=${firebaseUser.uid}`);

            if (!res.ok) {
                throw new Error("Failed to fetch analytics");
            }

            const data = await res.json();

            const avgOrderValue = data.totalOrders > 0 ? data.totalRevenue / data.totalOrders : 0;

            let processedRevenueData = [];
            const now = new Date();

            if (timeRange === "week") {
                for (let i = 6; i >= 0; i--) {
                    const date = new Date(now);
                    date.setDate(date.getDate() - i);
                    const dayRevenue = data.orders
                        .filter(o => new Date(o.createdAt || o.date).toDateString() === date.toDateString())
                        .reduce((sum, order) => {
                            const items = order.items.filter(item => item.artisanId === dbUser._id);
                            return sum + items.reduce((itemSum, item) => itemSum + (item.price * item.qty), 0);
                        }, 0);

                    processedRevenueData.push({
                        date: date.toLocaleDateString('en-US', { weekday: 'short' }),
                        revenue: dayRevenue,
                    });
                }
            } else if (timeRange === "month") {
                for (let i = 29; i >= 0; i--) {
                    const date = new Date(now);
                    date.setDate(date.getDate() - i);
                    const dayRevenue = data.orders
                        .filter(o => new Date(o.createdAt || o.date).toDateString() === date.toDateString())
                        .reduce((sum, order) => {
                            const items = order.items.filter(item => item.artisanId === dbUser._id);
                            return sum + items.reduce((itemSum, item) => itemSum + (item.price * item.qty), 0);
                        }, 0);

                    processedRevenueData.push({
                        date: `${date.getDate()}/${date.getMonth() + 1}`,
                        revenue: dayRevenue,
                    });
                }
            } else {
                processedRevenueData = data.revenueData.map(item => ({ date: item.month, revenue: item.revenue }));
            }

            setAnalytics({
                revenueData: processedRevenueData,
                orderStatusData: data.orderStatusData,
                categoryData: data.categoryData,
                metrics: {
                    totalRevenue: data.totalRevenue,
                    totalOrders: data.totalOrders,
                    totalProducts: data.totalProducts,
                    avgOrderValue,
                },
            });

        } catch (err) {
            console.error(err);
            toast.error(t("artisan.analytics.loadError"));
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
                        <div className="max-w-7xl mx-auto w-full">
                            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <TrendingUp className="text-[#8b2942]" size={20} />
                                    <div>
                                        <h1 className="text-xl font-semibold text-[#3b2f2a]">
                                            {t("artisan.analytics.title")}
                                        </h1>
                                        <p className="text-sm text-[#7a6f66]">
                                            {t("artisan.analytics.description")}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-2">
                                    {["week", "month", "year"].map((range) => (
                                        <button
                                            key={range}
                                            onClick={() => setTimeRange(range)}
                                            className={`px-4 py-2 rounded-lg text-sm capitalize ${timeRange === range
                                                    ? "bg-[#8b2942] text-white"
                                                    : "bg-white border border-[#e7e2dc] text-[#7a6f66] hover:bg-[#faf7f4]"
                                                }`}
                                        >
                                            {t(`artisan.analytics.${range}`)}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
                                <MetricCard
                                    icon={<DollarSign size={18} />}
                                    title={t("artisan.analytics.totalRevenue")}
                                    value={`Rs. ${analytics.metrics.totalRevenue.toLocaleString()}`}
                                />
                                <MetricCard
                                    icon={<ShoppingBag size={18} />}
                                    title={t("artisan.analytics.totalOrders")}
                                    value={analytics.metrics.totalOrders}
                                />
                                <MetricCard
                                    icon={<Package size={18} />}
                                    title={t("artisan.analytics.totalProducts")}
                                    value={analytics.metrics.totalProducts}
                                />
                                <MetricCard
                                    icon={<TrendingUp size={18} />}
                                    title={t("artisan.analytics.avgOrderValue")}
                                    value={`Rs. ${analytics.metrics.avgOrderValue.toLocaleString()}`}
                                />
                            </div>

                            <div className="bg-white border border-[#e7e2dc] rounded-2xl p-6 mt-6">
                                <h2 className="text-sm font-medium text-[#3b2f2a] mb-4">
                                    {t("artisan.analytics.revenueOverTime")}
                                </h2>

                                <div className="h-80">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={analytics.revenueData}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#f0ebe6" />
                                            <XAxis dataKey="date" stroke="#7a6f66" />
                                            <YAxis stroke="#7a6f66" />
                                            <Tooltip
                                                contentStyle={{
                                                    backgroundColor: 'white',
                                                    border: '1px solid #e7e2dc',
                                                    borderRadius: '8px'
                                                }}
                                            />
                                            <Line
                                                type="monotone"
                                                dataKey="revenue"
                                                stroke="#8b2942"
                                                strokeWidth={2}
                                                dot={{ fill: '#8b2942', strokeWidth: 2 }}
                                            />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div className="grid lg:grid-cols-2 gap-6 mt-6">
                                <div className="bg-white border border-[#e7e2dc] rounded-2xl p-6">
                                    <h2 className="text-sm font-medium text-[#3b2f2a] mb-4">
                                        {t("artisan.analytics.ordersByStatus")}
                                    </h2>

                                    <div className="h-64">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={analytics.orderStatusData}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#f0ebe6" />
                                                <XAxis dataKey="name" stroke="#7a6f66" />
                                                <YAxis stroke="#7a6f66" allowDecimals={false} />
                                                <Tooltip />
                                                <Bar dataKey="value" fill="#8b2942" radius={[4, 4, 0, 0]}>
                                                    {analytics.orderStatusData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                    ))}
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                <div className="bg-white border border-[#e7e2dc] rounded-2xl p-6">
                                    <h2 className="text-sm font-medium text-[#3b2f2a] mb-6">
                                        {t("artisan.analytics.productsByCategory")}
                                    </h2>

                                    {analytics.categoryData.length > 0 ? (
                                        <div className="flex flex-col sm:flex-row items-center justify-center gap-10">
                                            <div className="w-48 h-48">
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <PieChart>
                                                        <Pie
                                                            data={analytics.categoryData}
                                                            dataKey="value"
                                                            nameKey="name"
                                                            outerRadius={80}
                                                        >
                                                            {analytics.categoryData.map((entry, index) => (
                                                                <Cell
                                                                    key={`cell-${index}`}
                                                                    fill={COLORS[index % COLORS.length]}
                                                                />
                                                            ))}
                                                        </Pie>
                                                        <Tooltip />
                                                    </PieChart>
                                                </ResponsiveContainer>
                                            </div>

                                            <div className="space-y-4">
                                                {analytics.categoryData.map((cat, index) => (
                                                    <div key={index} className="flex items-center gap-3">
                                                        <div
                                                            className="w-4 h-4 rounded-sm"
                                                            style={{ background: COLORS[index % COLORS.length] }}
                                                        />
                                                        <div className="text-sm text-[#3b2f2a]">
                                                            {cat.name}: {cat.value}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="h-64 flex items-center justify-center text-sm text-[#7a6f66]">
                                            {t("artisan.analytics.noCategories")}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        </ProtectedRoute>
    );
}

function MetricCard({ icon, title, value }) {
    return (
        <div className="bg-white border border-[#e7e2dc] rounded-2xl p-6">
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-xs text-[#7a6f66]">{title}</p>
                    <p className="text-lg font-semibold text-[#3b2f2a] mt-2">
                        {value}
                    </p>
                </div>
                <div className="text-[#8b2942]">{icon}</div>
            </div>
        </div>
    );
}