"use client";

import Link from "next/link";
import { useState } from "react";
import {
    LayoutDashboard,
    ShoppingBag,
    Heart,
    Settings,
    ChevronLeft,
    ChevronRight,
    Package,
    BarChart3
} from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

export default function CustomerSidebar() {
    const { t } = useTranslation();
    const [collapsed, setCollapsed] = useState(false);

    const menuItems = [
        { icon: <LayoutDashboard size={18} />, label: t("customer.sidebar.dashboard"), href: "/customer/dashboard" },
        { icon: <BarChart3 size={18} />, label: t("customer.sidebar.myImpact"), href: "/customer/analytics" },
        { icon: <ShoppingBag size={18} />, label: t("customer.sidebar.orderHistory"), href: "/customer/orders" },
        { icon: <Package size={18} />, label: t("customer.sidebar.trackPackage"), href: "/orders" },
        { icon: <Heart size={18} />, label: t("customer.sidebar.wishlist"), href: "/customer/wishlist" },
        { icon: <Settings size={18} />, label: t("customer.sidebar.settings"), href: "/customer/settings" },
    ];

    return (
        <aside
            className={`bg-[#f2ede7] border-r border-[#e4ddd6] transition-all duration-300 flex flex-col ${collapsed ? "w-20" : "w-64"
                } hidden md:flex min-h-screen`}
        >
            <div className="px-4 py-6 text-xs text-[#7a6f66] uppercase tracking-wide whitespace-nowrap overflow-hidden">
                {!collapsed && t("customer.sidebar.customerMenu")}
            </div>

            <nav className="flex-1 px-3 space-y-1">
                {menuItems.map((item, index) => (
                    <Link
                        key={index}
                        href={item.href}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#7a6f66] hover:bg-white hover:text-[#3b2f2a] transition"
                    >
                        {item.icon}
                        {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                ))}
            </nav>

            <button
                onClick={() => setCollapsed(!collapsed)}
                className="flex items-center justify-center gap-2 p-4 border-t border-[#e4ddd6] text-[#7a6f66] hover:text-[#3b2f2a] transition"
            >
                {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                {!collapsed && <span>{t("customer.sidebar.collapse")}</span>}
            </button>
        </aside>
    );
}