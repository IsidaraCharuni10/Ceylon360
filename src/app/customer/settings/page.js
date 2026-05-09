"use client";

import Navbar from "@/components/layout/Navbar";
import CustomerSidebar from "@/components/customer/CustomerSidebar";
import SettingsTab from "@/components/profile/SettingsTab";
import ProfileTab from "@/components/profile/ProfileTab";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { useState } from "react";
import { useTranslation } from "@/hooks/useTranslation";

export default function CustomerSettingsPage() {
    const { t } = useTranslation();
    const [activeSubTab, setActiveSubTab] = useState("profile");

    return (
        <ProtectedRoute requiredRole="customer">
            <div className="min-h-screen bg-[#f6f2ed] flex flex-col">
                <Navbar />

                <div className="flex flex-1 pt-16">
                    <CustomerSidebar />

                    <main className="flex-1 p-8 overflow-x-hidden">
                        <div className="max-w-4xl mx-auto">
                            <div className="mb-6 flex space-x-4 border-b border-[#e7e2dc] pb-4">
                                <button
                                    onClick={() => setActiveSubTab("profile")}
                                    className={`text-sm font-semibold transition ${activeSubTab === "profile"
                                            ? "text-[#8b2942] border-b-2 border-[#8b2942] pb-1"
                                            : "text-[#7a6f66] hover:text-[#3b2f2a]"
                                        }`}
                                >
                                    {t("customer.settings.personalProfile")}
                                </button>
                                <button
                                    onClick={() => setActiveSubTab("settings")}
                                    className={`text-sm font-semibold transition ${activeSubTab === "settings"
                                            ? "text-[#8b2942] border-b-2 border-[#8b2942] pb-1"
                                            : "text-[#7a6f66] hover:text-[#3b2f2a]"
                                        }`}
                                >
                                    {t("customer.settings.accountSettings")}
                                </button>
                            </div>

                            <div className="bg-white border border-[#e7e2dc] rounded-2xl p-8 shadow-sm">
                                {activeSubTab === "profile" && <ProfileTab />}
                                {activeSubTab === "settings" && <SettingsTab />}
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        </ProtectedRoute>
    );
}