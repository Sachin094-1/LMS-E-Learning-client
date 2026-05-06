"use client";

import { useMounted } from "@/app/hooks/useMounted";
import { formatDate } from "@/app/utils/formatDate";
import {
  useDeleteCourseMutation,
  useGetAllCoursesAdminQuery,
} from "@/redux/features/courses/coursesApi";
import { Box, Button } from "@mui/material";
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { useTheme } from "next-themes";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { AiOutlineDelete, AiOutlineEdit } from "react-icons/ai";
import { MdOutlineErrorOutline } from "react-icons/md";
import Loader from "../../Loader/Loader";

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

const AllCourses = () => {
  const router = useRouter();
  const { theme } = useTheme();
  const mounted = useMounted();
  const isDark = mounted && theme === "dark";

  const { data, isLoading, isError, error, refetch } =
    useGetAllCoursesAdminQuery(undefined);
  const [deleteCourse] = useDeleteCourseMutation();
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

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

  if (isLoading) return <Loader />;

  if (isError) {
    const errMsg =
      error && typeof error === "object"
        ? "status" in error
          ? `HTTP ${(error as { status: number }).status} — ${JSON.stringify(
              (error as { data?: unknown }).data
            )}`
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

  const courses: Course[] = data?.courses ?? [];

  const columns: GridColDef[] = [
    {
      field: "thumbnail",
      headerName: "Thumbnail",
      flex: 0.4,
      sortable: false,
      renderCell: (params: GridRenderCellParams) =>
        params.value ? (
          <div className="relative w-12 h-8 rounded-md overflow-hidden my-auto">
            <Image
              src={params.value as string}
              alt="thumbnail"
              fill
              className="object-cover"
              sizes="48px"
            />
          </div>
        ) : (
          <div className="w-12 h-8 rounded-md bg-gray-200 dark:bg-gray-700 my-auto" />
        ),
    },
    { field: "name", headerName: "Course Name", flex: 1.2 },
    { field: "level", headerName: "Level", flex: 0.5 },
    { field: "price", headerName: "Price", flex: 0.4 },
    { field: "purchased", headerName: "Enrolled", flex: 0.4 },
    { field: "ratings", headerName: "Rating", flex: 0.4 },
    { field: "created_at", headerName: "Created At", flex: 0.6 },
    {
      field: "actions",
      headerName: "Actions",
      flex: 0.4,
      sortable: false,
      renderCell: (params: GridRenderCellParams) => (
        <div className="flex items-center gap-1 h-full">
          <Button
            onClick={() => router.push(`/admin/edit-course/${params.row.id}`)}
            aria-label="Edit course"
            sx={{ minWidth: 0, p: "4px" }}
          >
            <AiOutlineEdit
              size={18}
              className="text-blue-500 hover:text-blue-700"
            />
          </Button>
          <Button
            onClick={() => setConfirmId(params.row.id as string)}
            aria-label="Delete course"
            sx={{ minWidth: 0, p: "4px" }}
          >
            <AiOutlineDelete
              size={18}
              className="text-red-400 hover:text-red-600"
            />
          </Button>
        </div>
      ),
    },
  ];

  const rows = courses.map((course) => ({
    id: course._id,
    thumbnail: course.thumbnail?.url ?? "",
    name: course.name,
    level: course.level,
    price: `$${course.price}${course.estimatedPrice ? ` (was $${course.estimatedPrice})` : ""}`,
    purchased: course.purchased ?? 0,
    ratings: `⭐ ${course.ratings?.toFixed(1) ?? "0.0"}`,
    created_at: formatDate(course.createdAt),
  }));

  return (
    <>
      <Box sx={{ m: "20px" }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-[22px] font-semibold font-Poppins text-black dark:text-white">
            All Courses
          </h1>
          <button
            onClick={() => router.push("/admin/create-course")}
            className="flex items-center gap-1 px-4 py-2 rounded-lg bg-[#37a39a] hover:bg-[#2d8a82] text-white text-[13px] font-semibold font-Poppins transition-colors shrink-0"
          >
            + Add Course
          </button>
        </div>

        <DataGrid
          rows={rows}
          columns={columns}
          autoHeight
          rowHeight={56}
          sx={{
            "& .MuiDataGrid-root": { border: "none" },
            "& .MuiDataGrid-cell": {
              borderBottom: isDark ? "1px solid #ffffff1c" : "1px solid #f0f0f0",
              display: "flex",
              alignItems: "center",
            },
            "& .MuiDataGrid-columnHeaders": {
              backgroundColor: isDark ? "#1a2a4a" : "#f5f5f5",
              borderBottom: "none",
            },
            "& .MuiDataGrid-footerContainer": {
              borderTop: "none",
              backgroundColor: isDark ? "#1a2a4a" : "#f5f5f5",
            },
            "& .MuiDataGrid-row": {
              color: isDark ? "#fff" : "#000",
            },
          }}
        />
      </Box>

      {/* Delete confirmation modal */}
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
    </>
  );
};

export default AllCourses;
