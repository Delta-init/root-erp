"use client";

import { useState, useEffect } from "react";
import { Users, Link2, CheckSquare } from "lucide-react";
import AppManagementPage from "@/components/layout/AppManagementPage";
import { StatusBadge } from "@/components/ui/Badge";
import { mediaApi } from "@/lib/api";
import { StatCardData, User, Connector, Task } from "@/types";
import { formatDate, formatNumber } from "@/lib/utils";

const MOCK_STATS = {
  users: 8,
  connectors: 10,
  tasks: 1,
};

export default function MediaPage() {
  const [stats, setStats] = useState(MOCK_STATS);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    mediaApi.getStats()
      .then((data) => setStats({ ...MOCK_STATS, ...data }))
      .catch(() => setStats(MOCK_STATS))
      .finally(() => setStatsLoading(false));
  }, []);

  const statCards: StatCardData[] = [
    {
      label: "Users",
      value: formatNumber(stats.users),
      icon: Users,
      color: "#ec4899",
      change: 6,
    },
    {
      label: "Connectors",
      value: formatNumber(stats.connectors),
      icon: Link2,
      color: "#3b82f6",
      change: 10,
    },
    {
      label: "Tasks",
      value: formatNumber(stats.tasks),
      icon: CheckSquare,
      color: "#f59e0b",
      change: 8,
    },
  ];

  const tabs = [
    {
      id: "users",
      label: "Users",
      isUsersTab: true,
      toggleFn: mediaApi.toggleUser,
      fetchFn: async (params: Record<string, unknown>) => {
        try {
          return await mediaApi.getUsers(params);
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
      id: "connectors",
      label: "Connectors",
      fetchFn: async (params: Record<string, unknown>) => {
        try {
          return await mediaApi.getConnectors(params);
        } catch {
          return { data: generateMockConnectors(10), total: 10, page: 1, limit: 10, totalPages: 1 };
        }
      },
      columns: [
        { key: "name", header: "Name" },
        { key: "type", header: "Type" },
        { key: "status", header: "Status" },
        {
          key: "tasks",
          header: "Tasks",
          render: (row: unknown) => formatNumber((row as Connector).tasks),
        },
        {
          key: "createdAt",
          header: "Created",
          render: (row: unknown) => formatDate((row as Connector).createdAt),
        },
      ],
    },
    {
      id: "tasks",
      label: "Tasks",
      fetchFn: async (params: Record<string, unknown>) => {
        try {
          return await mediaApi.getTasks(params);
        } catch {
          return { data: generateMockTasks(10), total: 10, page: 1, limit: 10, totalPages: 1 };
        }
      },
      columns: [
        { key: "title", header: "Title" },
        { key: "connectorName", header: "Connector" },
        { key: "status", header: "Status" },
        { key: "priority", header: "Priority" },
        {
          key: "createdAt",
          header: "Created",
          render: (row: unknown) => formatDate((row as Task).createdAt),
        },
      ],
    },
  ];

  return (
    <AppManagementPage
      appName="Media ERP Management"
      stats={statCards}
      tabs={tabs}
      statsLoading={statsLoading}
    />
  );
}

function generateMockUsers(count: number): User[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `user-${i + 1}`,
    name: `User ${i + 1}`,
    email: `user${i + 1}@mediaerp.com`,
    role: i % 4 === 0 ? "Admin" : i % 4 === 1 ? "Editor" : "Viewer",
    status: i % 5 === 0 ? "inactive" : "active",
    createdAt: new Date(Date.now() - i * 86400000 * 10).toISOString(),
  }));
}

function generateMockConnectors(count: number): Connector[] {
  const types = ["YouTube", "Instagram", "Twitter", "LinkedIn", "Facebook"];
  return Array.from({ length: count }, (_, i) => ({
    id: `connector-${i + 1}`,
    name: `${types[i % types.length]} Channel ${i + 1}`,
    type: types[i % types.length],
    status: i % 4 === 0 ? "inactive" : "active",
    tasks: Math.floor(Math.random() * 50) + 1,
    createdAt: new Date(Date.now() - i * 86400000 * 7).toISOString(),
  }));
}

function generateMockTasks(count: number): Task[] {
  const connectors = ["YouTube Ch1", "Instagram", "Twitter", "LinkedIn", "Facebook"];
  return Array.from({ length: count }, (_, i) => ({
    id: `task-${i + 1}`,
    title: `Task ${i + 1}`,
    connectorName: connectors[i % connectors.length],
    status: ["pending", "in_progress", "completed", "failed"][i % 4],
    priority: ["low", "medium", "high"][i % 3],
    createdAt: new Date(Date.now() - i * 86400000 * 2).toISOString(),
  }));
}
