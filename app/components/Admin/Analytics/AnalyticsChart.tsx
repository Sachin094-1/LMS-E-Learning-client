"use client";

import { FC } from "react";
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

// ─── Types ────────────────────────────────────────────────────────────────────

export type AnalyticsDataPoint = {
  month: string;
  count: number;
};

export type ChartVariant = "area" | "bar" | "line";

type Props = {
  data: AnalyticsDataPoint[];
  title: string;
  color?: string;
  variant?: ChartVariant;
  dataKey?: string;
  isCurrency?: boolean;
};

// ─── Custom tooltip ───────────────────────────────────────────────────────────

const CustomTooltip = ({
  active,
  payload,
  label,
  isCurrency,
}: {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
  isCurrency?: boolean;
}) => {
  if (!active || !payload?.length) return null;
  const val = payload[0].value;
  return (
    <div className="bg-white dark:bg-[#1a2a4a] border border-gray-200 dark:border-[#ffffff1c] rounded-lg px-3 py-2 shadow-lg">
      <p className="text-[12px] font-Poppins text-gray-500 dark:text-gray-400">
        {label}
      </p>
      <p className="text-[14px] font-semibold font-Poppins text-black dark:text-white">
        {isCurrency ? `$${val.toLocaleString()}` : val.toLocaleString()}
      </p>
    </div>
  );
};

// ─── Component ────────────────────────────────────────────────────────────────

const AnalyticsChart: FC<Props> = ({
  data,
  title,
  color = "#37a39a",
  variant = "area",
  dataKey = "count",
  isCurrency = false,
}) => {
  const tooltipContent = (props: any) => (
    <CustomTooltip {...props} isCurrency={isCurrency} />
  );
  const commonProps = {
    data,
    margin: { top: 10, right: 10, left: -10, bottom: 0 },
  };

  const axisProps = {
    tick: {
      fontSize: 11,
      fontFamily: "Poppins",
      fill: "#9ca3af",
    },
    axisLine: false,
    tickLine: false,
  };

  const renderChart = () => {
    if (variant === "bar") {
      return (
        <BarChart {...commonProps}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb20" vertical={false} />
          <XAxis dataKey="month" {...axisProps} />
          <YAxis {...axisProps} allowDecimals={false} tickFormatter={isCurrency ? (v) => `$${v}` : undefined} />
          <Tooltip content={tooltipContent} />
          <Legend wrapperStyle={{ fontSize: 12, fontFamily: "Poppins" }} />
          <Bar dataKey={dataKey} name={title} fill={color} radius={[4, 4, 0, 0]} maxBarSize={48} />
        </BarChart>
      );
    }

    if (variant === "line") {
      return (
        <LineChart {...commonProps}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb20" vertical={false} />
          <XAxis dataKey="month" {...axisProps} />
          <YAxis {...axisProps} allowDecimals={false} tickFormatter={isCurrency ? (v) => `$${v}` : undefined} />
          <Tooltip content={tooltipContent} />
          <Legend wrapperStyle={{ fontSize: 12, fontFamily: "Poppins" }} />
          <Line type="monotone" dataKey={dataKey} name={title} stroke={color} strokeWidth={2.5} dot={{ r: 4, fill: color, strokeWidth: 0 }} activeDot={{ r: 6 }} />
        </LineChart>
      );
    }

    // default: area
    return (
      <AreaChart {...commonProps}>
        <defs>
          <linearGradient id={`grad-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.25} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb20" vertical={false} />
        <XAxis dataKey="month" {...axisProps} />
        <YAxis {...axisProps} allowDecimals={false} tickFormatter={isCurrency ? (v) => `$${v}` : undefined} />
        <Tooltip content={tooltipContent} />
        <Legend wrapperStyle={{ fontSize: 12, fontFamily: "Poppins" }} />
        <Area type="monotone" dataKey={dataKey} name={title} stroke={color} strokeWidth={2.5} fill={`url(#grad-${dataKey})`} dot={{ r: 4, fill: color, strokeWidth: 0 }} activeDot={{ r: 6 }} />
      </AreaChart>
    );
  };

  return (
    <ResponsiveContainer width="100%" height={300}>
      {renderChart()}
    </ResponsiveContainer>
  );
};

export default AnalyticsChart;
