"use client";

import { useState, useEffect } from "react";
import { Users, Phone, TrendingUp } from "lucide-react";
import AppManagementPage from "@/components/layout/AppManagementPage";
import { StatusBadge } from "@/components/ui/Badge";
import { crmApi } from "@/lib/api";
import { StatCardData, User, Lead, Call } from "@/types";
import { formatDate, formatNumber } from "@/lib/utils";

const MOCK_STATS = {
  users: 18,
  leads: 675,
  calls: 53,
  leadsByStatus: [],
};

export default function CrmPage() {
  const [stats, setStats] = useState(MOCK_STATS);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    crmApi.getStats()
      .then((data) => setStats({ ...MOCK_STATS, ...data }))
      .catch(() => setStats(MOCK_STATS))
      .finally(() => setStatsLoading(false));
  }, []);

  const statCards: StatCardData[] = [
    {
      label: "Sales Agents",
      value: formatNumber(stats.users),
      icon: Users,
      color: "#10b981",
      change: 18,
    },
    {
      label: "Total Leads",
      value: formatNumber(stats.leads),
      icon: TrendingUp,
      color: "#3b82f6",
      change: 24,
    },
    {
      label: "Calls Made",
      value: formatNumber(stats.calls),
      icon: Phone,
      color: "#7c3aed",
      change: 9,
    },
  ];

  const tabs = [
    {
      id: "users",
      label: "Users",
      isUsersTab: true,
      toggleFn: crmApi.toggleUser,
      fetchFn: async (params: Record<string, unknown>) => {
        try {
          return await crmApi.getUsers(params);
        } catch {
          return { data: generateMockUsers(10), total: 10, page: 1, limit: 10, totalPages: 1 };
        }
      },
      columns: [
        { key: "name", header: "Name" },
        { key: "email", header: "Email" },
        { key: "role", header: "Role" },
        {
          key: "status",
          header: "Status",
          render: (row: unknown) => <StatusBadge status={(row as User).status} />,
        },
        {
          key: "createdAt",
          header: "Joined",
          render: (row: unknown) => formatDate((row as User).createdAt),
        },
      ],
    },
    {
      id: "leads",
      label: "Leads",
      fetchFn: async (params: Record<string, unknown>) => {
        try {
          return await crmApi.getLeads(params);
        } catch {
          return { data: generateMockLeads(10), total: 10, page: 1, limit: 10, totalPages: 1 };
        }
      },
      columns: [
        { key: "name", header: "Name" },
        { key: "email", header: "Email" },
        { key: "phone", header: "Phone" },
        { key: "status", header: "Status" },
        { key: "source", header: "Source" },
        {
          key: "createdAt",
          header: "Created",
          render: (row: unknown) => formatDate((row as Lead).createdAt),
        },
      ],
    },
    {
      id: "calls",
      label: "Calls",
      fetchFn: async (params: Record<string, unknown>) => {
        try {
          return await crmApi.getCalls(params);
        } catch {
          return { data: generateMockCalls(10), total: 10, page: 1, limit: 10, totalPages: 1 };
        }
      },
      columns: [
        { key: "clientName", header: "Client" },
        {
          key: "duration",
          header: "Duration",
          render: (row: unknown) => `${(row as Call).duration}m`,
        },
        { key: "type", header: "Type" },
        { key: "status", header: "Status" },
        {
          key: "createdAt",
          header: "Date",
          render: (row: unknown) => formatDate((row as Call).createdAt),
        },
      ],
    },
  ];

  return (
    <AppManagementPage
      appName="Delta CRM Management"
      stats={statCards}
      tabs={tabs}
      statsLoading={statsLoading}
    />
  );
}

function generateMockUsers(count: number): User[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `user-${i + 1}`,
    name: `Agent ${i + 1}`,
    email: `agent${i + 1}@deltacrm.com`,
    role: i % 4 === 0 ? "Admin" : i % 4 === 1 ? "Team Lead" : "Agent",
    status: i % 5 === 0 ? "inactive" : "active",
    createdAt: new Date(Date.now() - i * 86400000 * 10).toISOString(),
  }));
}

function generateMockLeads(count: number): Lead[] {
  const statuses = ["new", "contacted", "qualified", "converted", "lost"];
  const sources = ["Website", "Referral", "Social", "Email", "Cold Call"];
  return Array.from({ length: count }, (_, i) => ({
    id: `lead-${i + 1}`,
    name: `Lead ${i + 1}`,
    email: `lead${i + 1}@example.com`,
    phone: `+1 555 ${String(i + 100)}`,
    status: statuses[i % statuses.length],
    source: sources[i % sources.length],
    createdAt: new Date(Date.now() - i * 86400000 * 3).toISOString(),
  }));
}

function generateMockCalls(count: number): Call[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `call-${i + 1}`,
    clientName: `Lead ${i + 1}`,
    duration: Math.floor(Math.random() * 30) + 2,
    type: i % 2 === 0 ? "Outbound" : "Inbound",
    status: ["completed", "missed", "voicemail"][i % 3],
    createdAt: new Date(Date.now() - i * 86400000 * 1).toISOString(),
  }));
}
