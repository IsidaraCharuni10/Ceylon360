"use client";

import Link from "next/link";
import { useState } from "react";
import {
    Store,
    Package,
    ShoppingCart,
    FolderTree,
    Settings,
    ChevronLeft,
    ChevronRight,
    BarChart3,
    BookOpen,
} from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

export default function ArtisanSidebar() {
    const { t } = useTranslation();
    const [collapsed, setCollapsed] = useState(false);

    const menuItems = [
        { icon: <Store size={18} />, label: t("artisan.sidebar.dashboard"), href: "/artisan/dashboard" },
        { icon: <BarChart3 size={18} />, label: t("artisan.sidebar.analytics"), href: "/artisan/analytics" },
        { icon: <Package size={18} />, label: t("artisan.sidebar.products"), href: "/artisan/products" },
        { icon: <ShoppingCart size={18} />, label: t("artisan.sidebar.orders"), href: "/artisan/orders" },
        { icon: <FolderTree size={18} />, label: t("artisan.sidebar.categories"), href: "/artisan/categories" },
        { icon: <BookOpen size={18} />, label: t("artisan.sidebar.stories"), href: "/artisan/stories" },
        { icon: <Settings size={18} />, label: t("artisan.sidebar.settings"), href: "/artisan/profile/edit" },
    ];

    return (
        <aside
            className={`bg-[#f2ede7] border-r border-[#e4ddd6] transition-all duration-300 flex flex-col ${collapsed ? "w-20" : "w-64"
                } hidden md:flex`}
        >
            <div className="px-4 py-6 text-xs text-[#7a6f66] uppercase tracking-wide whitespace-nowrap overflow-hidden">
                {!collapsed && t("artisan.sidebar.artisanMenu")}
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
                {!collapsed && <span>{t("artisan.sidebar.collapse")}</span>}
            </button>
        </aside>
    );
}