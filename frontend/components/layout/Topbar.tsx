"use client";

import { usePathname } from "next/navigation";
import { Bell } from "lucide-react";
import { useAuthStore } from "@/lib/auth";
import { getInitials } from "@/lib/utils";

const pageTitles: Record<string, string> = {
  "/": "Dashboard",
  "/miles": "Miles AC Management",
  "/carlton": "Carlton FX Management",
  "/crm": "Delta CRM Management",
  "/lms": "LMS Management",
  "/media": "Media ERP Management",
  "/users": "All Users",
  "/audit": "Audit Logs",
  "/settings": "Settings",
};

export default function Topbar() {
  const pathname = usePathname();
  const { admin } = useAuthStore();

  const title = pageTitles[pathname] ?? "Root ERP";

  return (
    <header className="fixed top-0 left-60 right-0 h-16 bg-bg-sidebar border-b border-border flex items-center justify-between px-6 z-30">
      <h1 className="text-text-primary font-semibold text-lg">{title}</h1>
      <div className="flex items-center gap-4">
        <button className="relative p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-white/5 transition-colors">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-accent rounded-full" />
        </button>
        <div className="flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-accent to-accent-hover text-white text-sm font-bold">
          {admin ? getInitials(admin.name) : "SA"}
        </div>
      </div>
    </header>
  );
}
