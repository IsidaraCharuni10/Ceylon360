"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/state/auth/AuthProvider";
import { toast } from "sonner";

export default function ProtectedRoute({ children, pageType }) {
  const { role, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!role) {
      toast.error("Please login first.");
      router.push("/login");
      return;
    }

    // ADMIN PAGES
    if (pageType === "admin" && role !== "admin") {
      toast.error("Unauthorized access.");
      router.push("/");
      return;
    }

    // ARTISAN PAGES
    if (pageType === "artisan") {
      if (role === "customer") {
        toast.error("You must be an artisan to access this page.");
        router.push("/");
        return;
      }
      if (role === "admin") {
        toast.error("Admins cannot access artisan pages.");
        router.push("/admin/dashboard");
        return;
      }
    }

    // CUSTOMER PAGES
    if (pageType === "customer") {
      if (role === "admin") {
        toast.error("Admins cannot access customer pages.");
        router.push("/admin");
        return;
      }
      // artisan allowed here (do nothing)
    }

  }, [role, loading]);

  if (loading) return null;

  return children;
}