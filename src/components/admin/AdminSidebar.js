"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Shield,
  Users,
  Store,
  Package,
  ShoppingCart,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  FolderTree,
  BookOpen,
  MessageSquare,
} from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

export default function AdminSidebar() {
  const { t } = useTranslation();
  const [collapsed, setCollapsed] = useState(false);

  const menuItems = [
    { icon: <Shield size={18} />, label: t("admin.sidebar.dashboard"), href: "/admin/dashboard" },
    { icon: <Users size={18} />, label: t("admin.sidebar.users"), href: "/admin/users" },
    { icon: <Store size={18} />, label: t("admin.sidebar.shops"), href: "/admin/shops" },
    { icon: <Package size={18} />, label: t("admin.sidebar.products"), href: "/admin/products" },
    { icon: <ShoppingCart size={18} />, label: t("admin.sidebar.orders"), href: "/admin/orders" },
    { icon: <BarChart3 size={18} />, label: t("admin.sidebar.analytics"), href: "/admin/analytics" },
    { icon: <FolderTree size={18} />, label: t("admin.sidebar.categories"), href: "/admin/categories" },
    { icon: <BookOpen size={18} />, label: t("admin.sidebar.stories"), href: "/admin/stories" },
    { icon: <MessageSquare size={18} />, label: t("admin.sidebar.messages"), href: "/admin/messages" },
  ];

  return (
    <aside
      className={`bg-[#f2ede7] border-r border-[#e4ddd6] transition-all duration-300 flex flex-col ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      <div className="px-4 py-6 text-xs text-[#7a6f66] uppercase tracking-wide whitespace-nowrap overflow-hidden">
        {!collapsed && t("admin.sidebar.management")}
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
        {!collapsed && <span>{t("admin.sidebar.collapse")}</span>}
      </button>
    </aside>
  );
}