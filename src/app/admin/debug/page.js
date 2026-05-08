 
"use client";

import { useAuth } from "@/state/auth/AuthProvider";
import { useEffect, useState } from "react";
import Navbar from "@/components/layout/Navbar";

export default function AdminDebugPage() {
  const { firebaseUser, dbUser, loading, loginWithEmail } = useAuth();
  const [logs, setLogs] = useState([]);

  const addLog = (message) => {
    setLogs(prev => [...prev, `${new Date().toISOString()}: ${message}`]);
  };

  const testAdminLogin = async () => {
    addLog("Attempting admin login...");
    const result = await loginWithEmail(
      process.env.NEXT_PUBLIC_ADMIN_EMAIL,
      process.env.NEXT_PUBLIC_ADMIN_PASSWORD
    );
    addLog(`Login result: ${JSON.stringify(result)}`);
  };

  useEffect(() => {
    addLog(`Loading: ${loading}`);
    addLog(`Firebase User: ${firebaseUser ? JSON.stringify({
      uid: firebaseUser.uid,
      email: firebaseUser.email
    }) : 'null'}`);
    addLog(`DB User: ${dbUser ? JSON.stringify({
      role: dbUser.role,
      name: dbUser.name
    }) : 'null'}`);
  }, [firebaseUser, dbUser, loading]);

  return (
    <div className="min-h-screen bg-[#f6f2ed]">
      <Navbar />
      <main className="pt-24 px-8">
        <h1 className="text-2xl font-bold mb-6">Admin Debug Page</h1>
        
        <button
          onClick={testAdminLogin}
          className="mb-6 px-4 py-2 bg-[#8b2942] text-white rounded-xl"
        >
          Test Admin Login
        </button>

        <div className="bg-black text-green-400 p-4 rounded-xl font-mono text-sm h-96 overflow-auto">
          {logs.map((log, i) => (
            <div key={i}>{log}</div>
          ))}
        </div>
      </main>
    </div>
  );
}