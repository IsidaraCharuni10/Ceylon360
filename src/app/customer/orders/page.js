"use client";

import Navbar from "@/components/layout/Navbar";
import CustomerSidebar from "@/components/customer/CustomerSidebar";
import OrdersTab from "@/components/profile/OrdersTab";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { useTranslation } from "@/hooks/useTranslation";

export default function CustomerOrdersPage() {
    const { t } = useTranslation();
    
    return (
        <ProtectedRoute requiredRole="customer">
            <div className="min-h-screen bg-[#f6f2ed] flex flex-col">
                <Navbar />

                <div className="flex flex-1 pt-16">
                    <CustomerSidebar />

                    <main className="flex-1 p-8 overflow-x-hidden">
                        <div className="max-w-6xl mx-auto">
                            <div className="bg-white border border-[#e7e2dc] rounded-2xl p-8 shadow-sm">
                                <OrdersTab />
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        </ProtectedRoute>
    );
}