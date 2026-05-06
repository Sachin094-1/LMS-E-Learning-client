"use client";

import { useGetAllCoursesQuery } from "@/redux/features/courses/coursesApi";
import Link from "next/link";
import { FC, useState } from "react";
import { useSelector } from "react-redux";
import CourseCard, { CourseCardData } from "./CourseCard";

type RootState = { auth: { user: { _id: string } | null | string } };

// ─── Enroll modal ─────────────────────────────────────────────────────────────

type EnrollModalProps = {
  course: CourseCardData;
  isLoggedIn: boolean;
  onClose: () => void;
  onLogin: () => void;
};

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

      {/* Price summary */}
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

// ─── Main component ───────────────────────────────────────────────────────────

type Props = {
  /** Called when a guest clicks "Login to Continue" inside the enroll modal */
  onOpenLogin: () => void;
};

const Courses: FC<Props> = ({ onOpenLogin }) => {
  const { data, isLoading } = useGetAllCoursesQuery(undefined);
  const courses: CourseCardData[] = data?.courses ?? [];

  const { user } = useSelector((state: RootState) => state.auth);
  const isLoggedIn = !!user;

  const [selectedCourse, setSelectedCourse] = useState<CourseCardData | null>(
    null,
  );

  const handleEnroll = (course: CourseCardData) => setSelectedCourse(course);
  const handleClose = () => setSelectedCourse(null);
  const handleLogin = () => {
    handleClose();
    onOpenLogin();
  };

  if (isLoading || courses.length === 0) return null;

  return (
    <section className="w-full py-16 bg-white dark:bg-[#111c43]">
      <div className="w-[92%] mx-auto">
        {/* Section heading */}
        <div className="flex items-end justify-between mb-10">
          <div>
            <h2 className="font-Josefin font-bold text-[28px] 800px:text-[36px] text-black dark:text-white">
              Our{" "}
              <span className="text-[#37a39a]">Live Courses</span>
            </h2>
            <p className="font-Poppins text-[15px] text-gray-500 dark:text-gray-400 mt-2">
              {courses.length} course{courses.length !== 1 ? "s" : ""} available
              — start learning today
            </p>
          </div>
          <Link
            href="/courses"
            className="hidden 800px:inline-block font-Poppins text-[13px] text-[#37a39a] hover:underline shrink-0"
          >
            View all →
          </Link>
        </div>

        {/* Course grid */}
        <div className="grid grid-cols-1 400px:grid-cols-2 800px:grid-cols-3 1200px:grid-cols-4 gap-5">
          {courses.map((course) => (
            <CourseCard key={course._id} course={course} onEnroll={handleEnroll} />
          ))}
        </div>

        {/* Mobile "view all" */}
        <div className="mt-8 text-center 800px:hidden">
          <Link
            href="/courses"
            className="inline-block font-Poppins text-[14px] text-[#37a39a] hover:underline"
          >
            View all courses →
          </Link>
        </div>
      </div>

      {/* Enroll modal */}
      {selectedCourse && (
        <EnrollModal
          course={selectedCourse}
          isLoggedIn={isLoggedIn}
          onClose={handleClose}
          onLogin={handleLogin}
        />
      )}
    </section>
  );
};

export default Courses;
