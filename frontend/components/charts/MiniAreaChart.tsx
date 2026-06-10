"use client";

import {
  AreaChart,
  Area,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

interface MiniAreaChartProps {
  data: number[];
  color: string;
}

// Default sparkline when real trend data is not available
const DEFAULT_TREND = [30, 42, 35, 55, 48, 62, 58];

export default function MiniAreaChart({ data, color }: MiniAreaChartProps) {
  const safeData = Array.isArray(data) && data.length > 0 ? data : DEFAULT_TREND;
  const chartData = safeData.map((value, index) => ({ index, value }));

  return (
    <ResponsiveContainer width="100%" height={60}>
      <AreaChart data={chartData} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
        <defs>
          <linearGradient id={`gradient-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.3} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Tooltip
          contentStyle={{
            backgroundColor: "#1a1d2e",
            border: "1px solid #2a2d3e",
            borderRadius: "8px",
            fontSize: "12px",
            color: "#f1f5f9",
          }}
          formatter={(value) => [value ?? 0, "Activity"]}
          labelFormatter={() => ""}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2}
          fill={`url(#gradient-${color.replace("#", "")})`}
          dot={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
