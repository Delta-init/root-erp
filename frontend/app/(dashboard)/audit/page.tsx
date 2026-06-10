"use client";

import { useState, useEffect, useCallback } from "react";
import { Search } from "lucide-react";
import Table from "@/components/ui/Table";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { auditApi } from "@/lib/api";
import { AuditLog } from "@/types";
import { formatDateTime } from "@/lib/utils";

const APP_COLORS: Record<string, string> = {
  miles: "#3b82f6",
  carlton: "#f59e0b",
  crm: "#10b981",
  lms: "#7c3aed",
  media: "#ec4899",
  system: "#94a3b8",
};

function generateMockLogs(count: number): AuditLog[] {
  const apps = ["miles", "carlton", "crm", "lms", "media", "system"];
  const actions = ["User created", "User deactivated", "Client added", "Transaction approved", "Settings updated", "Login", "Logout"];
  const resources = ["User", "Client", "Transaction", "Settings", "Auth"];
  return Array.from({ length: count }, (_, i) => ({
    id: `log-${i + 1}`,
    adminName: `Admin ${(i % 3) + 1}`,
    action: actions[i % actions.length],
    resource: resources[i % resources.length],
    app: apps[i % apps.length],
    ip: `192.168.1.${(i % 254) + 1}`,
    createdAt: new Date(Date.now() - i * 3600000).toISOString(),
  }));
}

const columns = [
  { key: "adminName", header: "Admin" },
  { key: "action", header: "Action" },
  { key: "resource", header: "Resource" },
  {
    key: "app",
    header: "App",
    render: (row: unknown) => {
      const log = row as AuditLog;
      const color = APP_COLORS[log.app] ?? "#94a3b8";
      return (
        <span
          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border"
          style={{
            color,
            backgroundColor: `${color}1a`,
            borderColor: `${color}4d`,
          }}
        >
          {log.app}
        </span>
      );
    },
  },
  { key: "ip", header: "IP Address" },
  {
    key: "createdAt",
    header: "Timestamp",
    render: (row: unknown) => (
      <span className="text-text-muted text-xs">
        {formatDateTime((row as AuditLog).createdAt)}
      </span>
    ),
  },
];

export default function AuditPage() {
  const [data, setData] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, unknown> = { page, limit: 15 };
      if (search) params.search = search;
      const response = await auditApi.list(params);
      setData((response.data ?? []) as unknown as AuditLog[]);
      setTotalPages(response.totalPages ?? 1);
    } catch {
      setData(generateMockLogs(15));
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
        <h2 className="text-2xl font-bold text-text-primary">Audit Logs</h2>
        <p className="text-text-muted text-sm mt-1">
          Track all admin actions across the platform
        </p>
      </div>

      <div className="bg-bg-card border border-border rounded-2xl p-5 space-y-4">
        <div className="relative max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
          <input
            type="text"
            placeholder="Search logs..."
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
          emptyMessage="No audit logs found"
          keyExtractor={(row) => (row as AuditLog).id}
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
