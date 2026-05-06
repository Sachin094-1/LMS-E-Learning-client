"use client";

import {
    useGetAllCoursesAdminQuery,
    useGetAllOrdersQuery,
} from "@/redux/features/courses/coursesApi";
import { useGetAllUsersQuery } from "@/redux/features/user/userApi";
import { FC, useMemo, useRef, useState } from "react";
import { AiOutlineDownload, AiOutlineSearch } from "react-icons/ai";
import { BiFilterAlt } from "react-icons/bi";
import { MdOutlineErrorOutline, MdOutlineReceiptLong } from "react-icons/md";

// ─── Types ────────────────────────────────────────────────────────────────────

type Order = {
  _id: string;
  courseId: string;
  userId: string;
  payment_info: Record<string, unknown>;
  createdAt: string;
};

type Course = {
  _id: string;
  name: string;
  price: number;
  estimatedPrice?: number;
  level: string;
  thumbnail?: { url: string };
};

type User = {
  _id: string;
  name: string;
  email: string;
  avatar?: { url: string };
};

type Invoice = {
  id: string;
  orderId: string;
  courseName: string;
  coursePrice: number;
  studentName: string;
  studentEmail: string;
  studentAvatar?: string;
  date: string;
  paymentInfo: Record<string, unknown>;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function formatDateUTC(iso: string): string {
  const d = new Date(iso);
  const month = MONTHS[d.getUTCMonth()];
  const day = d.getUTCDate();
  const year = d.getUTCFullYear();
  return month + " " + day + ", " + year;
}

function fmtInvoiceId(orderId: string): string {
  return "INV-" + orderId.slice(-8).toUpperCase();
}

function exportCSV(invoices: Invoice[]): void {
  const header = ["Invoice ID", "Course", "Student", "Email", "Amount", "Date"];
  const rows = invoices.map((inv) => [
    fmtInvoiceId(inv.orderId),
    '"' + inv.courseName.replace(/"/g, '""') + '"',
    '"' + inv.studentName.replace(/"/g, '""') + '"',
    inv.studentEmail,
    inv.coursePrice === 0 ? "Free" : "$" + inv.coursePrice,
    inv.date,
  ]);
  const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "invoices.csv";
  link.click();
  URL.revokeObjectURL(url);
}

// ─── StatusBadge ──────────────────────────────────────────────────────────────

const StatusBadge: FC<{ price: number }> = ({ price }) => {
  if (price === 0) {
    return (
      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold font-Poppins bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
        Free
      </span>
    );
  }
  return (
    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold font-Poppins bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
      Paid
    </span>
  );
};

// ─── InvoiceModal ─────────────────────────────────────────────────────────────

const InvoiceModal: FC<{ invoice: Invoice; onClose: () => void }> = ({
  invoice,
  onClose,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const handlePrint = () => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    const doc = iframe.contentDocument ?? iframe.contentWindow?.document;
    if (!doc) return;

    const invoiceId = fmtInvoiceId(invoice.orderId);
    const amountLine =
      invoice.coursePrice === 0
        ? "Free"
        : "$" + invoice.coursePrice.toFixed(2);

    doc.open();
    doc.write("<!DOCTYPE html>");
    doc.write("<html><head><title>Invoice " + invoiceId + "</title>");
    doc.write("<style>");
    doc.write("body{font-family:Arial,sans-serif;padding:40px;color:#111;}");
    doc.write("h1{font-size:24px;margin-bottom:4px;color:#37a39a;}");
    doc.write(".sub{color:#666;font-size:13px;margin-bottom:32px;}");
    doc.write("table{width:100%;border-collapse:collapse;margin-top:16px;}");
    doc.write("th{text-align:left;padding:8px 12px;background:#f5f5f5;font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:#555;}");
    doc.write("td{padding:10px 12px;border-bottom:1px solid #eee;font-size:14px;}");
    doc.write(".label{color:#888;font-size:12px;margin-bottom:2px;}");
    doc.write(".value{font-size:14px;font-weight:600;}");
    doc.write(".section{margin-bottom:24px;}");
    doc.write(".badge-free{display:inline-block;padding:2px 10px;border-radius:999px;background:#d1fae5;color:#065f46;font-size:12px;font-weight:600;}");
    doc.write(".badge-paid{display:inline-block;padding:2px 10px;border-radius:999px;background:#dbeafe;color:#1e40af;font-size:12px;font-weight:600;}");
    doc.write("@media print{body{padding:20px;}}");
    doc.write("</style></head><body>");
    doc.write("<h1>Invoice</h1>");
    doc.write("<div class=\"sub\">" + invoiceId + " &nbsp;&bull;&nbsp; " + invoice.date + "</div>");
    doc.write("<div class=\"section\">");
    doc.write("<div class=\"label\">Course</div>");
    doc.write("<div class=\"value\">" + invoice.courseName + "</div>");
    doc.write("</div>");
    doc.write("<div class=\"section\">");
    doc.write("<div class=\"label\">Student</div>");
    doc.write("<div class=\"value\">" + invoice.studentName + "</div>");
    doc.write("<div style=\"color:#666;font-size:13px;\">" + invoice.studentEmail + "</div>");
    doc.write("</div>");
    doc.write("<div class=\"section\">");
    doc.write("<div class=\"label\">Amount</div>");
    doc.write("<div class=\"value\">" + amountLine + "</div>");
    doc.write("</div>");
    doc.write("<div class=\"section\">");
    doc.write("<div class=\"label\">Type</div>");
    if (invoice.coursePrice === 0) {
      doc.write("<span class=\"badge-free\">Free</span>");
    } else {
      doc.write("<span class=\"badge-paid\">Paid</span>");
    }
    doc.write("</div>");
    doc.write("</body></html>");
    doc.close();

    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={"Invoice " + fmtInvoiceId(invoice.orderId)}
    >
      {/* Hidden print iframe */}
      <iframe
        ref={iframeRef}
        title="print-frame"
        className="hidden"
        aria-hidden="true"
      />

      {/* Modal card */}
      <div className="bg-white dark:bg-[#111c43] rounded-2xl w-[90%] max-w-lg shadow-2xl border border-gray-100 dark:border-[#ffffff1c] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-[#ffffff1c] bg-gray-50 dark:bg-[#1a2a4a]">
          <div className="flex items-center gap-2">
            <MdOutlineReceiptLong size={18} className="text-[#37a39a]" />
            <h2 className="text-[15px] font-semibold font-Poppins text-black dark:text-white">
              {fmtInvoiceId(invoice.orderId)}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-[22px] leading-none transition-colors"
            aria-label="Close invoice"
          >
            &times;
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4">
          {/* Student */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-[#37a39a]/10 border border-[#37a39a]/20">
            {invoice.studentAvatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={invoice.studentAvatar}
                alt={invoice.studentName}
                className="w-10 h-10 rounded-full object-cover shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#37a39a] flex items-center justify-center text-white text-[14px] font-semibold shrink-0">
                {invoice.studentName.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-[13px] font-semibold font-Poppins text-black dark:text-white truncate">
                {invoice.studentName}
              </p>
              <p className="text-[12px] font-Poppins text-gray-500 dark:text-gray-400 truncate">
                {invoice.studentEmail}
              </p>
            </div>
          </div>

          {/* Details grid */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-[11px] font-Poppins text-gray-400 uppercase tracking-wide mb-1">
                Course
              </p>
              <p className="text-[13px] font-semibold font-Poppins text-black dark:text-white line-clamp-2">
                {invoice.courseName}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-Poppins text-gray-400 uppercase tracking-wide mb-1">
                Date
              </p>
              <p className="text-[13px] font-Poppins text-black dark:text-white">
                {invoice.date}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-Poppins text-gray-400 uppercase tracking-wide mb-1">
                Amount
              </p>
              <p className="text-[15px] font-bold font-Poppins text-black dark:text-white">
                {invoice.coursePrice === 0
                  ? "Free"
                  : "$" + invoice.coursePrice.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-Poppins text-gray-400 uppercase tracking-wide mb-1">
                Type
              </p>
              <StatusBadge price={invoice.coursePrice} />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 pb-5">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-[13px] font-Poppins text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1a2a4a] transition-colors"
          >
            Close
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-5 py-2 rounded-lg bg-[#37a39a] hover:bg-[#2d8a82] text-white text-[13px] font-semibold font-Poppins transition-colors"
          >
            <AiOutlineDownload size={15} />
            Print / Save PDF
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── InvoicesManager ──────────────────────────────────────────────────────────

const InvoicesManager: FC = () => {
  const { data: ordersData, isLoading: ordersLoading, error: ordersError } =
    useGetAllOrdersQuery(undefined);
  const { data: coursesData, isLoading: coursesLoading, error: coursesError } =
    useGetAllCoursesAdminQuery(undefined);
  const { data: usersData, isLoading: usersLoading, error: usersError } =
    useGetAllUsersQuery(undefined);

  const [search, setSearch] = useState("");
  const [priceFilter, setPriceFilter] = useState<"all" | "free" | "paid">("all");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const isLoading = ordersLoading || coursesLoading || usersLoading;
  const hasError = ordersError || coursesError || usersError;

  // Build enriched invoices
  const invoices = useMemo<Invoice[]>(() => {
    const orders: Order[] = ordersData?.orders ?? [];
    const courses: Course[] = coursesData?.courses ?? [];
    const users: User[] = usersData?.users ?? [];

    const courseMap = new Map<string, Course>(courses.map((c) => [c._id, c]));
    const userMap = new Map<string, User>(users.map((u) => [u._id, u]));

    return orders.map((order) => {
      const course = courseMap.get(order.courseId);
      const user = userMap.get(order.userId);
      return {
        id: order._id,
        orderId: order._id,
        courseName: course?.name ?? "Unknown Course",
        coursePrice: course?.price ?? 0,
        studentName: user?.name ?? "Unknown Student",
        studentEmail: user?.email ?? "",
        studentAvatar: user?.avatar?.url,
        date: formatDateUTC(order.createdAt),
        paymentInfo: order.payment_info,
      };
    });
  }, [ordersData, coursesData, usersData]);

  // Summary stats
  const totalRevenue = useMemo(
    () => invoices.reduce((sum, inv) => sum + inv.coursePrice, 0),
    [invoices]
  );
  const paidCount = useMemo(
    () => invoices.filter((inv) => inv.coursePrice > 0).length,
    [invoices]
  );
  const freeCount = useMemo(
    () => invoices.filter((inv) => inv.coursePrice === 0).length,
    [invoices]
  );

  // Filtered invoices
  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return invoices.filter((inv) => {
      const matchesSearch =
        !q ||
        fmtInvoiceId(inv.orderId).toLowerCase().includes(q) ||
        inv.courseName.toLowerCase().includes(q) ||
        inv.studentName.toLowerCase().includes(q) ||
        inv.studentEmail.toLowerCase().includes(q);

      const matchesPrice =
        priceFilter === "all" ||
        (priceFilter === "free" && inv.coursePrice === 0) ||
        (priceFilter === "paid" && inv.coursePrice > 0);

      return matchesSearch && matchesPrice;
    });
  }, [invoices, search, priceFilter]);

  // ── Loading ──────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="w-full min-h-screen pt-24 px-6 bg-white dark:bg-[#111c43] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#37a39a] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // ── Error ────────────────────────────────────────────────────────────────
  if (hasError) {
    return (
      <div className="w-full min-h-screen pt-24 px-6 bg-white dark:bg-[#111c43] flex flex-col items-center justify-center gap-3">
        <MdOutlineErrorOutline size={40} className="text-red-400" />
        <p className="text-[14px] font-Poppins text-red-400">
          Failed to load invoices. Please try again.
        </p>
      </div>
    );
  }

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="w-full min-h-screen pt-24 px-6 pb-10 bg-white dark:bg-[#111c43]">
      {/* Page title */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <MdOutlineReceiptLong size={22} className="text-[#37a39a]" />
          <h1 className="text-[22px] font-semibold font-Poppins text-black dark:text-white">
            Invoices
          </h1>
        </div>
        <button
          onClick={() => exportCSV(filtered)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#37a39a] hover:bg-[#2d8a82] text-white text-[13px] font-semibold font-Poppins transition-colors"
        >
          <AiOutlineDownload size={16} />
          Export CSV
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="rounded-2xl p-5 bg-gray-50 dark:bg-[#1a2a4a] border border-gray-100 dark:border-[#ffffff1c]">
          <p className="text-[12px] font-Poppins text-gray-400 uppercase tracking-wide mb-1">
            Total Revenue
          </p>
          <p className="text-[24px] font-bold font-Poppins text-black dark:text-white">
            ${totalRevenue.toFixed(2)}
          </p>
        </div>
        <div className="rounded-2xl p-5 bg-gray-50 dark:bg-[#1a2a4a] border border-gray-100 dark:border-[#ffffff1c]">
          <p className="text-[12px] font-Poppins text-gray-400 uppercase tracking-wide mb-1">
            Paid Orders
          </p>
          <p className="text-[24px] font-bold font-Poppins text-black dark:text-white">
            {paidCount}
          </p>
        </div>
        <div className="rounded-2xl p-5 bg-gray-50 dark:bg-[#1a2a4a] border border-gray-100 dark:border-[#ffffff1c]">
          <p className="text-[12px] font-Poppins text-gray-400 uppercase tracking-wide mb-1">
            Free Enrolments
          </p>
          <p className="text-[24px] font-bold font-Poppins text-black dark:text-white">
            {freeCount}
          </p>
        </div>
      </div>

      {/* Search + filter bar */}
      <div className="flex items-center gap-3 mb-3">
        <div className="relative flex-1">
          <AiOutlineSearch
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by invoice ID, course, student name or email…"
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-[#ffffff1c] bg-white dark:bg-[#1a2a4a] text-black dark:text-white text-[13px] font-Poppins outline-none focus:border-[#37a39a] transition-colors"
          />
        </div>
        <button
          onClick={() => setShowFilters((v) => !v)}
          className={
            "flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-[13px] font-Poppins transition-colors " +
            (showFilters
              ? "border-[#37a39a] bg-[#37a39a]/10 text-[#37a39a]"
              : "border-gray-200 dark:border-[#ffffff1c] text-gray-500 dark:text-gray-400 hover:border-[#37a39a] hover:text-[#37a39a]")
          }
          aria-expanded={showFilters}
        >
          <BiFilterAlt size={15} />
          Filter
        </button>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="flex items-center gap-2 mb-4 p-3 rounded-xl bg-gray-50 dark:bg-[#1a2a4a] border border-gray-100 dark:border-[#ffffff1c]">
          <span className="text-[12px] font-Poppins text-gray-400 mr-1">
            Type:
          </span>
          {(["all", "paid", "free"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setPriceFilter(f)}
              className={
                "px-3 py-1 rounded-full text-[12px] font-semibold font-Poppins transition-colors capitalize " +
                (priceFilter === f
                  ? "bg-[#37a39a] text-white"
                  : "bg-white dark:bg-[#111c43] border border-gray-200 dark:border-[#ffffff1c] text-gray-500 dark:text-gray-400 hover:border-[#37a39a] hover:text-[#37a39a]")
              }
            >
              {f === "all" ? "All" : f === "paid" ? "Paid" : "Free"}
            </button>
          ))}
        </div>
      )}

      {/* Results count */}
      <p className="text-[12px] font-Poppins text-gray-400 mb-3">
        {filtered.length} result{filtered.length !== 1 ? "s" : ""}
      </p>

      {/* Empty state */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-gray-400 font-Poppins gap-3">
          <MdOutlineReceiptLong size={40} />
          <p className="text-[15px]">No invoices found.</p>
          {(search || priceFilter !== "all") && (
            <button
              onClick={() => {
                setSearch("");
                setPriceFilter("all");
              }}
              className="text-[13px] text-[#37a39a] hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        /* Table */
        <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-[#ffffff1c]">
          <table className="w-full text-left">
            <thead className="bg-gray-50 dark:bg-[#1a2a4a]">
              <tr>
                {[
                  "Invoice ID",
                  "Course",
                  "Student",
                  "Amount",
                  "Type",
                  "Date",
                  "",
                ].map((col) => (
                  <th
                    key={col}
                    className="px-4 py-3 text-[12px] font-semibold font-Poppins text-gray-500 dark:text-gray-400 uppercase tracking-wide whitespace-nowrap"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((inv) => (
                <tr
                  key={inv.id}
                  className="border-t border-gray-100 dark:border-[#ffffff0f] hover:bg-gray-50 dark:hover:bg-[#1a2a4a] transition-colors"
                >
                  {/* Invoice ID */}
                  <td className="px-4 py-3 text-[12px] font-mono text-gray-500 dark:text-gray-400 whitespace-nowrap">
                    {fmtInvoiceId(inv.orderId)}
                  </td>

                  {/* Course */}
                  <td className="px-4 py-3 max-w-[180px]">
                    <p className="text-[13px] font-Poppins text-black dark:text-white line-clamp-2">
                      {inv.courseName}
                    </p>
                  </td>

                  {/* Student */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {inv.studentAvatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={inv.studentAvatar}
                          alt={inv.studentName}
                          className="w-7 h-7 rounded-full object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-7 h-7 rounded-full bg-[#37a39a] flex items-center justify-center text-white text-[11px] font-semibold shrink-0">
                          {inv.studentName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-[13px] font-Poppins text-black dark:text-white truncate max-w-[120px]">
                          {inv.studentName}
                        </p>
                        <p className="text-[11px] font-Poppins text-gray-400 truncate max-w-[120px]">
                          {inv.studentEmail}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Amount */}
                  <td className="px-4 py-3 text-[13px] font-semibold font-Poppins text-black dark:text-white whitespace-nowrap">
                    {inv.coursePrice === 0
                      ? "Free"
                      : "$" + inv.coursePrice.toFixed(2)}
                  </td>

                  {/* Type badge */}
                  <td className="px-4 py-3">
                    <StatusBadge price={inv.coursePrice} />
                  </td>

                  {/* Date */}
                  <td className="px-4 py-3 text-[13px] font-Poppins text-gray-500 dark:text-gray-400 whitespace-nowrap">
                    {inv.date}
                  </td>

                  {/* View button */}
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setSelectedInvoice(inv)}
                      className="px-3 py-1.5 rounded-lg bg-[#37a39a]/10 hover:bg-[#37a39a]/20 text-[#37a39a] text-[12px] font-semibold font-Poppins transition-colors whitespace-nowrap"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Invoice modal */}
      {selectedInvoice && (
        <InvoiceModal
          invoice={selectedInvoice}
          onClose={() => setSelectedInvoice(null)}
        />
      )}
    </div>
  );
};

export default InvoicesManager;
