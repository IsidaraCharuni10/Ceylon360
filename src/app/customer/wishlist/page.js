"use client";

import Navbar from "@/components/layout/Navbar";
import CustomerSidebar from "@/components/customer/CustomerSidebar";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { Heart, Trash2, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/state/auth/AuthProvider";
import Link from "next/link";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/useTranslation";

export default function CustomerWishlistPage() {
    const { t } = useTranslation();
    const { dbUser } = useAuth();
    const [wishlist, setWishlist] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (dbUser) {
            fetchWishlist();
        }
    }, [dbUser]);

    async function fetchWishlist() {
        try {
            const res = await fetch(`/api/customer/wishlist?userId=${dbUser._id}`);
            if (res.ok) {
                const data = await res.json();
                setWishlist(data);
            }
        } catch (err) {
            console.error("Failed to fetch wishlist", err);
            toast.error(t("customer.wishlist.loadError"));
        } finally {
            setLoading(false);
        }
    }

    async function handleRemove(productId) {
        try {
            const res = await fetch("/api/customer/wishlist", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId: dbUser._id, productId })
            });

            if (res.ok) {
                setWishlist(prev => prev.filter(item => item._id !== productId));
                toast.success(t("customer.wishlist.removed"));
            } else {
                toast.error(t("customer.wishlist.removeError"));
            }
        } catch (err) {
            toast.error(t("customer.wishlist.error"));
        }
    }

    return (
        <ProtectedRoute requiredRole="customer">
            <div className="min-h-screen bg-[#f6f2ed] flex flex-col">
                <Navbar />

                <div className="flex flex-1 pt-16">
                    <CustomerSidebar />

                    <main className="flex-1 p-8 overflow-x-hidden">
                        <div className="max-w-6xl mx-auto">
                            <h1 className="text-2xl font-bold text-[#3b2f2a] mb-6">{t("customer.wishlist.title")}</h1>

                            {loading ? (
                                <div className="bg-white border border-[#e7e2dc] rounded-2xl p-8 shadow-sm min-h-[40vh] flex flex-col items-center justify-center">
                                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#8b2942]"></div>
                                    <p className="mt-4 text-[#7a6f66]">{t("customer.wishlist.loading")}</p>
                                </div>
                            ) : wishlist.length === 0 ? (
                                <div className="bg-white border border-[#e7e2dc] rounded-2xl p-8 shadow-sm min-h-[40vh] flex flex-col items-center justify-center">
                                    <Heart size={48} className="text-[#8b2942] opacity-50 mb-4" />
                                    <h2 className="text-xl font-semibold text-[#3b2f2a]">{t("customer.wishlist.empty")}</h2>
                                    <p className="text-[#7a6f66] mt-2 text-center max-w-md">
                                        {t("customer.wishlist.emptyDesc")}
                                    </p>
                                    <Link href="/crafts" className="mt-6 inline-flex items-center gap-2 bg-[#8b2942] text-white px-6 py-3 rounded-full text-sm font-semibold hover:bg-[#6d1f35] transition">
                                        {t("customer.wishlist.discoverCrafts")}
                                    </Link>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {wishlist.map(product => (
                                        <div key={product._id} className="bg-white border border-[#e7e2dc] rounded-2xl overflow-hidden shadow-sm flex flex-col">
                                            <div className="h-48 bg-[#f4f1ed] relative">
                                                <img
                                                    src={product.images && product.images[0] ? product.images[0] : "/assets/placeholder.jpg"}
                                                    alt={product.name}
                                                    className="w-full h-full object-cover"
                                                />
                                                <button
                                                    onClick={() => handleRemove(product._id)}
                                                    className="absolute top-3 right-3 h-8 w-8 bg-white text-[#8b2942] rounded-full flex items-center justify-center shadow-md hover:bg-rose-50 transition"
                                                    title={t("customer.wishlist.remove")}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                            <div className="p-5 flex-1 flex flex-col">
                                                <h3 className="font-semibold text-lg text-[#3b2f2a] mb-1">{product.name}</h3>
                                                <p className="text-sm border border-[#e7e2dc] w-fit px-2 py-0.5 rounded-full text-[#7a6f66] bg-[#faf7f4] mb-3">{product.category}</p>

                                                <div className="mt-auto flex items-center justify-between pt-4 border-t border-[#f0ebe6]">
                                                    <p className="font-bold text-[#8b2942]">Rs. {product.price?.toLocaleString()}</p>
                                                    <Link
                                                        href={`/crafts/${product._id}`}
                                                        className="h-8 w-8 bg-[#f6f2ed] rounded-full flex items-center justify-center text-[#8b2942] hover:bg-[#8b2942] hover:text-white transition"
                                                    >
                                                        <ArrowRight size={16} />
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </main>
                </div>
            </div>
        </ProtectedRoute>
    );
}