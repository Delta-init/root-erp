import { cn } from "@/lib/utils";
import { StatCardData } from "@/types";

interface StatCardProps {
  stat: StatCardData;
}

export default function StatCard({ stat }: StatCardProps) {
  const Icon = stat.icon;
  const isPositive = stat.change !== undefined && stat.change >= 0;

  return (
    <div className="bg-bg-card border border-border rounded-xl p-5">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-text-muted text-sm">{stat.label}</p>
          <p className="text-2xl font-bold text-text-primary mt-1">
            {stat.value}
          </p>
        </div>
        <div
          className={cn(
            "p-3 rounded-xl",
            `bg-[${stat.color}]/10`
          )}
          style={{ backgroundColor: `${stat.color}1a` }}
        >
          <Icon
            className="h-5 w-5"
            style={{ color: stat.color }}
          />
        </div>
      </div>
      {stat.change !== undefined && (
        <p
          className={cn(
            "text-xs font-medium",
            isPositive ? "text-green-400" : "text-red-400"
          )}
        >
          {isPositive ? "+" : ""}
          {stat.change}% from last month
        </p>
      )}
    </div>
  );
}
