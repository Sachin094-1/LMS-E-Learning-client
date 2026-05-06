"use client";

import { normaliseAnalytics } from "@/app/components/Admin/Analytics/normaliseAnalytics";
import {
    useGetAllCoursesAdminQuery,
    useGetAllOrdersQuery,
    useGetCoursesAnalyticsQuery,
    useGetOrdersAnalyticsQuery,
} from "@/redux/features/courses/coursesApi";
import { useGetAllUsersQuery, useGetUsersAnalyticsQuery } from "@/redux/features/user/userApi";
import Link from "next/link";
import { FC, useState } from "react";
import {
    AiOutlineBook,
    AiOutlineShoppingCart,
    AiOutlineTeam,
} from "react-icons/ai";
import { MdOutlineTrendingDown, MdOutlineTrendingUp } from "react-icons/md";
import AnalyticsChart, {
    AnalyticsDataPoint,
    ChartVariant,
} from "./Analytics/AnalyticsChart";

// ─── Types ────────────────────────────────────────────────────────────────────

type Course = {
  _id: string;
  name: string;
  price: number;
  level: string;
  purchased: number;
  ratings: number;
  createdAt: string;
};

type User = {
  _id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  avatar?: { url: string };
};

type Order = {
  _id: string;
  courseId: string;
  userId: string;
  createdAt: string;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const computeTrend = (data: AnalyticsDataPoint[]) => {
  if (data.length < 2) return { pct: 0, up: true };
  const last = data[data.length - 1]?.count ?? 0;
  const prev = data[data.length - 2]?.count ?? 0;
  const pct = prev === 0 ? 100 : Math.round(((last - prev) / prev) * 100);
  return { pct, up: pct >= 0 };
};

const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/**
 * Format a date string using UTC methods so server and client always
 * produce the same string regardless of timezone.
 */
const fmt = (d: string) => {
  try {
    const date = new Date(d);
    if (isNaN(date.getTime())) return d;
    return `${MONTHS_SHORT[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
  } catch {
    return d;
  }
};

// ─── Spinner ──────────────────────────────────────────────────────────────────

const Spinner = () => (
  <div className="flex items-center justify-center h-40">
    <div className="w-7 h-7 border-4 border-[#37a39a] border-t-transparent rounded-full animate-spin" />
  </div>
);

// ─── Stat card ────────────────────────────────────────────────────────────────

type StatCardProps = {
  label: string;
  value: number | string;
  sub: string;
  icon: React.ReactNode;
  color: string;
  bg: string;
  href: string;
  pct: number;
  up: boolean;
};

const StatCard: FC<StatCardProps> = ({
  label,
  value,
  sub,
  icon,
  color,
  bg,
  href,
  pct,
  up,
}) => (
  <Link href={href}>
    <div className="group rounded-2xl border border-gray-200 dark:border-[#ffffff1c] bg-white dark:bg-[#1a2a4a] px-5 py-5 flex items-center gap-4 hover:border-[#37a39a] dark:hover:border-[#37a39a] hover:shadow-md transition-all cursor-pointer">
      <div
        className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${bg}`}
        style={{ color }}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[12px] font-Poppins text-gray-500 dark:text-gray-400">
          {label}
        </p>
        <p className="text-[26px] font-bold font-Poppins text-black dark:text-white leading-tight">
          {typeof value === "number" ? value.toLocaleString() : value}
        </p>
        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
          <div className="flex items-center gap-0.5">
            {up ? (
              <MdOutlineTrendingUp size={13} className="text-emerald-500" />
            ) : (
              <MdOutlineTrendingDown size={13} className="text-red-400" />
            )}
            <span
              className={`text-[11px] font-Poppins font-semibold ${
                up ? "text-emerald-500" : "text-red-400"
              }`}
            >
              {up ? "+" : ""}
              {pct}%
            </span>
          </div>
          <span className="text-[11px] font-Poppins text-gray-400">{sub}</span>
        </div>
      </div>
    </div>
  </Link>
);

// ─── Chart panel ─────────────────────────────────────────────────────────────

const VARIANTS: { key: ChartVariant; label: string }[] = [
  { key: "area", label: "Area" },
  { key: "bar", label: "Bar" },
  { key: "line", label: "Line" },
];

type ChartPanelProps = {
  title: string;
  subtitle: string;
  data: AnalyticsDataPoint[];
  color: string;
  defaultVariant?: ChartVariant;
  isLoading: boolean;
  href: string;
};

const ChartPanel: FC<ChartPanelProps> = ({
  title,
  subtitle,
  data,
  color,
  defaultVariant = "area",
  isLoading,
  href,
}) => {
  const [variant, setVariant] = useState<ChartVariant>(defaultVariant);

  return (
    <div className="rounded-2xl border border-gray-200 dark:border-[#ffffff1c] bg-white dark:bg-[#1a2a4a] p-5">
      <div className="flex items-start justify-between mb-4 gap-3 flex-wrap">
        <div>
          <h3 className="text-[15px] font-semibold font-Poppins text-black dark:text-white">
            {title}
          </h3>
          <p className="text-[12px] font-Poppins text-gray-400 mt-0.5">
            {subtitle}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <div className="flex items-center gap-0.5 bg-gray-100 dark:bg-[#111c43] rounded-lg p-0.5 mr-2">
            {VARIANTS.map((v) => (
              <button
                key={v.key}
                onClick={() => setVariant(v.key)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-Poppins font-medium transition-colors ${
                  variant === v.key
                    ? "bg-white dark:bg-[#1a2a4a] text-[#37a39a] shadow-sm"
                    : "text-gray-500 dark:text-gray-400 hover:text-[#37a39a]"
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
          <Link
            href={href}
            className="text-[11px] font-Poppins text-[#37a39a] hover:underline whitespace-nowrap"
          >
            Full report →
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="h-[220px] flex items-center justify-center">
          <div className="w-7 h-7 border-4 border-[#37a39a] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : data.length === 0 ? (
        <div className="h-[220px] flex items-center justify-center">
          <p className="text-[13px] font-Poppins text-gray-400">
            No data available yet
          </p>
        </div>
      ) : (
        <AnalyticsChart data={data} title={title} color={color} variant={variant} />
      )}
    </div>
  );
};

// ─── Section wrapper ──────────────────────────────────────────────────────────

const SectionCard: FC<{
  title: string;
  href: string;
  linkLabel?: string;
  children: React.ReactNode;
}> = ({ title, href, linkLabel = "View all →", children }) => (
  <div className="rounded-2xl border border-gray-200 dark:border-[#ffffff1c] bg-white dark:bg-[#1a2a4a] p-5">
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-[15px] font-semibold font-Poppins text-black dark:text-white">
        {title}
      </h3>
      <Link
        href={href}
        className="text-[11px] font-Poppins text-[#37a39a] hover:underline"
      >
        {linkLabel}
      </Link>
    </div>
    {children}
  </div>
);

// ─── Recent Courses ───────────────────────────────────────────────────────────

const RecentCourses: FC<{ courses: Course[]; isLoading: boolean }> = ({
  courses,
  isLoading,
}) => (
  <SectionCard title="Recent Courses" href="/admin/courses">
    {isLoading ? (
      <Spinner />
    ) : courses.length === 0 ? (
      <p className="text-[13px] font-Poppins text-gray-400 py-8 text-center">
        No courses yet
      </p>
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-gray-100 dark:border-[#ffffff0f]">
              {["Course", "Level", "Price", "Students", "Rating", "Created"].map(
                (h) => (
                  <th
                    key={h}
                    className="pb-2 text-[11px] font-semibold font-Poppins text-gray-400 uppercase tracking-wider pr-4 whitespace-nowrap"
                  >
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {courses.slice(0, 6).map((c) => (
              <tr
                key={c._id}
                className="border-b border-gray-50 dark:border-[#ffffff08] hover:bg-gray-50 dark:hover:bg-[#111c43] transition-colors"
              >
                <td className="py-2.5 pr-4">
                  <p className="text-[13px] font-Poppins font-medium text-black dark:text-white line-clamp-1 max-w-[180px]">
                    {c.name}
                  </p>
                </td>
                <td className="py-2.5 pr-4 text-[12px] font-Poppins text-gray-500 dark:text-gray-400 whitespace-nowrap">
                  {c.level}
                </td>
                <td className="py-2.5 pr-4 text-[13px] font-Poppins font-semibold text-black dark:text-white whitespace-nowrap">
                  {c.price === 0 ? "Free" : `$${c.price}`}
                </td>
                <td className="py-2.5 pr-4 text-[12px] font-Poppins text-gray-500 dark:text-gray-400">
                  {c.purchased ?? 0}
                </td>
                <td className="py-2.5 pr-4 text-[12px] font-Poppins text-amber-500 whitespace-nowrap">
                  ⭐ {(c.ratings ?? 0).toFixed(1)}
                </td>
                <td className="py-2.5 text-[11px] font-Poppins text-gray-400 whitespace-nowrap">
                  {fmt(c.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </SectionCard>
);

// ─── Recent Users ─────────────────────────────────────────────────────────────

const RecentUsers: FC<{ users: User[]; isLoading: boolean }> = ({
  users,
  isLoading,
}) => (
  <SectionCard title="Recent Users" href="/admin/users">
    {isLoading ? (
      <Spinner />
    ) : users.length === 0 ? (
      <p className="text-[13px] font-Poppins text-gray-400 py-8 text-center">
        No users yet
      </p>
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-gray-100 dark:border-[#ffffff0f]">
              {["Name", "Email", "Role", "Joined"].map((h) => (
                <th
                  key={h}
                  className="pb-2 text-[11px] font-semibold font-Poppins text-gray-400 uppercase tracking-wider pr-4 whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.slice(0, 6).map((u) => (
              <tr
                key={u._id}
                className="border-b border-gray-50 dark:border-[#ffffff08] hover:bg-gray-50 dark:hover:bg-[#111c43] transition-colors"
              >
                <td className="py-2.5 pr-4">
                  <div className="flex items-center gap-2">
                    {u.avatar?.url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={u.avatar.url}
                        alt={u.name}
                        className="w-7 h-7 rounded-full object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-[#37a39a]/20 flex items-center justify-center shrink-0">
                        <span className="text-[11px] font-bold text-[#37a39a]">
                          {u.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                    <p className="text-[13px] font-Poppins font-medium text-black dark:text-white line-clamp-1 max-w-[120px]">
                      {u.name}
                    </p>
                  </div>
                </td>
                <td className="py-2.5 pr-4 text-[12px] font-Poppins text-gray-500 dark:text-gray-400 max-w-[160px] truncate">
                  {u.email}
                </td>
                <td className="py-2.5 pr-4">
                  <span
                    className={`text-[11px] font-Poppins font-medium px-2 py-0.5 rounded-full ${
                      u.role === "admin"
                        ? "bg-[#37a39a]/10 text-[#37a39a]"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400"
                    }`}
                  >
                    {u.role}
                  </span>
                </td>
                <td className="py-2.5 text-[11px] font-Poppins text-gray-400 whitespace-nowrap">
                  {fmt(u.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </SectionCard>
);

// ─── Recent Orders ────────────────────────────────────────────────────────────

const RecentOrders: FC<{
  orders: Order[];
  courses: Course[];
  users: User[];
  isLoading: boolean;
}> = ({ orders, courses, users, isLoading }) => {
  const courseMap = Object.fromEntries(courses.map((c) => [c._id, c]));
  const userMap = Object.fromEntries(users.map((u) => [u._id, u]));

  return (
    <SectionCard title="Recent Orders" href="/admin/orders-analytics">
      {isLoading ? (
        <Spinner />
      ) : orders.length === 0 ? (
        <p className="text-[13px] font-Poppins text-gray-400 py-8 text-center">
          No orders yet
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-100 dark:border-[#ffffff0f]">
                {["Course", "Student", "Price", "Date"].map((h) => (
                  <th
                    key={h}
                    className="pb-2 text-[11px] font-semibold font-Poppins text-gray-400 uppercase tracking-wider pr-4 whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 6).map((o) => {
                const course = courseMap[o.courseId];
                const user = userMap[o.userId];
                return (
                  <tr
                    key={o._id}
                    className="border-b border-gray-50 dark:border-[#ffffff08] hover:bg-gray-50 dark:hover:bg-[#111c43] transition-colors"
                  >
                    <td className="py-2.5 pr-4">
                      <p className="text-[13px] font-Poppins font-medium text-black dark:text-white line-clamp-1 max-w-[180px]">
                        {course?.name ?? o.courseId}
                      </p>
                    </td>
                    <td className="py-2.5 pr-4 text-[12px] font-Poppins text-gray-500 dark:text-gray-400 max-w-[140px] truncate">
                      {user?.name ?? o.userId}
                    </td>
                    <td className="py-2.5 pr-4 text-[13px] font-Poppins font-semibold text-black dark:text-white whitespace-nowrap">
                      {course
                        ? course.price === 0
                          ? "Free"
                          : `$${course.price}`
                        : "—"}
                    </td>
                    <td className="py-2.5 text-[11px] font-Poppins text-gray-400 whitespace-nowrap">
                      {fmt(o.createdAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  );
};

// ─── Main dashboard ───────────────────────────────────────────────────────────

const DashboardContent: FC = () => {
  // Analytics (charts + trends)
  const { data: coursesAnalytics, isLoading: caLoading } =
    useGetCoursesAnalyticsQuery(undefined);
  const { data: ordersAnalytics, isLoading: oaLoading } =
    useGetOrdersAnalyticsQuery(undefined);
  const { data: usersAnalytics, isLoading: uaLoading } =
    useGetUsersAnalyticsQuery(undefined);

  // Raw DB data (tables + real totals)
  const { data: allCoursesData, isLoading: coursesLoading } =
    useGetAllCoursesAdminQuery(undefined);
  const { data: allUsersData, isLoading: usersLoading } =
    useGetAllUsersQuery(undefined);
  const { data: allOrdersData, isLoading: ordersLoading } =
    useGetAllOrdersQuery(undefined);

  // Normalise analytics
  const coursePoints = normaliseAnalytics(coursesAnalytics);
  const orderPoints = normaliseAnalytics(ordersAnalytics);
  const userPoints = normaliseAnalytics(usersAnalytics);

  // Real totals from DB
  const allCourses: Course[] = allCoursesData?.courses ?? [];
  const allUsers: User[] = allUsersData?.users ?? [];
  const allOrders: Order[] = allOrdersData?.orders ?? [];

  const totalCourses = allCourses.length;
  const totalUsers = allUsers.length;
  const totalOrders = allOrders.length;

  // Trends from analytics
  const { pct: coursePct, up: courseUp } = computeTrend(coursePoints);
  const { pct: orderPct, up: orderUp } = computeTrend(orderPoints);
  const { pct: userPct, up: userUp } = computeTrend(userPoints);

  const anyLoading = coursesLoading || usersLoading || ordersLoading;

  return (
    <div className="w-full min-h-screen pt-24 px-6 pb-10 bg-white dark:bg-[#111c43]">
      {/* Title */}
      <div className="mb-7">
        <h1 className="text-[22px] font-semibold font-Poppins text-black dark:text-white">
          Dashboard Overview
        </h1>
        <p className="text-[13px] font-Poppins text-gray-400 mt-0.5">
          Live data from your LMS database
        </p>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-1 800px:grid-cols-3 gap-4 mb-7">
        <StatCard
          label="Total Courses"
          value={coursesLoading ? "—" : totalCourses}
          sub="vs last month"
          icon={<AiOutlineBook size={22} />}
          color="#37a39a"
          bg="bg-[#37a39a]/10"
          href="/admin/courses"
          pct={coursePct}
          up={courseUp}
        />
        <StatCard
          label="Total Orders"
          value={ordersLoading ? "—" : totalOrders}
          sub="vs last month"
          icon={<AiOutlineShoppingCart size={22} />}
          color="#6366f1"
          bg="bg-indigo-50 dark:bg-indigo-900/20"
          href="/admin/orders-analytics"
          pct={orderPct}
          up={orderUp}
        />
        <StatCard
          label="Total Users"
          value={usersLoading ? "—" : totalUsers}
          sub="vs last month"
          icon={<AiOutlineTeam size={22} />}
          color="#f59e0b"
          bg="bg-amber-50 dark:bg-amber-900/20"
          href="/admin/users-analytics"
          pct={userPct}
          up={userUp}
        />
      </div>

      {/* ── Charts: Users + Orders ── */}
      <div className="grid grid-cols-1 1000px:grid-cols-2 gap-5 mb-5">
        <ChartPanel
          title="User Registrations"
          subtitle="New users per month (last 12 months)"
          data={userPoints}
          color="#f59e0b"
          defaultVariant="area"
          isLoading={uaLoading}
          href="/admin/users-analytics"
        />
        <ChartPanel
          title="Course Orders"
          subtitle="Purchases & enrolments per month"
          data={orderPoints}
          color="#6366f1"
          defaultVariant="bar"
          isLoading={oaLoading}
          href="/admin/orders-analytics"
        />
      </div>

      {/* ── Chart: Course creations (full width) ── */}
      <div className="mb-5">
        <ChartPanel
          title="Course Creations"
          subtitle="New courses published per month (last 12 months)"
          data={coursePoints}
          color="#37a39a"
          defaultVariant="area"
          isLoading={caLoading}
          href="/admin/courses-analytics"
        />
      </div>

      {/* ── Data tables ── */}
      <div className="grid grid-cols-1 1000px:grid-cols-2 gap-5 mb-5">
        <RecentCourses courses={allCourses} isLoading={coursesLoading} />
        <RecentUsers users={allUsers} isLoading={usersLoading} />
      </div>

      <RecentOrders
        orders={allOrders}
        courses={allCourses}
        users={allUsers}
        isLoading={anyLoading}
      />
    </div>
  );
};

export default DashboardContent;
