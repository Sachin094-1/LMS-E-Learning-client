"use client";

import { useMounted } from "@/app/hooks/useMounted";
import { formatDate } from "@/app/utils/formatDate";
import {
  useDeleteUserMutation,
  useGetAllUsersQuery,
  useSendEmailNotificationMutation,
} from "@/redux/features/user/userApi";
import { Box, Button } from "@mui/material";
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { useTheme } from "next-themes";
import { useState } from "react";
import toast from "react-hot-toast";
import { AiOutlineDelete, AiOutlineMail } from "react-icons/ai";
import { MdOutlineErrorOutline } from "react-icons/md";
import Loader from "../../Loader/Loader";

type User = {
  _id: string;
  name: string;
  email: string;
  role: string;
  courses: { _id: string }[];
  createdAt: string;
};

type EmailTarget = { id: string; name: string; email: string };

const AllUsers = () => {
  const { theme } = useTheme();
  const mounted = useMounted();
  const isDark = mounted && theme === "dark";

  const { isLoading, data, error } = useGetAllUsersQuery(undefined);
  const [deleteUser] = useDeleteUserMutation();
  const [sendEmail, { isLoading: isSending }] = useSendEmailNotificationMutation();

  // Delete state
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Email compose state
  const [emailTarget, setEmailTarget] = useState<EmailTarget | null>(null);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const handleDelete = async (id: string) => {
    setIsDeleting(true);
    try {
      await deleteUser(id).unwrap();
      toast.success("User deleted successfully");
      setConfirmId(null);
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "data" in err
          ? (err as { data?: { message?: string } }).data?.message
          : undefined;
      toast.error(msg ?? "Failed to delete user");
    } finally {
      setIsDeleting(false);
    }
  };

  const openEmailModal = (user: EmailTarget) => {
    setEmailTarget(user);
    setSubject("");
    setMessage("");
  };

  const closeEmailModal = () => {
    setEmailTarget(null);
    setSubject("");
    setMessage("");
  };

  const handleSendEmail = async () => {
    if (!emailTarget) return;
    if (!subject.trim()) { toast.error("Subject is required"); return; }
    if (!message.trim()) { toast.error("Message is required"); return; }

    try {
      await sendEmail({ userId: emailTarget.id, subject, message }).unwrap();
      toast.success(`Email sent to ${emailTarget.email}`);
      closeEmailModal();
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "data" in err
          ? (err as { data?: { message?: string } }).data?.message
          : undefined;
      toast.error(msg ?? "Failed to send email");
    }
  };

  if (isLoading) return <Loader />;

  if (error) {
    const errMsg =
      error && typeof error === "object" && "data" in error
        ? (error as { data?: { message?: string } }).data?.message
        : "Failed to load users";
    return (
      <div className="w-full min-h-screen pt-24 px-6 bg-white dark:bg-[#111c43] flex flex-col items-center justify-center gap-3">
        <MdOutlineErrorOutline size={40} className="text-red-400" />
        <p className="text-[14px] font-Poppins text-red-400">{errMsg}</p>
      </div>
    );
  }

  const columns: GridColDef[] = [
    {
      field: "id",
      headerName: "ID",
      flex: 0.6,
      renderCell: (params: GridRenderCellParams) => (
        <span className="text-[12px] font-mono truncate" title={params.value as string}>
          {(params.value as string).slice(-8)}
        </span>
      ),
    },
    { field: "name", headerName: "Name", flex: 1 },
    { field: "email", headerName: "Email", flex: 1.2 },
    {
      field: "role",
      headerName: "Role",
      flex: 0.5,
      renderCell: (params: GridRenderCellParams) => (
        <span
          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold font-Poppins ${
            params.value === "admin"
              ? "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300"
              : "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
          }`}
        >
          {params.value as string}
        </span>
      ),
    },
    { field: "courses", headerName: "Courses", flex: 0.4 },
    { field: "created_at", headerName: "Joined At", flex: 0.6 },
    {
      field: "actions",
      headerName: "Actions",
      flex: 0.4,
      sortable: false,
      renderCell: (params: GridRenderCellParams) => (
        <div className="flex items-center gap-1 h-full">
          {/* Email button */}
          <Button
            onClick={() =>
              openEmailModal({
                id: params.row.id as string,
                name: params.row.name as string,
                email: params.row.email as string,
              })
            }
            aria-label="Send email"
            sx={{ minWidth: 0, p: "4px" }}
            title="Send email notification"
          >
            <AiOutlineMail size={18} className="text-[#37a39a]" />
          </Button>
          {/* Delete button */}
          <Button
            onClick={() => setConfirmId(params.row.id as string)}
            aria-label="Delete user"
            sx={{ minWidth: 0, p: "4px" }}
            title="Delete user"
          >
            <AiOutlineDelete size={18} className="text-red-400" />
          </Button>
        </div>
      ),
    },
  ];

  const rows = (data?.users ?? []).map((item: User) => ({
    id: item._id,
    name: item.name,
    email: item.email,
    role: item.role,
    courses: item.courses?.length ?? 0,
    created_at: formatDate(item.createdAt),
  }));

  return (
    <>
      {/* Page wrapper */}
      <div className="w-full min-h-screen pt-24 px-6 pb-8 bg-white dark:bg-[#111c43]">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-[22px] font-semibold font-Poppins text-black dark:text-white">
            All Users
          </h1>
          <span className="text-[13px] font-Poppins text-gray-400">
            {rows.length} user{rows.length !== 1 ? "s" : ""}
          </span>
        </div>

        <div className="rounded-xl overflow-hidden border border-gray-200 dark:border-[#ffffff1c]">
          <Box>
            <DataGrid
              rows={rows}
              columns={columns}
              autoHeight
              pageSizeOptions={[10, 25, 50]}
              initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
              disableRowSelectionOnClick
              sx={{
                border: "none",
                fontFamily: "Poppins, sans-serif",
                fontSize: "13px",
                backgroundColor: isDark ? "#111c43" : "#ffffff",
                "& .MuiDataGrid-columnHeaders": {
                  backgroundColor: isDark ? "#1a2a4a" : "#f5f7fa",
                  borderBottom: isDark ? "1px solid #ffffff1c" : "1px solid #e5e7eb",
                },
                "& .MuiDataGrid-columnHeaderTitle": {
                  color: isDark ? "#a0aec0" : "#6b7280",
                  fontWeight: 600,
                  fontSize: "12px",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                },
                "& .MuiDataGrid-columnSeparator": { display: "none" },
                "& .MuiDataGrid-row": {
                  backgroundColor: isDark ? "#111c43" : "#ffffff",
                  "&:hover": { backgroundColor: isDark ? "#1a2a4a" : "#f9fafb" },
                },
                "& .MuiDataGrid-cell": {
                  color: isDark ? "#e2e8f0" : "#111827",
                  borderBottom: isDark ? "1px solid #ffffff0f" : "1px solid #f3f4f6",
                  display: "flex",
                  alignItems: "center",
                  "&:focus, &:focus-within": { outline: "none" },
                },
                "& .MuiDataGrid-footerContainer": {
                  backgroundColor: isDark ? "#1a2a4a" : "#f5f7fa",
                  borderTop: isDark ? "1px solid #ffffff1c" : "1px solid #e5e7eb",
                },
                "& .MuiTablePagination-root": { color: isDark ? "#a0aec0" : "#6b7280" },
                "& .MuiTablePagination-selectIcon": { color: isDark ? "#a0aec0" : "#6b7280" },
                "& .MuiIconButton-root": {
                  color: isDark ? "#a0aec0" : "#6b7280",
                  "&.Mui-disabled": { color: isDark ? "#4a5568" : "#d1d5db" },
                },
                "& .MuiDataGrid-overlay": {
                  backgroundColor: isDark ? "#111c43" : "#ffffff",
                  color: isDark ? "#a0aec0" : "#6b7280",
                },
              }}
            />
          </Box>
        </div>
      </div>

      {/* ── Email compose modal ─────────────────────────────────────────── */}
      {emailTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#111c43] rounded-xl w-[90%] max-w-lg shadow-2xl border border-gray-100 dark:border-[#ffffff1c] overflow-hidden">
            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-[#ffffff1c] bg-gray-50 dark:bg-[#1a2a4a]">
              <div className="flex items-center gap-2">
                <AiOutlineMail size={18} className="text-[#37a39a]" />
                <h2 className="text-[15px] font-semibold font-Poppins text-black dark:text-white">
                  Send Email Notification
                </h2>
              </div>
              <button
                onClick={closeEmailModal}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-[20px] leading-none transition-colors"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            {/* Recipient info */}
            <div className="px-6 pt-4">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-[#37a39a]/10 border border-[#37a39a]/20">
                <div className="w-8 h-8 rounded-full bg-[#37a39a] flex items-center justify-center text-white text-[13px] font-semibold shrink-0">
                  {emailTarget.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold font-Poppins text-black dark:text-white truncate">
                    {emailTarget.name}
                  </p>
                  <p className="text-[12px] font-Poppins text-gray-500 dark:text-gray-400 truncate">
                    {emailTarget.email}
                  </p>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="px-6 py-4 space-y-4">
              {/* Subject */}
              <div>
                <label className="block text-[13px] font-semibold font-Poppins text-gray-600 dark:text-gray-300 mb-1">
                  Subject <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Important update about your account"
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#1a2a4a] text-black dark:text-white text-[13px] font-Poppins outline-none focus:border-[#37a39a] dark:focus:border-[#37a39a] transition-colors"
                />
              </div>

              {/* Message */}
              <div>
                <label className="block text-[13px] font-semibold font-Poppins text-gray-600 dark:text-gray-300 mb-1">
                  Message <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message here..."
                  rows={5}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#1a2a4a] text-black dark:text-white text-[13px] font-Poppins outline-none focus:border-[#37a39a] dark:focus:border-[#37a39a] transition-colors resize-none"
                />
                <p className="text-[11px] text-gray-400 font-Poppins mt-1 text-right">
                  {message.length} characters
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 px-6 pb-5">
              <button
                onClick={closeEmailModal}
                disabled={isSending}
                className="px-5 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-[13px] font-Poppins text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1a2a4a] transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSendEmail}
                disabled={isSending || !subject.trim() || !message.trim()}
                className="flex items-center gap-2 px-5 py-2 rounded-lg bg-[#37a39a] hover:bg-[#2d8a82] text-white text-[13px] font-semibold font-Poppins transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <AiOutlineMail size={15} />
                {isSending ? "Sending..." : "Send Email"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete confirmation modal ───────────────────────────────────── */}
      {confirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#111c43] rounded-xl p-6 w-[90%] max-w-sm shadow-2xl border border-gray-100 dark:border-[#ffffff1c]">
            <h2 className="text-[16px] font-semibold font-Poppins text-black dark:text-white mb-2">
              Delete User
            </h2>
            <p className="text-[13px] font-Poppins text-gray-500 dark:text-gray-400 mb-6">
              Are you sure you want to delete this user? This action cannot be undone.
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

export default AllUsers;
