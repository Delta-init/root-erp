"use client";

import { useState, useEffect } from "react";
import { Users, GraduationCap, DollarSign, TrendingDown } from "lucide-react";
import AppManagementPage from "@/components/layout/AppManagementPage";
import { financeApi } from "@/lib/api";
import { StatCardData } from "@/types";
import { formatDate, formatCurrency, formatNumber } from "@/lib/utils";

const MOCK_STATS = {
  users: 1,
  students: 0,
  payments: 0,
  expenses: 0,
  volume: 0,
};

export default function FinancePage() {
  const [stats, setStats] = useState(MOCK_STATS);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    financeApi.getStats()
      .then((data) => setStats({ ...MOCK_STATS, ...data }))
      .catch(() => setStats(MOCK_STATS))
      .finally(() => setStatsLoading(false));
  }, []);

  const statCards: StatCardData[] = [
    {
      label: "Admin Users",
      value: formatNumber(stats.users),
      icon: Users,
      color: "#22c55e",
      change: 0,
    },
    {
      label: "Students",
      value: formatNumber(stats.students),
      icon: GraduationCap,
      color: "#3b82f6",
      change: 0,
    },
    {
      label: "Total Revenue",
      value: formatCurrency(stats.volume),
      icon: DollarSign,
      color: "#f59e0b",
      change: 0,
    },
    {
      label: "Payments",
      value: formatNumber(stats.payments),
      icon: TrendingDown,
      color: "#7c3aed",
      change: 0,
    },
  ];

  const tabs = [
    {
      id: "users",
      label: "Users",
      fetchFn: async (params: Record<string, unknown>) => {
        try {
          return await financeApi.getUsers(params);
        } catch {
          return { data: [], total: 0, page: 1, limit: 10, totalPages: 1 };
        }
      },
      columns: [
        { key: "name",      header: "Name"     },
        { key: "username",  header: "Username" },
        { key: "email",     header: "Email"    },
        { key: "role",      header: "Role"     },
        {
          key: "createdAt",
          header: "Created",
          render: (row: unknown) => formatDate((row as { createdAt: string }).createdAt),
        },
      ],
    },
    {
      id: "students",
      label: "Students",
      fetchFn: async (params: Record<string, unknown>) => {
        try {
          return await financeApi.getStudents(params);
        } catch {
          return { data: [], total: 0, page: 1, limit: 10, totalPages: 1 };
        }
      },
      columns: [
        { key: "name",    header: "Name"    },
        { key: "email",   header: "Email"   },
        { key: "phone",   header: "Phone"   },
        { key: "program", header: "Program" },
        { key: "status",  header: "Status"  },
        {
          key: "createdAt",
          header: "Enrolled",
          render: (row: unknown) => formatDate((row as { createdAt: string }).createdAt),
        },
      ],
    },
    {
      id: "payments",
      label: "Payments",
      fetchFn: async (params: Record<string, unknown>) => {
        try {
          return await financeApi.getPayments(params);
        } catch {
          return { data: [], total: 0, page: 1, limit: 10, totalPages: 1 };
        }
      },
      columns: [
        { key: "studentName", header: "Student" },
        {
          key: "amount",
          header: "Amount",
          render: (row: unknown) =>
            formatCurrency((row as { amount: number }).amount ?? 0),
        },
        { key: "type",   header: "Type"   },
        { key: "status", header: "Status" },
        {
          key: "date",
          header: "Date",
          render: (row: unknown) => formatDate((row as { date: string }).date),
        },
      ],
    },
    {
      id: "expenses",
      label: "Expenses",
      fetchFn: async (params: Record<string, unknown>) => {
        try {
          return await financeApi.getExpenses(params);
        } catch {
          return { data: [], total: 0, page: 1, limit: 10, totalPages: 1 };
        }
      },
      columns: [
        { key: "description", header: "Description" },
        { key: "category",    header: "Category"    },
        {
          key: "amount",
          header: "Amount",
          render: (row: unknown) =>
            formatCurrency((row as { amount: number }).amount ?? 0),
        },
        {
          key: "date",
          header: "Date",
          render: (row: unknown) => formatDate((row as { date: string }).date),
        },
      ],
    },
  ];

  return (
    <AppManagementPage
      appName="Delta Finance Management"
      stats={statCards}
      tabs={tabs}
      statsLoading={statsLoading}
    />
  );
}
