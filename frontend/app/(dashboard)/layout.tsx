"use client";

import { useEffect } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import { useAuthStore } from "@/lib/auth";
import { authApi } from "@/lib/api";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { setAdmin } = useAuthStore();

  // Load admin profile once on mount (middleware already verified the token)
  useEffect(() => {
    const token = localStorage.getItem("erp_token");
    if (!token) return;
    authApi
      .me()
      .then((res) => {
        const admin = res.data || res;
        setAdmin(admin, token);
      })
      .catch(() => {
        // 401 interceptor in api.ts will redirect to /login
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-bg">
      <Sidebar />
      <Topbar />
      <main className="ml-60 pt-16 min-h-screen">
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}
