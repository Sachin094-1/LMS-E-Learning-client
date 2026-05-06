"use client";

import { useGetAllCoursesQuery } from "@/redux/features/courses/coursesApi";
import { useGetLayoutQuery } from "@/redux/features/layout/layoutApi";
import Link from "next/link";
import { FC, useEffect, useMemo, useState } from "react";
import { AiOutlineSearch } from "react-icons/ai";
import { BiFilterAlt } from "react-icons/bi";
import { MdOutlineClose } from "react-icons/md";
import { useSelector } from "react-redux";
import CourseCard, { CourseCardData } from "./CourseCard";

// ─── Types ────────────────────────────────────────────────────────────────────

type RootState = { auth: { user: { _id: string } | null | string } };

type EnrollModalProps = {
  course: CourseCardData;
  isLoggedIn: boolean;
  onClose: () => void;
  onLogin: () => void;
};

type CategoryItem = { _id: string; title: string };

// ─── Enroll modal (reused from homepage) ─────────────────────────────────────

const EnrollModal: FC<EnrollModalProps> = ({
  course,
  isLoggedIn,
  onClose,
  onLogin,
}) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
    onClick={(e) => e.target === e.currentTarget && onClose()}
  >
    <div className="bg-white dark:bg-[#111c43] rounded-2xl p-6 w-full max-w-sm shadow-2xl">
      <h2 className="text-[17px] font-semibold font-Poppins text-black dark:text-white mb-1">
        {course.price === 0 ? "Enroll for Free" : "Purchase Course"}
      </h2>
      <p className="text-[13px] font-Poppins text-gray-500 dark:text-gray-400 mb-5 line-clamp-2">
        {course.name}
      </p>

      <div className="flex items-center justify-between mb-6 px-4 py-3 rounded-xl bg-gray-50 dark:bg-[#1a2a4a] border border-gray-200 dark:border-[#ffffff1c]">
        <span className="text-[13px] font-Poppins text-gray-500 dark:text-gray-400">
          Total
        </span>
        <div className="flex items-baseline gap-2">
          <span className="text-[18px] font-bold font-Poppins text-black dark:text-white">
            {course.price === 0 ? "Free" : `$${course.price}`}
          </span>
          {course.estimatedPrice && course.estimatedPrice > course.price && (
            <span className="text-[12px] font-Poppins text-gray-400 line-through">
              ${course.estimatedPrice}
            </span>
          )}
        </div>
      </div>

      {isLoggedIn ? (
        <Link href={`/course/${course._id}`}>
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-[#37a39a] hover:bg-[#2d8a82] text-white font-semibold font-Poppins text-[14px] transition-colors"
          >
            {course.price === 0 ? "Enroll Now" : "Proceed to Payment"}
          </button>
        </Link>
      ) : (
        <div className="space-y-3">
          <p className="text-[13px] font-Poppins text-center text-gray-500 dark:text-gray-400">
            You need to be logged in to enroll
          </p>
          <button
            onClick={onLogin}
            className="w-full py-2.5 rounded-xl bg-[#37a39a] hover:bg-[#2d8a82] text-white font-semibold font-Poppins text-[14px] transition-colors"
          >
            Login to Continue
          </button>
        </div>
      )}

      <button
        onClick={onClose}
        className="mt-3 w-full py-2 rounded-xl border border-gray-200 dark:border-[#ffffff1c] text-[13px] font-Poppins text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#1a2a4a] transition-colors"
      >
        Cancel
      </button>
    </div>
  </div>
);

// ─── Filter pill ──────────────────────────────────────────────────────────────

const Pill: FC<{
  label: string;
  active: boolean;
  onClick: () => void;
}> = ({ label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`px-3 py-1.5 rounded-full text-[12px] font-Poppins font-medium transition-colors whitespace-nowrap ${
      active
        ? "bg-[#37a39a] text-white"
        : "bg-gray-100 dark:bg-[#1a2a4a] text-gray-600 dark:text-gray-300 hover:bg-[#37a39a]/10 hover:text-[#37a39a]"
    }`}
  >
    {label}
  </button>
);

// ─── Sort options ─────────────────────────────────────────────────────────────

type SortKey = "newest" | "popular" | "price-asc" | "price-desc" | "rating";

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "newest", label: "Newest" },
  { key: "popular", label: "Most Popular" },
  { key: "rating", label: "Top Rated" },
  { key: "price-asc", label: "Price: Low → High" },
  { key: "price-desc", label: "Price: High → Low" },
];

const LEVELS = ["All", "Beginner", "Intermediate", "Advanced"];

// ─── Main component ───────────────────────────────────────────────────────────

type Props = {
  /** Pre-selected category from URL query param */
  initialCategory?: string;
  onOpenLogin: () => void;
};

const CoursesPage: FC<Props> = ({ initialCategory = "", onOpenLogin }) => {
  const { data, isLoading } = useGetAllCoursesQuery(undefined);
  const { data: layoutData } = useGetLayoutQuery("Categories");

  const allCourses: CourseCardData[] = data?.courses ?? [];
  const categories: CategoryItem[] =
    (layoutData?.layout as { categories?: CategoryItem[] } | null)
      ?.categories ?? [];

  const { user } = useSelector((state: RootState) => state.auth);
  const isLoggedIn = !!user;

  // ── Filter state ──
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [level, setLevel] = useState("All");
  const [sort, setSort] = useState<SortKey>("newest");
  const [priceFilter, setPriceFilter] = useState<"all" | "free" | "paid">(
    "all",
  );
  const [selectedCourse, setSelectedCourse] = useState<CourseCardData | null>(
    null,
  );
  const [showFilters, setShowFilters] = useState(false);

  // Sync initialCategory when it changes (e.g. from URL)
  useEffect(() => {
    if (initialCategory) setCategory(initialCategory);
  }, [initialCategory]);

  // ── Filtered + sorted courses ──
  const filtered = useMemo(() => {
    let list = [...allCourses];

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.tags?.toLowerCase().includes(q),
      );
    }

    if (category) {
      list = list.filter((c) =>
        c.tags?.toLowerCase().includes(category.toLowerCase()),
      );
    }

    if (level !== "All") {
      list = list.filter((c) => c.level === level);
    }

    if (priceFilter === "free") list = list.filter((c) => c.price === 0);
    if (priceFilter === "paid") list = list.filter((c) => c.price > 0);

    switch (sort) {
      case "popular":
        list.sort((a, b) => (b.purchased ?? 0) - (a.purchased ?? 0));
        break;
      case "rating":
        list.sort((a, b) => (b.ratings ?? 0) - (a.ratings ?? 0));
        break;
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      // newest: keep server order (already sorted by createdAt desc)
    }

    return list;
  }, [allCourses, search, category, level, sort, priceFilter]);

  const hasActiveFilters =
    !!search || !!category || level !== "All" || priceFilter !== "all";

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setLevel("All");
    setPriceFilter("all");
  };

  return (
    <div className="w-full min-h-screen bg-white dark:bg-[#111c43]">
      {/* ── Hero banner ── */}
      <div className="w-full bg-linear-to-br from-[#37a39a]/10 to-transparent dark:from-[#37a39a]/5 border-b border-gray-100 dark:border-[#ffffff0f] py-14">
        <div className="w-[92%] mx-auto">
          <h1 className="font-Josefin font-bold text-[32px] 800px:text-[44px] text-black dark:text-white mb-3">
            Explore All{" "}
            <span className="text-[#37a39a]">Courses</span>
          </h1>
          <p className="font-Poppins text-[15px] text-gray-500 dark:text-gray-400 mb-7 max-w-[520px]">
            {isLoading
              ? "Loading courses…"
              : `${allCourses.length} course${allCourses.length !== 1 ? "s" : ""} available — find the right one for you`}
          </p>

          {/* Search bar */}
          <div className="flex items-center bg-white dark:bg-[#1a2a4a] border border-gray-200 dark:border-[#ffffff1c] rounded-xl shadow-sm overflow-hidden max-w-[560px]">
            <AiOutlineSearch
              size={20}
              className="ml-4 text-gray-400 shrink-0"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses by name or tag…"
              className="flex-1 px-3 py-3 bg-transparent text-black dark:text-white placeholder-gray-400 font-Poppins text-[14px] outline-none"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="mr-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <MdOutlineClose size={18} />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="w-[92%] mx-auto py-8">
        {/* ── Filter bar ── */}
        <div className="flex items-center justify-between mb-5 gap-3 flex-wrap">
          {/* Category pills */}
          <div className="flex items-center gap-2 flex-wrap">
            <Pill
              label="All Categories"
              active={!category}
              onClick={() => setCategory("")}
            />
            {categories.map((cat) => (
              <Pill
                key={cat._id}
                label={cat.title}
                active={category === cat.title}
                onClick={() =>
                  setCategory(category === cat.title ? "" : cat.title)
                }
              />
            ))}
          </div>

          {/* Filter toggle (mobile) + sort */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowFilters((v) => !v)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-[#ffffff1c] text-[12px] font-Poppins text-gray-600 dark:text-gray-300 hover:border-[#37a39a] hover:text-[#37a39a] transition-colors"
            >
              <BiFilterAlt size={14} />
              Filters
              {hasActiveFilters && (
                <span className="w-4 h-4 rounded-full bg-[#37a39a] text-white text-[10px] flex items-center justify-center font-bold">
                  !
                </span>
              )}
            </button>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-[#ffffff1c] bg-white dark:bg-[#1a2a4a] text-[12px] font-Poppins text-gray-600 dark:text-gray-300 outline-none cursor-pointer hover:border-[#37a39a] transition-colors"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.key} value={o.key}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* ── Expanded filters panel ── */}
        {showFilters && (
          <div className="mb-5 p-4 rounded-xl border border-gray-200 dark:border-[#ffffff1c] bg-gray-50 dark:bg-[#1a2a4a] flex flex-wrap gap-6">
            {/* Level */}
            <div>
              <p className="text-[11px] font-semibold font-Poppins text-gray-400 uppercase tracking-wider mb-2">
                Level
              </p>
              <div className="flex gap-2 flex-wrap">
                {LEVELS.map((l) => (
                  <Pill
                    key={l}
                    label={l}
                    active={level === l}
                    onClick={() => setLevel(l)}
                  />
                ))}
              </div>
            </div>

            {/* Price */}
            <div>
              <p className="text-[11px] font-semibold font-Poppins text-gray-400 uppercase tracking-wider mb-2">
                Price
              </p>
              <div className="flex gap-2">
                {(["all", "free", "paid"] as const).map((p) => (
                  <Pill
                    key={p}
                    label={p === "all" ? "All" : p === "free" ? "Free" : "Paid"}
                    active={priceFilter === p}
                    onClick={() => setPriceFilter(p)}
                  />
                ))}
              </div>
            </div>

            {hasActiveFilters && (
              <div className="flex items-end">
                <button
                  onClick={clearFilters}
                  className="text-[12px] font-Poppins text-red-400 hover:underline"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        )}

        {/* ── Results count ── */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-[13px] font-Poppins text-gray-500 dark:text-gray-400">
            {isLoading ? (
              "Loading…"
            ) : (
              <>
                Showing{" "}
                <span className="font-semibold text-black dark:text-white">
                  {filtered.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-black dark:text-white">
                  {allCourses.length}
                </span>{" "}
                course{allCourses.length !== 1 ? "s" : ""}
              </>
            )}
          </p>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-[12px] font-Poppins text-[#37a39a] hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* ── Loading skeleton ── */}
        {isLoading && (
          <div className="grid grid-cols-1 400px:grid-cols-2 800px:grid-cols-3 1200px:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="rounded-2xl border border-gray-200 dark:border-[#ffffff1c] bg-white dark:bg-[#1a2a4a] overflow-hidden animate-pulse"
              >
                <div className="aspect-video bg-gray-200 dark:bg-[#111c43]" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-gray-200 dark:bg-[#111c43] rounded w-3/4" />
                  <div className="h-3 bg-gray-200 dark:bg-[#111c43] rounded w-1/2" />
                  <div className="h-3 bg-gray-200 dark:bg-[#111c43] rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Empty state ── */}
        {!isLoading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-[#1a2a4a] flex items-center justify-center">
              <AiOutlineSearch size={28} className="text-gray-400" />
            </div>
            <p className="font-Poppins font-semibold text-[16px] text-gray-500 dark:text-gray-400">
              No courses found
            </p>
            <p className="font-Poppins text-[13px] text-gray-400">
              Try adjusting your search or filters
            </p>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="mt-2 px-5 py-2 rounded-lg bg-[#37a39a] text-white text-[13px] font-Poppins font-semibold hover:bg-[#2d8a82] transition-colors"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}

        {/* ── Course grid ── */}
        {!isLoading && filtered.length > 0 && (
          <div className="grid grid-cols-1 400px:grid-cols-2 800px:grid-cols-3 1200px:grid-cols-4 gap-5">
            {filtered.map((course) => (
              <CourseCard
                key={course._id}
                course={course}
                onEnroll={setSelectedCourse}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Enroll modal ── */}
      {selectedCourse && (
        <EnrollModal
          course={selectedCourse}
          isLoggedIn={isLoggedIn}
          onClose={() => setSelectedCourse(null)}
          onLogin={() => {
            setSelectedCourse(null);
            onOpenLogin();
          }}
        />
      )}
    </div>
  );
};

export default CoursesPage;
