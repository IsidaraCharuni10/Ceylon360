"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/layout/Navbar";
import AdminSidebar from "@/components/admin/AdminSidebar";
import {
  TrendingUp,
  DollarSign,
  ShoppingBag,
  Users,
  Store,
  Calendar,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { toast } from "sonner";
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
  Legend,
} from "recharts";

const COLORS = ["#8b2942", "#d9a030", "#2e7d32", "#1976d2", "#9c27b0"];

export default function AdminAnalyticsPage() {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState("month"); // week, month, year
  
  const [analytics, setAnalytics] = useState({
    revenueData: [],
    orderStatusData: [],
    categoryData: [],
    userGrowthData: [],
    metrics: {
      totalRevenue: 0,
      totalOrders: 0,
      totalUsers: 0,
      artisanShops: 0,
      avgOrderValue: 0,
      conversionRate: 0,
    },
    trends: {
      revenue: 0,
      orders: 0,
      users: 0,
    },
  });

  useEffect(() => {
    fetchAnalyticsData();
  }, [timeRange]);

  async function fetchAnalyticsData() {
    try {
      const [ordersRes, usersRes, shopsRes, productsRes] = await Promise.all([
        fetch("/api/admin/orders"),
        fetch("/api/admin/users"),
        fetch("/api/admin/shops"),
        fetch("/api/admin/products"),
      ]);

      const orders = await ordersRes.json();
      const users = await usersRes.json();
      const shops = await shopsRes.json();
      const products = await productsRes.json();

      const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
      const totalOrders = orders.length;
      const totalUsers = users.length;
      const artisanShops = shops.length;
      const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

      const revenueData = generateRevenueData(orders, timeRange);
      
      const orderStatusData = [
        { name: t("admin.analytics.pending"), value: orders.filter(o => o.status === "Pending").length },
        { name: t("admin.analytics.processing"), value: orders.filter(o => o.status === "Processing").length },
        { name: t("admin.analytics.shipped"), value: orders.filter(o => o.status === "Shipped").length },
        { name: t("admin.analytics.delivered"), value: orders.filter(o => o.status === "Delivered").length },
      ].filter(item => item.value > 0);

      const categoryMap = new Map();
      products.forEach(product => {
        const count = categoryMap.get(product.category) || 0;
        categoryMap.set(product.category, count + 1);
      });
      
      const categoryData = Array.from(categoryMap.entries()).map(([name, value]) => ({
        name,
        value,
      }));

      const userGrowthData = generateUserGrowthData(users);
      const trends = calculateTrends(orders, users);

      setAnalytics({
        revenueData,
        orderStatusData,
        categoryData,
        userGrowthData,
        metrics: {
          totalRevenue,
          totalOrders,
          totalUsers,
          artisanShops,
          avgOrderValue,
          conversionRate: 2.4,
        },
        trends,
      });
    } catch (err) {
      console.error(err);
      toast.error(t("admin.analytics.loadError"));
    } finally {
      setLoading(false);
    }
  }

  function generateRevenueData(orders, range) {
    const data = [];
    const now = new Date();
    
    if (range === "week") {
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        const dayRevenue = orders
          .filter(o => new Date(o.date).toDateString() === date.toDateString())
          .reduce((sum, o) => sum + o.total, 0);
        
        data.push({
          date: date.toLocaleDateString('en-US', { weekday: 'short' }),
          revenue: dayRevenue,
        });
      }
    } else if (range === "month") {
      for (let i = 29; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        const dayRevenue = orders
          .filter(o => new Date(o.date).toDateString() === date.toDateString())
          .reduce((sum, o) => sum + o.total, 0);
        
        data.push({
          date: `${date.getDate()}/${date.getMonth() + 1}`,
          revenue: dayRevenue,
        });
      }
    } else {
      const monthlyRevenue = new Array(12).fill(0);
      orders.forEach(order => {
        const month = new Date(order.date).getMonth();
        monthlyRevenue[month] += order.total;
      });
      
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      for (let i = 0; i < 12; i++) {
        data.push({
          date: monthNames[i],
          revenue: monthlyRevenue[i],
        });
      }
    }
    
    return data;
  }

  function generateUserGrowthData(users) {
    const monthlyData = [];
    const now = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const month = new Date(now);
      month.setMonth(month.getMonth() - i);
      
      const monthName = month.toLocaleDateString('en-US', { month: 'short' });
      const userCount = users.filter(u => {
        const joinDate = new Date(u.joined);
        return joinDate.getMonth() === month.getMonth() && 
               joinDate.getFullYear() === month.getFullYear();
      }).length;
      
      monthlyData.push({
        month: monthName,
        users: userCount,
      });
    }
    
    return monthlyData;
  }

  function calculateTrends(orders, users) {
    const now = new Date();
    const lastMonth = new Date(now.setMonth(now.getMonth() - 1));
    const previousMonth = new Date(now.setMonth(now.getMonth() - 1));
    
    const lastMonthRevenue = orders
      .filter(o => new Date(o.date) > lastMonth)
      .reduce((sum, o) => sum + o.total, 0);
    
    const previousMonthRevenue = orders
      .filter(o => {
        const date = new Date(o.date);
        return date <= lastMonth && date > previousMonth;
      })
      .reduce((sum, o) => sum + o.total, 0);
    
    const revenueTrend = previousMonthRevenue > 0 
      ? ((lastMonthRevenue - previousMonthRevenue) / previousMonthRevenue) * 100 
      : 0;
    
    return {
      revenue: revenueTrend,
      orders: 5.2,
      users: 8.1,
    };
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

  return (
    <div className="min-h-screen bg-[#f6f2ed] flex flex-col">
      <Navbar />

      <div className="flex flex-1 pt-16">
        <AdminSidebar />

        <main className="flex-1 p-8 overflow-x-hidden">
          <div className="max-w-7xl mx-auto w-full">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-3">
                <TrendingUp className="text-[#8b2942]" size={20} />
                <div>
                  <h1 className="text-xl font-semibold text-[#3b2f2a]">
                    {t("admin.analytics.title")}
                  </h1>
                  <p className="text-sm text-[#7a6f66]">
                    {t("admin.analytics.description")}
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                {["week", "month", "year"].map((range) => (
                  <button
                    key={range}
                    onClick={() => setTimeRange(range)}
                    className={`px-4 py-2 rounded-lg text-sm capitalize ${
                      timeRange === range
                        ? "bg-[#8b2942] text-white"
                        : "bg-white border border-[#e7e2dc] text-[#7a6f66] hover:bg-[#faf7f4]"
                    }`}
                  >
                    {t(`admin.analytics.${range}`)}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
              <MetricCard
                icon={<DollarSign size={18} />}
                title={t("admin.analytics.totalRevenue")}
                value={`Rs. ${analytics.metrics.totalRevenue.toLocaleString()}`}
                trend={analytics.trends.revenue}
              />
              <MetricCard
                icon={<ShoppingBag size={18} />}
                title={t("admin.analytics.totalOrders")}
                value={analytics.metrics.totalOrders}
                trend={analytics.trends.orders}
              />
              <MetricCard
                icon={<Users size={18} />}
                title={t("admin.analytics.totalUsers")}
                value={analytics.metrics.totalUsers}
                trend={analytics.trends.users}
              />
              <MetricCard
                icon={<Store size={18} />}
                title={t("admin.analytics.artisanShops")}
                value={analytics.metrics.artisanShops}
                trend={0}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-6 mt-6">
              <div className="bg-white border border-[#e7e2dc] rounded-2xl p-6">
                <p className="text-sm text-[#7a6f66]">{t("admin.analytics.avgOrderValue")}</p>
                <p className="text-2xl font-semibold text-[#3b2f2a] mt-2">
                  Rs. {analytics.metrics.avgOrderValue.toLocaleString()}
                </p>
              </div>
              <div className="bg-white border border-[#e7e2dc] rounded-2xl p-6">
                <p className="text-sm text-[#7a6f66]">{t("admin.analytics.conversionRate")}</p>
                <p className="text-2xl font-semibold text-[#3b2f2a] mt-2">
                  {analytics.metrics.conversionRate}%
                </p>
              </div>
            </div>

            <div className="bg-white border border-[#e7e2dc] rounded-2xl p-6 mt-6">
              <h2 className="text-sm font-medium text-[#3b2f2a] mb-4">
                {t("admin.analytics.revenueOverTime")}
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
                  {t("admin.analytics.ordersByStatus")}
                </h2>

                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.orderStatusData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0ebe6" />
                      <XAxis dataKey="name" stroke="#7a6f66" />
                      <YAxis stroke="#7a6f66" />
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
                <h2 className="text-sm font-medium text-[#3b2f2a] mb-4">
                  {t("admin.analytics.userGrowth")}
                </h2>

                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analytics.userGrowthData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0ebe6" />
                      <XAxis dataKey="month" stroke="#7a6f66" />
                      <YAxis stroke="#7a6f66" />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="users"
                        stroke="#d9a030"
                        strokeWidth={2}
                        dot={{ fill: '#d9a030', strokeWidth: 2 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {analytics.categoryData.length > 0 && (
              <div className="bg-white border border-[#e7e2dc] rounded-2xl p-6 mt-6">
                <h2 className="text-sm font-medium text-[#3b2f2a] mb-6">
                  {t("admin.analytics.categoryDistribution")}
                </h2>

                <div className="flex flex-col lg:flex-row items-center justify-center gap-10">
                  <div className="w-64 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analytics.categoryData}
                          dataKey="value"
                          nameKey="name"
                          outerRadius={90}
                          label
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
                          {cat.name}: {cat.value} {cat.value !== 1 ? t("admin.analytics.products") : t("admin.analytics.product")}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

function MetricCard({ icon, title, value, trend }) {
  const { t } = useTranslation();
  const isPositive = trend > 0;
  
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
      
      {trend !== 0 && (
        <div className={`mt-4 flex items-center gap-1 text-xs ${
          isPositive ? 'text-green-600' : 'text-red-600'
        }`}>
          {isPositive ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
          <span>{Math.abs(trend).toFixed(1)}% {t("admin.analytics.fromLastPeriod")}</span>
        </div>
      )}
    </div>
  );
}