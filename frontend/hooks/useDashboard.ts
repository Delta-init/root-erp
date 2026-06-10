"use client";

import { useState, useEffect } from "react";
import { dashboardApi } from "@/lib/api";
import { DashboardStats, AppStats } from "@/types";

// Normalize raw backend stats to the AppStats shape the UI expects
function normalizeStats(raw: Record<string, unknown>): DashboardStats {
  const norm = (app: Record<string, unknown>, clientKey = "clients", txKey = "transactions"): AppStats => ({
    users: Number(app.users ?? 0),
    clients: Number(app[clientKey] ?? app.clients ?? 0),
    transactions: Number(app[txKey] ?? app.transactions ?? 0),
    volume: Number(app.volume ?? 0),
    trend: (app.trend as number[] | undefined) ?? [],
    status: (app.status as "online" | "offline") ?? "offline",
  });

  return {
    crm:     norm(raw.crm     as Record<string, unknown>, "leads",      "calls"),
    lms:     norm(raw.lms     as Record<string, unknown>, "courses",    "enrollments"),
    media:   norm(raw.media   as Record<string, unknown>, "connectors", "tasks"),
    finance: norm(raw.finance as Record<string, unknown>, "students",   "payments"),
  };
}

export function useDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const raw = await dashboardApi.getStats();
        setStats(normalizeStats(raw));
      } catch {
        setError("Failed to load stats");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return { stats, loading, error };
}
