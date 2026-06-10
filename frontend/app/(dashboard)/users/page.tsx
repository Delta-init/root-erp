"use client";

import { useState, useEffect, useCallback } from "react";
import { Search } from "lucide-react";
import { StatusBadge } from "@/components/ui/Badge";
import Table from "@/components/ui/Table";
import Button from "@/components/ui/Button";
import { usersApi } from "@/lib/api";
import { User } from "@/types";
import { formatDate } from "@/lib/utils";

const APP_COLORS: Record<string, string> = {
  miles: "#3b82f6",
  carlton: "#f59e0b",
  crm: "#10b981",
  lms: "#7c3aed",
  media: "#ec4899",
};

function generateMockUsers(count: number): User[] {
  const apps = ["miles", "carlton", "crm", "lms", "media"];
  const roles = ["Admin", "Manager", "Agent", "User", "Instructor"];
  return Array.from({ length: count }, (_, i) => ({
    id: `user-${i + 1}`,
    name: `User ${i + 1}`,
    email: `user${i + 1}@delta.com`,
    role: roles[i % roles.length],
    status: i % 5 === 0 ? "inactive" : "active",
    app: apps[i % apps.length],
    createdAt: new Date(Date.now() - i * 86400000 * 3).toISOString(),
  }));
}

const columns = [
  { key: "name", header: "Name" },
  { key: "email", header: "Email" },
  { key: "role", header: "Role" },
  {
    key: "app",
    header: "App",
    render: (row: unknown) => {
      const user = row as User;
      const color = APP_COLORS[user.app ?? ""] ?? "#94a3b8";
      return (
        <span
          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border"
          style={{
            color,
            backgroundColor: `${color}1a`,
            borderColor: `${color}4d`,
          }}
        >
          {user.app ?? "—"}
        </span>
      );
    },
  },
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
];

export default function UsersPage() {
  const [data, setData] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, unknown> = { page, limit: 10 };
      if (search) params.search = search;
      const response = await usersApi.list(params);
      setData((response.data ?? []) as unknown as User[]);
      setTotalPages(response.totalPages ?? 1);
    } catch {
      const mock = generateMockUsers(10);
      setData(mock);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-text-primary">All Users</h2>
        <p className="text-text-muted text-sm mt-1">
          Cross-app view of all users across Delta applications
        </p>
      </div>

      <div className="bg-bg-card border border-border rounded-2xl p-5 space-y-4">
        <div className="relative max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full bg-bg border border-border rounded-lg px-4 py-2 pl-9 text-text-primary placeholder:text-text-muted text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
          />
        </div>

        <Table
          columns={columns}
          data={data}
          loading={loading}
          emptyMessage="No users found"
          keyExtractor={(row) => (row as User).id}
        />

        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-text-muted text-sm">
              Page {page} of {totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
