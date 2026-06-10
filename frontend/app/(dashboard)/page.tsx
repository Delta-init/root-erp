"use client";

import { useState } from "react";
import Link from "next/link";
import { Users, GraduationCap, Film, DollarSign, ExternalLink, Loader2 } from "lucide-react";
import { useDashboard } from "@/hooks/useDashboard";
import MiniAreaChart from "@/components/charts/MiniAreaChart";
import { StatusBadge } from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import { formatNumber, formatCurrency } from "@/lib/utils";
import { authApi } from "@/lib/api";
import { AppStats } from "@/types";

interface AppConfig {
  key: keyof Omit<ReturnType<typeof useDashboard>["stats"] & object, never>;
  name: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  color: string;
  href: string;
  externalUrl?: string;
  statLabels: { users: string; clients: string; volume: string; transactions: string };
}

const APP_CONFIGS: AppConfig[] = [
  {
    key: "crm",
    name: "Delta CRM",
    icon: Users,
    color: "#10b981",
    href: "/crm",
    externalUrl: "https://delta-leads-crm.vercel.app/login",
    statLabels: { users: "Agents", clients: "Leads", volume: "Revenue", transactions: "Calls" },
  },
  {
    key: "lms",
    name: "LMS",
    icon: GraduationCap,
    color: "#7c3aed",
    href: "/lms",
    externalUrl: "https://lms-admin.deltainstitutions.com/login",
    statLabels: { users: "Students", clients: "Courses", volume: "Revenue", transactions: "Enrollments" },
  },
  {
    key: "media",
    name: "Media ERP",
    icon: Film,
    color: "#ec4899",
    href: "/media",
    externalUrl: "https://media-erp.deltainstitutions.com",
    statLabels: { users: "Users", clients: "Connectors", volume: "Revenue", transactions: "Tasks" },
  },
  {
    key: "finance",
    name: "Delta Finance",
    icon: DollarSign,
    color: "#22c55e",
    href: "/finance",
    externalUrl: "https://finance.deltaacademy.ae/",
    statLabels: { users: "Admins", clients: "Students", volume: "Revenue", transactions: "Payments" },
  },
];

function AppCard({
  config,
  stats,
}: {
  config: AppConfig;
  stats: AppStats;
}) {
  const Icon = config.icon;
  const [ssoLoading, setSsoLoading] = useState(false);

  const handleOpenApp = async () => {
    if (!config.externalUrl) return;
    setSsoLoading(true);
    try {
      const ssoToken = await authApi.generateSsoToken();
      const separator = config.externalUrl.includes("?") ? "&" : "?";
      window.open(`${config.externalUrl}${separator}sso=${ssoToken}`, "_blank");
    } catch {
      // fallback: open without SSO
      window.open(config.externalUrl, "_blank");
    } finally {
      setSsoLoading(false);
    }
  };

  return (
    <div className="bg-bg-card border border-border rounded-2xl p-5 hover:border-border/80 transition-all duration-200 flex flex-col gap-4">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div
            className="flex items-center justify-center w-10 h-10 rounded-xl"
            style={{ backgroundColor: `${config.color}1a` }}
          >
            <Icon className="h-5 w-5" style={{ color: config.color }} />
          </div>
          <div>
            <h3 className="text-text-primary font-semibold">{config.name}</h3>
            <StatusBadge status={stats.status} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="bg-bg/50 rounded-lg px-3 py-2">
          <p className="text-text-muted text-xs">{config.statLabels.users}</p>
          <p className="text-text-primary font-semibold text-sm mt-0.5">
            {formatNumber(stats.users)}
          </p>
        </div>
        <div className="bg-bg/50 rounded-lg px-3 py-2">
          <p className="text-text-muted text-xs">{config.statLabels.clients}</p>
          <p className="text-text-primary font-semibold text-sm mt-0.5">
            {formatNumber(stats.clients)}
          </p>
        </div>
        <div className="bg-bg/50 rounded-lg px-3 py-2">
          <p className="text-text-muted text-xs">{config.statLabels.volume}</p>
          <p className="text-text-primary font-semibold text-sm mt-0.5">
            {formatCurrency(stats.volume)}
          </p>
        </div>
        <div className="bg-bg/50 rounded-lg px-3 py-2">
          <p className="text-text-muted text-xs">{config.statLabels.transactions}</p>
          <p className="text-text-primary font-semibold text-sm mt-0.5">
            {formatNumber(stats.transactions)}
          </p>
        </div>
      </div>

      <div>
        <p className="text-text-muted text-xs mb-2">Last 7 days activity</p>
        <MiniAreaChart data={stats.trend} color={config.color} />
      </div>

      <div className="flex gap-2 mt-auto">
        <Link href={config.href} className="flex-1">
          <Button variant="outline" size="sm" className="w-full">
            Manage
          </Button>
        </Link>
        {config.externalUrl && (
          <Button
            variant="primary"
            size="sm"
            className="flex-1"
            onClick={handleOpenApp}
            disabled={ssoLoading}
          >
            {ssoLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <>Open App <ExternalLink className="h-3.5 w-3.5" /></>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { stats, loading } = useDashboard();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size="lg" />
      </div>
    );
  }

  const totalUsers = stats
    ? Object.values(stats).reduce((sum, s) => sum + s.users, 0)
    : 0;
  const totalVolume = stats
    ? Object.values(stats).reduce((sum, s) => sum + s.volume, 0)
    : 0;
  const onlineApps = stats
    ? Object.values(stats).filter((s) => s.status === "online").length
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-text-primary">Overview</h2>
        <p className="text-text-muted text-sm mt-1">
          Monitor all Delta applications from one place
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-bg-card border border-border rounded-xl p-5">
          <p className="text-text-muted text-sm">Total Users</p>
          <p className="text-3xl font-bold text-text-primary mt-1">
            {formatNumber(totalUsers)}
          </p>
          <p className="text-green-400 text-xs mt-2">Across all apps</p>
        </div>
        <div className="bg-bg-card border border-border rounded-xl p-5">
          <p className="text-text-muted text-sm">Total Volume</p>
          <p className="text-3xl font-bold text-text-primary mt-1">
            {formatCurrency(totalVolume)}
          </p>
          <p className="text-green-400 text-xs mt-2">Combined revenue</p>
        </div>
        <div className="bg-bg-card border border-border rounded-xl p-5">
          <p className="text-text-muted text-sm">Apps Online</p>
          <p className="text-3xl font-bold text-text-primary mt-1">
            {onlineApps} / {APP_CONFIGS.length}
          </p>
          <p className="text-green-400 text-xs mt-2">All systems operational</p>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-text-primary mb-4">
          Applications
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {APP_CONFIGS.map((config) => {
            const appStats = stats?.[config.key as keyof typeof stats];
            if (!appStats) return null;
            return (
              <AppCard key={config.key} config={config} stats={appStats} />
            );
          })}
        </div>
      </div>
    </div>
  );
}
