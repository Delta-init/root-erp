import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "success" | "danger" | "warning" | "info" | "purple" | "default";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantStyles: Record<BadgeVariant, string> = {
  success: "bg-green-500/15 text-green-400 border-green-500/30",
  danger: "bg-red-500/15 text-red-400 border-red-500/30",
  warning: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  info: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  purple: "bg-accent/15 text-accent border-accent/30",
  default: "bg-white/5 text-text-secondary border-border",
};

export default function Badge({
  className,
  variant = "default",
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border",
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status?: "online" | "offline" | "active" | "inactive" | string }) {
  const safe = status ?? "unknown";
  const isPositive = safe === "online" || safe === "active";
  return (
    <Badge variant={isPositive ? "success" : safe === "unknown" ? "default" : "danger"}>
      <span
        className={cn(
          "inline-block w-1.5 h-1.5 rounded-full",
          isPositive ? "bg-green-400" : safe === "unknown" ? "bg-gray-400" : "bg-red-400"
        )}
      />
      {safe.charAt(0).toUpperCase() + safe.slice(1)}
    </Badge>
  );
}
