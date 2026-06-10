"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  Film,
  DollarSign,
  UserCheck,
  ClipboardList,
  Settings,
  LogOut,
  Box,
} from "lucide-react";
import { cn, getInitials } from "@/lib/utils";
import { useAuthStore } from "@/lib/auth";

const navItems = [
  { href: "/",        label: "Dashboard",     icon: LayoutDashboard },
  { href: "/crm",     label: "Delta CRM",     icon: Users           },
  { href: "/lms",     label: "LMS",           icon: GraduationCap   },
  { href: "/media",   label: "Media ERP",     icon: Film            },
  { href: "/finance", label: "Delta Finance", icon: DollarSign      },
];

const utilityItems = [
  { href: "/users", label: "All Users", icon: UserCheck },
  { href: "/audit", label: "Audit Logs", icon: ClipboardList },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { admin, logout } = useAuthStore();

  return (
    <aside className="fixed left-0 top-0 h-screen w-60 bg-bg-sidebar border-r border-border flex flex-col z-40">
      <div className="flex items-center gap-3 px-5 h-16 border-b border-border">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-hover">
          <Box className="h-4 w-4 text-white" />
        </div>
        <span className="text-text-primary font-bold text-lg">Root ERP</span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group relative",
                isActive
                  ? "text-text-primary"
                  : "text-text-secondary hover:text-text-primary hover:bg-white/5"
              )}
            >
              {isActive && (
                <>
                  <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-accent/20 to-accent-hover/10" />
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-accent rounded-full" />
                </>
              )}
              <Icon
                className={cn(
                  "h-4 w-4 relative",
                  isActive ? "text-accent" : "text-text-muted group-hover:text-text-secondary"
                )}
              />
              <span className="relative">{item.label}</span>
            </Link>
          );
        })}

        <div className="my-3 border-t border-border/50" />

        {utilityItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group relative",
                isActive
                  ? "text-text-primary"
                  : "text-text-secondary hover:text-text-primary hover:bg-white/5"
              )}
            >
              {isActive && (
                <>
                  <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-accent/20 to-accent-hover/10" />
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-accent rounded-full" />
                </>
              )}
              <Icon
                className={cn(
                  "h-4 w-4 relative",
                  isActive ? "text-accent" : "text-text-muted group-hover:text-text-secondary"
                )}
              />
              <span className="relative">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="px-3 py-4 border-t border-border">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/5 transition-colors">
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-accent to-accent-hover text-white text-xs font-bold shrink-0">
            {admin ? getInitials(admin.name) : "SA"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-text-primary text-sm font-medium truncate">
              {admin?.name ?? "Super Admin"}
            </p>
            <p className="text-text-muted text-xs truncate">
              {admin?.email ?? "admin@erp.com"}
            </p>
          </div>
          <button
            onClick={logout}
            className="text-text-muted hover:text-red-400 transition-colors shrink-0"
            title="Logout"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
