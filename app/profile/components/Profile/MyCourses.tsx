"use client";

import { useLoadUserQuery } from "@/redux/features/api/apiSlice";
import { useGetAllCoursesQuery } from "@/redux/features/courses/coursesApi";
import Image from "next/image";
import Link from "next/link";
import { FC, useMemo, useState } from "react";
import { AiFillStar, AiOutlineStar } from "react-icons/ai";
import { BiSearch } from "react-icons/bi";
import { MdOutlineOndemandVideo, MdOutlinePlayCircle } from "react-icons/md";

// ─── Types ────────────────────────────────────────────────────────────────────

type CourseItem = {
  _id: string;
  name: string;
  price: number;
  estimatedPrice?: number;
  level: string;
  tags: string;
  ratings: number;
  purchased: number;
  thumbnail?: { url: string };
  courseData?: { title: string }[];
};

type UserCourse = { courseId: string };

// ─── Star rating ──────────────────────────────────────────────────────────────

const StarRating: FC<{ rating: number }> = ({ rating }) => (
  <span className="flex items-center gap-0.5">
    {Array.from({ length: 5 }).map((_, i) =>
      i < Math.floor(rating) ? (
        <AiFillStar key={i} size={12} className="text-amber-400" />
      ) : (
        <AiOutlineStar key={i} size={12} className="text-amber-400" />
      )
    )}
  </span>
);

// ─── Single enrolled course card ──────────────────────────────────────────────

const EnrolledCourseCard: FC<{ course: CourseItem }> = ({ course }) => (
  <Link href={`/course/${course._id}`} className="group block">
    <div className="bg-white dark:bg-[#1a2a4a] rounded-2xl border border-gray-200 dark:border-[#ffffff1c] overflow-hidden hover:shadow-lg hover:border-[#37a39a] dark:hover:border-[#37a39a] transition-all">
      {/* Thumbnail */}
      <div className="relative w-full aspect-video bg-gray-100 dark:bg-[#111c43] overflow-hidden">
        {course.thumbnail?.url ? (
          <Image
            src={course.thumbnail.url}
            alt={course.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-[32px] font-bold font-Josefin text-[#37a39a] opacity-30">
              {course.name.charAt(0)}
            </span>
          </div>
        )}
        {/* Play overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
          <MdOutlinePlayCircle
            size={48}
            className="text-white opacity-0 group-hover:opacity-90 transition-opacity drop-shadow-lg"
          />
        </div>
        {/* Enrolled badge */}
        <div className="absolute top-2 left-2">
          <span className="px-2 py-0.5 rounded-full bg-[#37a39a] text-white text-[10px] font-semibold font-Poppins">
            ✓ Enrolled
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-4">
        <h3 className="font-Poppins font-semibold text-[14px] text-black dark:text-white line-clamp-2 group-hover:text-[#37a39a] transition-colors leading-snug mb-2">
          {course.name}
        </h3>

        {/* Level + lessons */}
        <div className="flex items-center gap-2 flex-wrap mb-2">
          <span className="text-[11px] font-Poppins font-medium px-2 py-0.5 rounded-full bg-[#37a39a]/10 text-[#37a39a]">
            {course.level}
          </span>
          <span className="flex items-center gap-1 text-[11px] font-Poppins text-gray-400">
            <MdOutlineOndemandVideo size={12} />
            {course.courseData?.length ?? 0} lessons
          </span>
        </div>

        {/* Rating */}
        <div className="flex items-center gap-1.5 mb-3">
          <StarRating rating={course.ratings ?? 0} />
          <span className="text-[11px] font-Poppins text-gray-400">
            {(course.ratings ?? 0).toFixed(1)}
          </span>
        </div>

        {/* CTA */}
        <div className="flex items-center justify-between">
          <span className="font-Poppins text-[12px] text-gray-400">
            {course.purchased ?? 0} students
          </span>
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#37a39a] text-white text-[12px] font-semibold font-Poppins group-hover:bg-[#2d8a82] transition-colors">
            <MdOutlinePlayCircle size={14} />
            Continue
          </span>
        </div>
      </div>
    </div>
  </Link>
);

// ─── Empty state ──────────────────────────────────────────────────────────────

const EmptyState: FC = () => (
  <div className="flex flex-col items-center justify-center py-20 gap-5">
    <div className="w-20 h-20 rounded-full bg-[#37a39a]/10 flex items-center justify-center">
      <MdOutlineOndemandVideo size={36} className="text-[#37a39a]" />
    </div>
    <div className="text-center">
      <p className="font-Josefin font-bold text-[18px] text-black dark:text-white mb-2">
        No courses yet
      </p>
      <p className="font-Poppins text-[14px] text-gray-500 dark:text-gray-400 max-w-[300px]">
        You haven&apos;t enrolled in any courses yet. Browse our catalog to get started.
      </p>
    </div>
    <Link href="/courses">
      <button className="px-6 py-2.5 rounded-xl bg-[#37a39a] hover:bg-[#2d8a82] text-white font-semibold font-Poppins text-[14px] transition-colors">
        Browse Courses
      </button>
    </Link>
  </div>
);

// ─── Main component ───────────────────────────────────────────────────────────

type Props = {
  user: any;
};

const MyCourses: FC<Props> = ({ user: userProp }) => {
  const { data, isLoading: coursesLoading } = useGetAllCoursesQuery(undefined);
  // Always fetch fresh user data — the prop may be stale after enrollment
  const { data: userData, isLoading: userLoading } = useLoadUserQuery(undefined);
  const user = userData?.user ?? userProp;
  const isLoading = coursesLoading || userLoading;
  const [search, setSearch] = useState("");

  // Get the list of course IDs the user has enrolled in
  const enrolledIds: Set<string> = useMemo(() => {
    const ids = (user?.courses ?? []).map((c: UserCourse) => c.courseId);
    return new Set(ids);
  }, [user]);

  // Filter all courses to only enrolled ones
  const enrolledCourses: CourseItem[] = useMemo(() => {
    const all: CourseItem[] = data?.courses ?? [];
    return all.filter((c) => enrolledIds.has(c._id));
  }, [data, enrolledIds]);

  // Apply search filter
  const filtered = useMemo(() => {
    if (!search.trim()) return enrolledCourses;
    const q = search.toLowerCase();
    return enrolledCourses.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.tags?.toLowerCase().includes(q) ||
        c.level?.toLowerCase().includes(q)
    );
  }, [enrolledCourses, search]);

  return (
    <div className="w-full px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
        <div>
          <h2 className="font-Josefin font-bold text-[22px] text-black dark:text-white">
            My Courses
          </h2>
          <p className="font-Poppins text-[13px] text-gray-400 mt-0.5">
            {isLoading
              ? "Loading..."
              : `${enrolledCourses.length} course${enrolledCourses.length !== 1 ? "s" : ""} enrolled`}
          </p>
        </div>

        {/* Search */}
        {enrolledCourses.length > 0 && (
          <div className="flex items-center gap-2 bg-white dark:bg-[#1a2a4a] border border-gray-200 dark:border-[#ffffff1c] rounded-xl px-3 py-2 w-full 800px:w-[260px]">
            <BiSearch size={16} className="text-gray-400 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your courses..."
              className="flex-1 bg-transparent text-black dark:text-white placeholder-gray-400 font-Poppins text-[13px] outline-none"
            />
          </div>
        )}
      </div>

      {/* Loading skeleton */}
      {isLoading && (
        <div className="grid grid-cols-1 400px:grid-cols-2 1200px:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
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

      {/* Empty state */}
      {!isLoading && enrolledCourses.length === 0 && <EmptyState />}

      {/* No search results */}
      {!isLoading && enrolledCourses.length > 0 && filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <p className="font-Poppins font-semibold text-[15px] text-gray-500 dark:text-gray-400">
            No courses match &quot;{search}&quot;
          </p>
          <button
            onClick={() => setSearch("")}
            className="font-Poppins text-[13px] text-[#37a39a] hover:underline"
          >
            Clear search
          </button>
        </div>
      )}

      {/* Course grid */}
      {!isLoading && filtered.length > 0 && (
        <div className="grid grid-cols-1 400px:grid-cols-2 1200px:grid-cols-3 gap-5">
          {filtered.map((course) => (
            <EnrolledCourseCard key={course._id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyCourses;
