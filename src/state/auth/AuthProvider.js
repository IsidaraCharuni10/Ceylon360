"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
  setPersistence,
  browserLocalPersistence,
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const AuthContext = createContext();

const ADMIN_EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD;

export function AuthProvider({ children }) {
  const router = useRouter();
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [dbUser, setDbUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // persist session
  useEffect(() => {
    setPersistence(auth, browserLocalPersistence);
  }, []);

  // sync DB user
const syncUser = async (user) => {
  try {
    const res = await fetch("/api/auth/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ firebaseUID: user.uid }),
    });

    if (!res.ok) {
      if (res.status === 404) {
        console.log("User not found in DB, needs registration");
        return null; // User not in DB
      }
      console.error("Sync failed with status:", res.status);
      return null; // Return null instead of throwing
    }

    const data = await res.json();
    setDbUser(data);
    return data;
  } catch (err) {
    console.error("Sync error:", err);
    return null; // Return null instead of throwing
  }
};

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setFirebaseUser(null);
        setDbUser(null);
        setLoading(false);
        return;
      }

      setFirebaseUser(user);
      
      // For admin, we don't need to sync from DB
      if (user.email === ADMIN_EMAIL) {
        const adminUser = {
          _id: "admin",
          firebaseUID: "admin",
          name: "Administrator",
          email: ADMIN_EMAIL,
          role: "admin",
        };
        setDbUser(adminUser);
        setLoading(false);
        return;
      }

      await syncUser(user);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  // UNIVERSAL LOGIN
  const loginWithEmail = async (email, password) => {
    try {
      // admin login - special handling
      if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        // Create a mock admin user without Firebase
        const adminUser = {
          _id: "admin",
          firebaseUID: "admin",
          name: "Administrator",
          email: ADMIN_EMAIL,
          role: "admin",
        };
        setDbUser(adminUser);
        setFirebaseUser({ uid: "admin", email: ADMIN_EMAIL }); // Mock firebaseUser
        toast.success("Admin logged in");
        return adminUser;
      }

      const result = await signInWithEmailAndPassword(auth, email, password);
      const db = await syncUser(result.user);

      if (!db) {
        toast.error("Complete registration first.");
        await signOut(auth);
        return null;
      }

      toast.success("Login successful");
      return db;
    } catch (err) {
      toast.error(err.message);
      return null;
    }
  };

  const loginWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      
      // Check if it's admin email
      if (result.user.email === ADMIN_EMAIL) {
        const adminUser = {
          _id: "admin",
          firebaseUID: result.user.uid,
          name: "Administrator",
          email: ADMIN_EMAIL,
          role: "admin",
        };
        setDbUser(adminUser);
        toast.success("Admin logged in");
        return adminUser;
      }

      const db = await syncUser(result.user);

      if (!db) {
        toast.error("Complete registration first.");
        await signOut(auth);
        return null;
      }

      toast.success("Login successful");
      return db;
    } catch (err) {
      toast.error(err.message);
      return null;
    }
  };

  // CUSTOMER REGISTER
  const registerCustomer = async (name, email, password) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(result.user, { displayName: name });

      await fetch("/api/auth/update-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firebaseUID: result.user.uid,
          name,
          email,
          role: "customer",
          registrationStep: "completed",
        }),
      });

      await signOut(auth);
      toast.success("Account created. Please login.");
      return true;
    } catch (err) {
      toast.error(err.message);
      return false;
    }
  };

  // ARTISAN STEP 1
  const registerArtisan = async (name, email, password) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(result.user, { displayName: name });

      await fetch("/api/auth/update-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firebaseUID: result.user.uid,
          name,
          email,
          role: "artisan",
          registrationStep: "profile",
        }),
      });

      return result.user;
    } catch (err) {
      toast.error(err.message);
      return null;
    }
  };

  const logout = async () => {
    try {
      // Only sign out from Firebase if it's not admin
      if (firebaseUser?.uid !== "admin") {
        await signOut(auth);
      }
      setFirebaseUser(null);
      setDbUser(null);
      toast.success("Logged out");
      router.push("/"); // Redirect to home after logout
    } catch (err) {
      toast.error("Logout failed");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        dbUser,
        role: dbUser?.role || null,
        loading,
        loginWithEmail,
        loginWithGoogle,
        registerCustomer,
        registerArtisan,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);