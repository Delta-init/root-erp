"use client";

import { useState, useEffect, useCallback } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { Search } from "lucide-react";
import StatCard from "@/components/ui/StatCard";
import Table from "@/components/ui/Table";
import Button from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/Badge";
import { StatCardData, User, PaginatedResponse } from "@/types";
import { formatDate, formatCurrency, formatNumber } from "@/lib/utils";

interface TabConfig {
  id: string;
  label: string;
  fetchFn: (params: Record<string, unknown>) => Promise<PaginatedResponse<unknown>>;
  columns: Array<{
    key: string;
    header: string;
    render?: (row: unknown) => React.ReactNode;
  }>;
  emptyMessage?: string;
  isUsersTab?: boolean;
  toggleFn?: (id: string) => Promise<unknown>;
}

interface AppManagementPageProps {
  appName: string;
  stats: StatCardData[];
  tabs: TabConfig[];
  statsLoading?: boolean;
}

function PaginationControls({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (p: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between mt-4">
      <p className="text-text-muted text-sm">
        Page {page} of {totalPages}
      </p>
      <div className="flex gap-2">
        <Button
          variant="ghost"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}

function TabContent({
  tab,
  refreshKey,
}: {
  tab: TabConfig;
  refreshKey: number;
}) {
  const [data, setData] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, unknown> = { page, limit: 10 };
      if (search) params.search = search;
      const response = await tab.fetchFn(params);
      setData(response.data ?? []);
      setTotalPages(response.totalPages ?? 1);
    } catch {
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [tab, page, search, refreshKey]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleToggle = async (id: string) => {
    if (!tab.toggleFn) return;
    setTogglingId(id);
    try {
      await tab.toggleFn(id);
      fetchData();
    } finally {
      setTogglingId(null);
    }
  };

  const columnsWithActions = tab.isUsersTab && tab.toggleFn
    ? [
        ...tab.columns,
        {
          key: "actions",
          header: "Actions",
          render: (row: unknown) => {
            const user = row as User;
            return (
              <Button
                variant={user.status === "active" ? "danger" : "outline"}
                size="sm"
                loading={togglingId === user.id}
                onClick={() => handleToggle(user.id)}
              >
                {user.status === "active" ? "Deactivate" : "Activate"}
              </Button>
            );
          },
        },
      ]
    : tab.columns;

  return (
    <div className="space-y-4">
      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-full bg-bg border border-border rounded-lg px-4 py-2 pl-9 text-text-primary placeholder:text-text-muted text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
        />
      </div>

      <Table
        columns={columnsWithActions}
        data={data}
        loading={loading}
        emptyMessage={tab.emptyMessage ?? "No records found"}
        keyExtractor={(row) => (row as { id: string }).id}
      />

      <PaginationControls
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />
    </div>
  );
}

export default function AppManagementPage({
  appName,
  stats,
  tabs,
  statsLoading = false,
}: AppManagementPageProps) {
  const [activeTab, setActiveTab] = useState(tabs[0]?.id ?? "");
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-text-primary">{appName}</h2>
        <p className="text-text-muted text-sm mt-1">
          Manage users, clients, and transactions
        </p>
      </div>

      {statsLoading ? (
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-bg-card border border-border rounded-xl p-5 animate-pulse"
            >
              <div className="h-4 bg-border rounded w-1/2 mb-3" />
              <div className="h-8 bg-border rounded w-3/4" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <StatCard key={stat.label} stat={stat} />
          ))}
        </div>
      )}

      <div className="bg-bg-card border border-border rounded-2xl">
        <Tabs.Root
          value={activeTab}
          onValueChange={setActiveTab}
          className="w-full"
        >
          <Tabs.List className="flex border-b border-border px-4">
            {tabs.map((tab) => (
              <Tabs.Trigger
                key={tab.id}
                value={tab.id}
                className="px-4 py-3.5 text-sm font-medium text-text-muted border-b-2 border-transparent transition-all duration-200 hover:text-text-primary data-[state=active]:text-accent data-[state=active]:border-accent"
              >
                {tab.label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>

          {tabs.map((tab) => (
            <Tabs.Content key={tab.id} value={tab.id} className="p-4">
              {activeTab === tab.id && (
                <TabContent tab={tab} refreshKey={refreshKey} />
              )}
            </Tabs.Content>
          ))}
        </Tabs.Root>
      </div>
    </div>
  );
}

export { formatDate, formatCurrency, formatNumber };
