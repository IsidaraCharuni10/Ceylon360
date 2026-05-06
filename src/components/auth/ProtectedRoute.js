
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/state/auth/AuthProvider";
import { toast } from "sonner";

export default function ProtectedRoute({ children, requiredRole }) {
  const { firebaseUser, dbUser, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    console.log("ProtectedRoute check:", { 
      firebaseUser, 
      dbUser, 
      requiredRole,
      loading 
    });

    // Not logged in
    if (!firebaseUser && !dbUser) {
      toast.error("Please login to access this page");
      router.push("/login");
      return;
    }

    // Check role if required
    if (requiredRole) {
      const userRole = dbUser?.role;
      
      if (!userRole) {
        toast.error("Please complete your registration");
        router.push("/");
        return;
      }

      if (requiredRole === "admin" && userRole !== "admin") {
        toast.error("Admin access required");
        router.push("/");
        return;
      }

      if (requiredRole === "artisan" && userRole !== "artisan") {
        toast.error("Artisan access required");
        router.push("/");
        return;
      }

      if (requiredRole === "customer" && userRole !== "customer" && userRole !== "artisan") {
        toast.error("Customer access required");
        router.push("/");
        return;
      }
    }
  }, [firebaseUser, dbUser, loading, requiredRole, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#8b2942] mx-auto"></div>
          <p className="mt-4 text-sm text-[#7a6f66]">Loading...</p>
        </div>
      </div>
    );
  }

  // Check if user should have access
  if (!firebaseUser && !dbUser) {
    return null; // Will redirect from useEffect
  }

  if (requiredRole) {
    const userRole = dbUser?.role;
    
    if (requiredRole === "admin" && userRole !== "admin") {
      return null;
    }
    
    if (requiredRole === "artisan" && userRole !== "artisan") {
      return null;
    }
    
    if (requiredRole === "customer" && userRole !== "customer" && userRole !== "artisan") {
      return null;
    }
  }

  return children;
}