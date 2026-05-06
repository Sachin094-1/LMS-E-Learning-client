"use client";

import {
    useDeleteCourseMutation,
    useGetAllCoursesAdminQuery,
} from "@/redux/features/courses/coursesApi";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FC, useState } from "react";
import toast from "react-hot-toast";
import { AiOutlineDelete, AiOutlineEdit } from "react-icons/ai";
import { MdOutlineErrorOutline } from "react-icons/md";

type Course = {
  _id: string;
  name: string;
  price: number;
  estimatedPrice?: number;
  level: string;
  tags: string;
  ratings: number;
  purchased: number;
  createdAt: string;
  thumbnail?: { url: string };
};

const AllCourses: FC = () => {
  const router = useRouter();

  const { data, isLoading, isError, error, refetch } =
    useGetAllCoursesAdminQuery(undefined);
  const [deleteCourse] = useDeleteCourseMutation();
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const courses: Course[] = data?.courses ?? [];

  const handleDelete = async (id: string) => {
    setIsDeleting(true);
    try {
      await deleteCourse(id).unwrap();
      toast.success("Course deleted successfully");
      setConfirmId(null);
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "data" in err
          ? (err as { data?: { message?: string } }).data?.message
          : undefined;
      toast.error(message ?? "Failed to delete course");
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-[#37a39a] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }


  if (isError) {
    // Show the exact error so we can diagnose it
    const errMsg =
      error && typeof error === "object"
        ? "status" in error
          ? `HTTP ${(error as { status: number }).status} — ${JSON.stringify((error as { data?: unknown }).data)}`
          : JSON.stringify(error)
        : String(error);

    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3 px-6">
        <MdOutlineErrorOutline size={40} className="text-red-400" />
        <p className="text-[14px] font-Poppins text-red-400 text-center">
          Failed to load courses.
        </p>
        <p className="text-[12px] font-mono text-gray-400 text-center break-all max-w-lg">
          {errMsg}
        </p>
        <button
          onClick={() => refetch()}
          className="text-[13px] font-Poppins text-[#37a39a] hover:underline"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen pt-20 px-6 pb-8 bg-white dark:bg-[#111c43]">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-[22px] font-semibold font-Poppins text-black dark:text-white">
          Live Courses
        </h1>
        <button
          onClick={() => router.push("/admin/create-course")}
          className="flex items-center gap-1 px-4 py-2 rounded-lg bg-[#37a39a] hover:bg-[#2d8a82] text-white text-[13px] font-semibold font-Poppins transition-colors shrink-0"
        >
          + Add Course
        </button>
      </div>

      {courses.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-gray-400 font-Poppins">
          <p className="text-[16px]">No courses yet.</p>
          <p className="text-[13px] mt-1">
            Create your first course to get started.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-[#ffffff1c]">
          <table className="w-full text-left">
            <thead className="bg-gray-50 dark:bg-[#1a2a4a]">
              <tr>
                <th className="px-4 py-3 text-[13px] font-semibold font-Poppins text-gray-500 dark:text-gray-400">
                  Course
                </th>
                <th className="px-4 py-3 text-[13px] font-semibold font-Poppins text-gray-500 dark:text-gray-400">
                  Level
                </th>
                <th className="px-4 py-3 text-[13px] font-semibold font-Poppins text-gray-500 dark:text-gray-400">
                  Price
                </th>
                <th className="px-4 py-3 text-[13px] font-semibold font-Poppins text-gray-500 dark:text-gray-400">
                  Enrolled
                </th>
                <th className="px-4 py-3 text-[13px] font-semibold font-Poppins text-gray-500 dark:text-gray-400">
                  Rating
                </th>
                <th className="px-4 py-3 text-[13px] font-semibold font-Poppins text-gray-500 dark:text-gray-400">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr
                  key={course._id}
                  className="border-t border-gray-100 dark:border-[#ffffff1c] hover:bg-gray-50 dark:hover:bg-[#1a2a4a] transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {course.thumbnail?.url && (
                        <div className="relative w-12 h-8 shrink-0 rounded-md overflow-hidden">
                          <Image
                            src={course.thumbnail.url}
                            alt={course.name}
                            fill
                            className="object-cover"
                            sizes="48px"
                          />
                        </div>
                      )}
                      <div>
                        <p className="text-[13px] font-semibold font-Poppins text-black dark:text-white line-clamp-1">
                          {course.name}
                        </p>
                        <p className="text-[11px] text-gray-400 font-Poppins">
                          {course.tags}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[13px] font-Poppins text-gray-600 dark:text-gray-300">
                    {course.level}
                  </td>
                  <td className="px-4 py-3 text-[13px] font-Poppins text-black dark:text-white">
                    <span className="font-semibold">${course.price}</span>
                    {course.estimatedPrice && (
                      <span className="line-through text-gray-400 ml-2 text-[11px]">
                        ${course.estimatedPrice}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[13px] font-Poppins text-gray-600 dark:text-gray-300">
                    {course.purchased ?? 0}
                  </td>
                  <td className="px-4 py-3 text-[13px] font-Poppins text-gray-600 dark:text-gray-300">
                    ⭐ {course.ratings?.toFixed(1) ?? "0.0"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() =>
                          router.push(`/admin/edit-course/${course._id}`)
                        }
                        className="text-blue-500 hover:text-blue-700 transition-colors"
                        aria-label="Edit course"
                      >
                        <AiOutlineEdit size={18} />
                      </button>
                      <button
                        onClick={() => setConfirmId(course._id)}
                        className="text-red-400 hover:text-red-600 transition-colors"
                        aria-label="Delete course"
                      >
                        <AiOutlineDelete size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {confirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white dark:bg-[#111c43] rounded-xl p-6 w-[90%] max-w-sm shadow-xl">
            <h2 className="text-[16px] font-semibold font-Poppins text-black dark:text-white mb-2">
              Delete Course
            </h2>
            <p className="text-[13px] font-Poppins text-gray-500 dark:text-gray-400 mb-6">
              Are you sure you want to delete this course? This action cannot be
              undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmId(null)}
                disabled={isDeleting}
                className="px-5 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-[13px] font-Poppins text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1a2a4a] transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(confirmId)}
                disabled={isDeleting}
                className="px-5 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white text-[13px] font-Poppins transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllCourses;
