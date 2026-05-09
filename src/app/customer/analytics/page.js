"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/layout/Navbar";
import CustomerSidebar from "@/components/customer/CustomerSidebar";
import { useAuth } from "@/state/auth/AuthProvider";
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar, PieChart, Pie, Cell, Legend
} from "recharts";
import {
    TrendingUp, Users, Heart, Wallet, Gift, BellRing, Sparkles
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/useTranslation";

const COLORS = ["#8b2942", "#d4af37", "#a36e52", "#f2ede7", "#3b2f2a"];

export default function CustomerAnalyticsPage() {
    const { t } = useTranslation();
    const { firebaseUser, dbUser } = useAuth();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!dbUser) {
            setLoading(false);
            return;
        }

        async function fetchAnalytics() {
            try {
                const res = await fetch(`/api/customer/analytics?userId=${dbUser._id}`);
                const result = await res.json();

                if (res.ok) {
                    setData(result);
                } else {
                    toast.error(result.error || t("customer.analytics.loadError"));
                }
            } catch (error) {
                console.error("Error fetching analytics:", error);
                toast.error(t("customer.analytics.genericError"));
            } finally {
                setLoading(false);
            }
        }

        fetchAnalytics();
    }, [dbUser, t]);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#f9f6f1] flex flex-col">
                <Navbar />
                <div className="flex flex-1 pt-16">
                    <CustomerSidebar />
                    <main className="flex-1 p-6 md:p-8 flex items-center justify-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#8b2942]"></div>
                    </main>
                </div>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="min-h-screen bg-[#f9f6f1] flex flex-col">
                <Navbar />
                <div className="flex flex-1 pt-16">
                    <CustomerSidebar />
                    <main className="flex-1 p-6 md:p-8 flex items-center justify-center">
                        <div className="text-center text-[#7a6f66]">{t("customer.analytics.noData")}</div>
                    </main>
                </div>
            </div>
        );
    }

    const { impact, spending, savings, wishlist } = data;

    const formatMoney = (v) => `Rs. ${Number(v || 0).toLocaleString("en-LK")}`;

    let currentTier = "Bronze";
    let nextTier = "Silver";
    let maxPts = 500;

    if (savings.loyaltyPoints >= 5000) {
        currentTier = "Platinum";
        nextTier = t("customer.analytics.maxTier");
        maxPts = savings.loyaltyPoints;
    } else if (savings.loyaltyPoints >= 2000) {
        currentTier = "Gold";
        nextTier = "Platinum";
        maxPts = 5000;
    } else if (savings.loyaltyPoints >= 500) {
        currentTier = "Silver";
        nextTier = "Gold";
        maxPts = 2000;
    }

    const progressPercent = Math.min((savings.loyaltyPoints / maxPts) * 100, 100);

    return (
        <div className="min-h-screen bg-[#f9f6f1] flex flex-col">
            <Navbar />

            <div className="flex flex-1 pt-16">
                <CustomerSidebar />

                <main className="flex-1 p-6 md:p-8 overflow-x-hidden">
                    <div className="max-w-7xl mx-auto space-y-8">
                        <div>
                            <h1 className="text-3xl font-display font-bold text-[#3b2f2a]">{t("customer.analytics.title")}</h1>
                            <p className="text-[#7a6f66] mt-1">{t("customer.analytics.subtitle")}</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <StatCard
                                icon={<Heart />}
                                title={t("customer.analytics.artisansSupported")}
                                value={impact.uniqueArtisans}
                                description={t("customer.analytics.artisansSupportedDesc")}
                                color="bg-rose-100 text-rose-700"
                            />
                            <StatCard
                                icon={<Users />}
                                title={t("customer.analytics.communityContribution")}
                                value={formatMoney(impact.totalContribution)}
                                description={t("customer.analytics.communityContributionDesc")}
                                color="bg-amber-100 text-amber-700"
                            />
                            <StatCard
                                icon={<Wallet />}
                                title={t("customer.analytics.totalSaved")}
                                value={formatMoney(savings.totalSavings)}
                                description={t("customer.analytics.totalSavedDesc")}
                                color="bg-green-100 text-green-700"
                            />
                            <StatCard
                                icon={<Sparkles />}
                                title={t("customer.analytics.loyaltyPoints")}
                                value={`${savings.loyaltyPoints} ${t("customer.analytics.points")}`}
                                description={`${t("customer.analytics.currentTier")}: ${currentTier}`}
                                color="bg-purple-100 text-purple-700"
                            />
                        </div>

                        <div className="bg-white rounded-3xl p-6 border border-[#e4ddd6] shadow-sm">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h2 className="text-lg font-bold text-[#3b2f2a]">{t("customer.analytics.loyaltyProgress")}</h2>
                                    <p className="text-sm text-[#7a6f66]">{t("customer.analytics.loyaltyProgressDesc")}</p>
                                </div>
                                <div className="text-right">
                                    <span className="text-sm font-semibold text-[#8b2942] uppercase tracking-wider">{currentTier} {t("customer.analytics.tier")}</span>
                                    <p className="text-xs text-[#7a6f66] mt-1">{savings.loyaltyPoints} / {maxPts} {t("customer.analytics.pointsTo")} {nextTier}</p>
                                </div>
                            </div>
                            <div className="w-full bg-[#f2ede7] rounded-full h-3 mb-2 overflow-hidden">
                                <div
                                    className="bg-gradient-to-r from-[#8b2942] to-[#d4af37] h-3 rounded-full transition-all duration-1000 ease-in-out"
                                    style={{ width: `${progressPercent}%` }}
                                ></div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                            <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-[#e4ddd6] shadow-sm">
                                <h3 className="text-lg font-bold text-[#3b2f2a] mb-6">{t("customer.analytics.spendingOverTime")}</h3>
                                <div className="h-[300px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={spending.spendingData?.reverse() || []}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4ddd6" />
                                            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#7a6f66', fontSize: 12 }} dy={10} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#7a6f66', fontSize: 12 }} tickFormatter={(value) => `Rs.${value / 1000}k`} />
                                            <Tooltip
                                                formatter={(value) => formatMoney(value)}
                                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                            />
                                            <Line type="monotone" dataKey="spent" stroke="#8b2942" strokeWidth={3} dot={{ r: 4, fill: '#8b2942' }} activeDot={{ r: 6, fill: '#d4af37', stroke: '#fff', strokeWidth: 2 }} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="bg-[#8b2942] text-white rounded-3xl p-6 relative overflow-hidden shadow-md">
                                    <div className="relative z-10">
                                        <div className="flex items-center gap-3 mb-2">
                                            <Gift className="text-[#f3e6e9]" />
                                            <h3 className="text-lg font-bold">{t("customer.analytics.wishlistValuation")}</h3>
                                        </div>
                                        <p className="text-3xl font-display font-bold mt-2">{formatMoney(wishlist.totalValue)}</p>
                                        <p className="text-sm text-[#f3e6e9] mt-2 leading-relaxed">
                                            {t("customer.analytics.wishlistDesc")} {wishlist.lowStockCount > 0 && <span className="font-semibold text-yellow-300">{wishlist.lowStockCount} {t("customer.analytics.lowStock")} </span>} {t("customer.analytics.dontMissOut")}
                                        </p>
                                        <Link href="/customer/wishlist" className="inline-block mt-4 bg-white text-[#8b2942] px-5 py-2 rounded-full text-sm font-semibold hover:bg-[#faf7f4] transition">
                                            {t("customer.analytics.viewWishlist")}
                                        </Link>
                                    </div>
                                    <Sparkles size={120} className="absolute right-[-20px] bottom-[-20px] text-white opacity-10" />
                                </div>

                                {wishlist.priceDropAlerts?.length > 0 && (
                                    <div className="bg-white rounded-3xl p-6 border border-[#e4ddd6] shadow-sm">
                                        <div className="flex items-center gap-2 mb-4 text-[#3b2f2a]">
                                            <BellRing size={20} className="text-[#d4af37]" />
                                            <h3 className="font-bold">{t("customer.analytics.priceDropAlerts")}</h3>
                                        </div>
                                        <div className="space-y-3">
                                            {wishlist.priceDropAlerts.slice(0, 3).map((item, idx) => (
                                                <div key={idx} className="flex justify-between items-center bg-[#faf7f4] p-3 rounded-xl border border-[#e4ddd6]">
                                                    <div className="truncate pr-4 flex-1">
                                                        <p className="text-sm font-medium text-[#3b2f2a] truncate">{item.name}</p>
                                                    </div>
                                                    <div className="text-right whitespace-nowrap">
                                                        <span className="text-xs text-green-600 font-bold block">{formatMoney(item.price)}</span>
                                                        <span className="text-[10px] text-[#7a6f66] line-through">{formatMoney(item.comparePrice)}</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                            <div className="bg-white rounded-3xl p-6 border border-[#e4ddd6] shadow-sm">
                                <h3 className="text-lg font-bold text-[#3b2f2a] mb-6">{t("customer.analytics.favoriteCategories")}</h3>
                                <div className="h-[250px] flex items-center justify-center">
                                    {spending.categoryData?.length > 0 ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={spending.categoryData}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={60}
                                                    outerRadius={80}
                                                    paddingAngle={5}
                                                    dataKey="value"
                                                >
                                                    {spending.categoryData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip formatter={(value) => formatMoney(value)} />
                                                <Legend layout="horizontal" verticalAlign="bottom" align="center" />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <p className="text-[#7a6f66]">{t("customer.analytics.noCategoryData")}</p>
                                    )}
                                </div>
                            </div>

                            <div className="bg-white rounded-3xl p-6 border border-[#e4ddd6] shadow-sm flex flex-col justify-center">
                                <h3 className="text-lg font-bold text-[#3b2f2a] mb-6">{t("customer.analytics.purchaseInsights")}</h3>
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between border-b border-[#e4ddd6] pb-4">
                                        <div>
                                            <p className="text-sm text-[#7a6f66]">{t("customer.analytics.avgOrderValue")}</p>
                                            <h4 className="text-2xl font-bold text-[#3b2f2a] mt-1">{formatMoney(spending.avgOrderValue)}</h4>
                                        </div>
                                        <div className="h-12 w-12 bg-[#faf7f4] rounded-full flex items-center justify-center text-[#8b2942]">
                                            <TrendingUp size={24} />
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm text-[#7a6f66]">{t("customer.analytics.topCategory")}</p>
                                            <h4 className="text-2xl font-bold text-[#3b2f2a] mt-1">{impact.favoriteCategory !== "Unknown" ? impact.favoriteCategory : t("customer.analytics.noData")}</h4>
                                        </div>
                                        <div className="h-12 w-12 bg-[#faf7f4] rounded-full flex items-center justify-center text-[#8b2942]">
                                            <Box size={24} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </main>
            </div>
        </div>
    );
}

function StatCard({ icon, title, value, description, color }) {
    return (
        <div className="bg-white rounded-3xl p-6 border border-[#e4ddd6] shadow-sm flex flex-col">
            <div className="flex justify-between items-start">
                <div className={`p-3 rounded-2xl ${color}`}>
                    {icon}
                </div>
            </div>
            <div className="mt-4">
                <h3 className="text-3xl font-display font-bold text-[#3b2f2a]">{value}</h3>
                <p className="text-sm font-semibold text-[#3b2f2a] mt-1">{title}</p>
                <p className="text-xs text-[#7a6f66] mt-2">{description}</p>
            </div>
        </div>
    );
}

import { Box } from "lucide-react";