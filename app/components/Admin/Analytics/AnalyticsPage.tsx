"use client";

import { FC, useState } from "react";
import { MdOutlineErrorOutline, MdOutlineTrendingDown, MdOutlineTrendingUp } from "react-icons/md";
import Loader from "../../Loader/Loader";
import AnalyticsChart, { AnalyticsDataPoint, ChartVariant } from "./AnalyticsChart";

// ─── Types ────────────────────────────────────────────────────────────────────

export type AnalyticsSection = {
  title: string;
  subtitle: string;
  data: AnalyticsDataPoint[];
  color: string;
  variant: ChartVariant;
  isLoading: boolean;
  isError: boolean;
  isCurrency?: boolean;
};

type Props = {
  pageTitle: string;
  sections: AnalyticsSection[];
};

// ─── Stat helpers ─────────────────────────────────────────────────────────────

const computeStats = (data: AnalyticsDataPoint[]) => {
  if (!data.length) return { total: 0, last: 0, prev: 0, pct: 0, up: true };
  const total = data.reduce((s, d) => s + d.count, 0);
  const last = data[data.length - 1]?.count ?? 0;
  const prev = data[data.length - 2]?.count ?? 0;
  const pct = prev === 0 ? 100 : Math.round(((last - prev) / prev) * 100);
  return { total, last, prev, pct, up: pct >= 0 };
};

// ─── Stat card ────────────────────────────────────────────────────────────────

const StatCard: FC<{
  label: string;
  value: number;
  pct: number;
  up: boolean;
  color: string;
  isCurrency?: boolean;
}> = ({ label, value, pct, up, color, isCurrency }) => (
  <div className="flex-1 min-w-[140px] rounded-xl border border-gray-200 dark:border-[#ffffff1c] bg-white dark:bg-[#1a2a4a] px-5 py-4">
    <p className="text-[12px] font-Poppins text-gray-500 dark:text-gray-400 mb-1">
      {label}
    </p>
    <p
      className="text-[26px] font-bold font-Poppins"
      style={{ color }}
    >
      {isCurrency ? `$${value.toLocaleString()}` : value.toLocaleString()}
    </p>
    <div className="flex items-center gap-1 mt-1">
      {up ? (
        <MdOutlineTrendingUp size={15} className="text-emerald-500" />
      ) : (
        <MdOutlineTrendingDown size={15} className="text-red-400" />
      )}
      <span
        className={`text-[12px] font-Poppins font-semibold ${
          up ? "text-emerald-500" : "text-red-400"
        }`}
      >
        {up ? "+" : ""}
        {pct}%
      </span>
      <span className="text-[11px] font-Poppins text-gray-400">vs prev month</span>
    </div>
  </div>
);

// ─── Chart variant toggle ─────────────────────────────────────────────────────

const VARIANTS: ChartVariant[] = ["area", "bar", "line"];
const VARIANT_LABELS: Record<ChartVariant, string> = {
  area: "Area",
  bar: "Bar",
  line: "Line",
};

// ─── Single analytics section ─────────────────────────────────────────────────

const Section: FC<{ section: AnalyticsSection }> = ({ section }) => {
  const [variant, setVariant] = useState<ChartVariant>(section.variant);

  if (section.isLoading) {
    return (
      <div className="rounded-2xl border border-gray-200 dark:border-[#ffffff1c] bg-white dark:bg-[#1a2a4a] p-6 flex items-center justify-center h-64">
        <Loader />
      </div>
    );
  }

  if (section.isError || !section.data.length) {
    return (
      <div className="rounded-2xl border border-gray-200 dark:border-[#ffffff1c] bg-white dark:bg-[#1a2a4a] p-6 flex flex-col items-center justify-center h-64 gap-3">
        <MdOutlineErrorOutline size={36} className="text-gray-300 dark:text-gray-600" />
        <p className="text-[13px] font-Poppins text-gray-400">
          {section.isError ? "Failed to load analytics data" : "No data available yet"}
        </p>
      </div>
    );
  }

  const { total, last, pct, up } = computeStats(section.data);

  return (
    <div className="rounded-2xl border border-gray-200 dark:border-[#ffffff1c] bg-white dark:bg-[#1a2a4a] p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-5 gap-4 flex-wrap">
        <div>
          <h2 className="text-[17px] font-semibold font-Poppins text-black dark:text-white">
            {section.title}
          </h2>
          <p className="text-[13px] font-Poppins text-gray-400 mt-0.5">
            {section.subtitle}
          </p>
        </div>

        {/* Chart type toggle */}
        <div className="flex items-center gap-1 bg-gray-100 dark:bg-[#111c43] rounded-lg p-1">
          {VARIANTS.map((v) => (
            <button
              key={v}
              onClick={() => setVariant(v)}
              className={`px-3 py-1 rounded-md text-[12px] font-Poppins font-medium transition-colors ${
                variant === v
                  ? "bg-white dark:bg-[#1a2a4a] text-[#37a39a] shadow-sm"
                  : "text-gray-500 dark:text-gray-400 hover:text-[#37a39a]"
              }`}
            >
              {VARIANT_LABELS[v]}
            </button>
          ))}
        </div>
      </div>

      {/* Stat cards */}
      <div className="flex gap-3 flex-wrap mb-6">
        <StatCard
          label="Total (12 months)"
          value={total}
          pct={pct}
          up={up}
          color={section.color}
          isCurrency={section.isCurrency}
        />
        <StatCard
          label="This Month"
          value={last}
          pct={pct}
          up={up}
          color={section.color}
          isCurrency={section.isCurrency}
        />
      </div>

      {/* Chart */}
      <AnalyticsChart
        data={section.data}
        title={section.title}
        color={section.color}
        variant={variant}
        isCurrency={section.isCurrency}
      />
    </div>
  );
};

// ─── Page wrapper ─────────────────────────────────────────────────────────────

const AnalyticsPage: FC<Props> = ({ pageTitle, sections }) => (
  <div className="w-full min-h-screen pt-24 px-6 pb-10 bg-white dark:bg-[#111c43]">
    <div className="mb-8">
      <h1 className="text-[22px] font-semibold font-Poppins text-black dark:text-white">
        {pageTitle}
      </h1>
      <p className="text-[13px] font-Poppins text-gray-400 mt-0.5">
        Last 12 months — updated in real time
      </p>
    </div>

    <div className="space-y-6">
      {sections.map((section) => (
        <Section key={section.title} section={section} />
      ))}
    </div>
  </div>
);

export default AnalyticsPage;
