"use client";

import { useMounted } from "@/app/hooks/useMounted";
import { formatDate } from "@/app/utils/formatDate";
import {
    useDeleteUserMutation,
    useGetAllUsersQuery,
    useUpdateUserRoleMutation,
} from "@/redux/features/user/userApi";
import { Box, Button } from "@mui/material";
import { DataGrid, GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { useTheme } from "next-themes";
import { useState } from "react";
import toast from "react-hot-toast";
import { AiOutlineDelete, AiOutlineUserAdd } from "react-icons/ai";
import { MdOutlineAdminPanelSettings, MdOutlineErrorOutline, MdOutlinePersonRemove } from "react-icons/md";
import Loader from "../../Loader/Loader";

type User = {
  _id: string;
  name: string;
  email: string;
  role: string;
  courses: { _id: string }[];
  createdAt: string;
};

type ConfirmAction =
  | { type: "promote"; id: string; name: string }
  | { type: "demote"; id: string; name: string }
  | { type: "delete"; id: string; name: string };

const ManageTeam = () => {
  const { theme } = useTheme();
  const mounted = useMounted();
  const isDark = mounted && theme === "dark";

  const { isLoading, data, error } = useGetAllUsersQuery(undefined);
  const [updateRole, { isLoading: isUpdating }] = useUpdateUserRoleMutation();
  const [deleteUser, { isLoading: isDeleting }] = useDeleteUserMutation();

  const [pendingAction, setPendingAction] = useState<ConfirmAction | null>(null);

  // Add new member state
  const [showAddModal, setShowAddModal] = useState(false);
  const [addEmail, setAddEmail] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const handleAddMember = async () => {
    const email = addEmail.trim().toLowerCase();
    if (!email) { toast.error("Please enter an email address"); return; }

    const allUsers: User[] = data?.users ?? [];
    const match = allUsers.find((u) => u.email.toLowerCase() === email);

    if (!match) {
      toast.error("No user found with that email address");
      return;
    }
    if (match.role === "admin") {
      toast.error(`${match.name} is already an admin`);
      return;
    }

    setIsAdding(true);
    try {
      await updateRole({ id: match._id, role: "admin" }).unwrap();
      toast.success(`${match.name} has been added to the team as Admin`);
      setShowAddModal(false);
      setAddEmail("");
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "data" in err
          ? (err as { data?: { message?: string } }).data?.message
          : undefined;
      toast.error(msg ?? "Failed to add member");
    } finally {
      setIsAdding(false);
    }
  };

  const handleConfirm = async () => {
    if (!pendingAction) return;
    try {
      if (pendingAction.type === "delete") {
        await deleteUser(pendingAction.id).unwrap();
        toast.success(`${pendingAction.name} removed from the system`);
      } else {
        const newRole = pendingAction.type === "promote" ? "admin" : "user";
        await updateRole({ id: pendingAction.id, role: newRole }).unwrap();
        toast.success(
          pendingAction.type === "promote"
            ? `${pendingAction.name} promoted to Admin`
            : `${pendingAction.name} demoted to User`
        );
      }
      setPendingAction(null);
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "data" in err
          ? (err as { data?: { message?: string } }).data?.message
          : undefined;
      toast.error(msg ?? "Action failed");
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

  const allUsers: User[] = data?.users ?? [];
  const admins = allUsers.filter((u) => u.role === "admin");
  const users = allUsers.filter((u) => u.role !== "admin");

  // DataGrid sx shared between both grids
  const gridSx = {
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
      textTransform: "uppercase" as const,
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
  };

  // Columns for the Admins table
  const adminColumns: GridColDef[] = [
    {
      field: "id",
      headerName: "ID",
      flex: 0.5,
      renderCell: (p: GridRenderCellParams) => (
        <span className="text-[12px] font-mono truncate" title={p.value as string}>
          {(p.value as string).slice(-8)}
        </span>
      ),
    },
    { field: "name", headerName: "Name", flex: 1 },
    { field: "email", headerName: "Email", flex: 1.2 },
    { field: "joined", headerName: "Joined At", flex: 0.6 },
    {
      field: "actions",
      headerName: "Actions",
      flex: 0.5,
      sortable: false,
      renderCell: (p: GridRenderCellParams) => (
        <div className="flex items-center gap-1 h-full">
          <Button
            onClick={() =>
              setPendingAction({ type: "demote", id: p.row.id as string, name: p.row.name as string })
            }
            aria-label="Demote to user"
            title="Demote to User"
            sx={{ minWidth: 0, p: "4px" }}
          >
            <MdOutlinePersonRemove size={18} className="text-orange-400" />
          </Button>
          <Button
            onClick={() =>
              setPendingAction({ type: "delete", id: p.row.id as string, name: p.row.name as string })
            }
            aria-label="Delete admin"
            title="Delete"
            sx={{ minWidth: 0, p: "4px" }}
          >
            <AiOutlineDelete size={18} className="text-red-400" />
          </Button>
        </div>
      ),
    },
  ];

  // Columns for the Users table
  const userColumns: GridColDef[] = [
    {
      field: "id",
      headerName: "ID",
      flex: 0.5,
      renderCell: (p: GridRenderCellParams) => (
        <span className="text-[12px] font-mono truncate" title={p.value as string}>
          {(p.value as string).slice(-8)}
        </span>
      ),
    },
    { field: "name", headerName: "Name", flex: 1 },
    { field: "email", headerName: "Email", flex: 1.2 },
    { field: "courses", headerName: "Courses", flex: 0.4 },
    { field: "joined", headerName: "Joined At", flex: 0.6 },
    {
      field: "actions",
      headerName: "Actions",
      flex: 0.5,
      sortable: false,
      renderCell: (p: GridRenderCellParams) => (
        <div className="flex items-center gap-1 h-full">
          <Button
            onClick={() =>
              setPendingAction({ type: "promote", id: p.row.id as string, name: p.row.name as string })
            }
            aria-label="Promote to admin"
            title="Promote to Admin"
            sx={{ minWidth: 0, p: "4px" }}
          >
            <MdOutlineAdminPanelSettings size={18} className="text-[#37a39a]" />
          </Button>
          <Button
            onClick={() =>
              setPendingAction({ type: "delete", id: p.row.id as string, name: p.row.name as string })
            }
            aria-label="Delete user"
            title="Delete"
            sx={{ minWidth: 0, p: "4px" }}
          >
            <AiOutlineDelete size={18} className="text-red-400" />
          </Button>
        </div>
      ),
    },
  ];

  const toRow = (u: User) => ({
    id: u._id,
    name: u.name,
    email: u.email,
    courses: u.courses?.length ?? 0,
    joined: formatDate(u.createdAt),
  });

  const adminRows = admins.map(toRow);
  const userRows = users.map(toRow);

  // Confirm modal config
  const confirmConfig = pendingAction
    ? {
        promote: {
          title: "Promote to Admin",
          body: `Grant admin privileges to ${pendingAction.name}? They will have full access to the admin dashboard.`,
          btnLabel: "Promote",
          btnClass: "bg-[#37a39a] hover:bg-[#2d8a82]",
        },
        demote: {
          title: "Demote to User",
          body: `Remove admin privileges from ${pendingAction.name}? They will lose access to the admin dashboard.`,
          btnLabel: "Demote",
          btnClass: "bg-orange-500 hover:bg-orange-600",
        },
        delete: {
          title: "Delete Account",
          body: `Permanently delete ${pendingAction.name}'s account? This action cannot be undone.`,
          btnLabel: "Delete",
          btnClass: "bg-red-500 hover:bg-red-600",
        },
      }[pendingAction.type]
    : null;

  const isActionLoading = isUpdating || isDeleting;

  return (
    <>
      <div className="w-full min-h-screen pt-24 px-6 pb-8 bg-white dark:bg-[#111c43]">
        {/* Page header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-[22px] font-semibold font-Poppins text-black dark:text-white">
              Manage Team
            </h1>
            <p className="text-[13px] font-Poppins text-gray-400 mt-0.5">
              Promote users to admin or manage existing team members
            </p>
          </div>
          {/* Stats + Add button */}
          <div className="flex items-center gap-4">
            <div className="px-4 py-2 rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800/40 text-center">
              <p className="text-[20px] font-bold font-Poppins text-purple-600 dark:text-purple-400">
                {admins.length}
              </p>
              <p className="text-[11px] font-Poppins text-purple-500 dark:text-purple-400">Admins</p>
            </div>
            <div className="px-4 py-2 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800/40 text-center">
              <p className="text-[20px] font-bold font-Poppins text-green-600 dark:text-green-400">
                {users.length}
              </p>
              <p className="text-[11px] font-Poppins text-green-500 dark:text-green-400">Users</p>
            </div>
            <button
              onClick={() => { setShowAddModal(true); setAddEmail(""); }}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#37a39a] hover:bg-[#2d8a82] text-white text-[13px] font-semibold font-Poppins transition-colors shrink-0"
            >
              <AiOutlineUserAdd size={17} />
              Add New Member
            </button>
          </div>
        </div>

        {/* ── Admin members table ─────────────────────────────────────── */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full bg-purple-500" />
            <h2 className="text-[15px] font-semibold font-Poppins text-black dark:text-white">
              Admin Members
            </h2>
            <span className="ml-1 px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 text-[11px] font-semibold font-Poppins">
              {admins.length}
            </span>
          </div>
          <div className="rounded-xl overflow-hidden border border-gray-200 dark:border-[#ffffff1c]">
            <Box>
              <DataGrid
                rows={adminRows}
                columns={adminColumns}
                autoHeight
                pageSizeOptions={[5, 10, 25]}
                initialState={{ pagination: { paginationModel: { pageSize: 5 } } }}
                disableRowSelectionOnClick
                sx={gridSx}
              />
            </Box>
          </div>
        </div>

        {/* ── All users table ─────────────────────────────────────────── */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full bg-green-500" />
            <h2 className="text-[15px] font-semibold font-Poppins text-black dark:text-white">
              All Users
            </h2>
            <span className="ml-1 px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 text-[11px] font-semibold font-Poppins">
              {users.length}
            </span>
            <span className="ml-2 text-[12px] font-Poppins text-gray-400">
              Click <MdOutlineAdminPanelSettings className="inline text-[#37a39a]" size={14} /> to promote a user to admin
            </span>
          </div>
          <div className="rounded-xl overflow-hidden border border-gray-200 dark:border-[#ffffff1c]">
            <Box>
              <DataGrid
                rows={userRows}
                columns={userColumns}
                autoHeight
                pageSizeOptions={[10, 25, 50]}
                initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                disableRowSelectionOnClick
                sx={gridSx}
              />
            </Box>
          </div>
        </div>
      </div>

      {/* ── Add new member modal ────────────────────────────────────────── */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#111c43] rounded-xl w-[90%] max-w-md shadow-2xl border border-gray-100 dark:border-[#ffffff1c] overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-[#ffffff1c] bg-gray-50 dark:bg-[#1a2a4a]">
              <div className="flex items-center gap-2">
                <AiOutlineUserAdd size={18} className="text-[#37a39a]" />
                <h2 className="text-[15px] font-semibold font-Poppins text-black dark:text-white">
                  Add New Team Member
                </h2>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-[20px] leading-none transition-colors"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            {/* Body */}
            <div className="px-6 py-5">
              <p className="text-[13px] font-Poppins text-gray-500 dark:text-gray-400 mb-4">
                Enter the email address of an existing user to grant them admin access.
              </p>

              <label className="block text-[13px] font-semibold font-Poppins text-gray-600 dark:text-gray-300 mb-1">
                User Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={addEmail}
                onChange={(e) => setAddEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddMember()}
                placeholder="e.g. john@example.com"
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#1a2a4a] text-black dark:text-white text-[13px] font-Poppins outline-none focus:border-[#37a39a] dark:focus:border-[#37a39a] transition-colors"
                autoFocus
              />

              {/* Live match preview */}
              {addEmail.trim() && (() => {
                const match = (data?.users ?? []).find(
                  (u: User) => u.email.toLowerCase() === addEmail.trim().toLowerCase()
                );
                if (!match) return (
                  <p className="text-[12px] font-Poppins text-red-400 mt-2">
                    No user found with this email
                  </p>
                );
                if (match.role === "admin") return (
                  <p className="text-[12px] font-Poppins text-orange-400 mt-2">
                    {match.name} is already an admin
                  </p>
                );
                return (
                  <div className="flex items-center gap-2 mt-2 p-2 rounded-lg bg-[#37a39a]/10 border border-[#37a39a]/20">
                    <div className="w-7 h-7 rounded-full bg-[#37a39a] flex items-center justify-center text-white text-[12px] font-semibold shrink-0">
                      {match.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-[12px] font-semibold font-Poppins text-black dark:text-white">
                        {match.name}
                      </p>
                      <p className="text-[11px] font-Poppins text-gray-400">{match.email}</p>
                    </div>
                    <span className="ml-auto px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 text-[10px] font-semibold font-Poppins">
                      Will be promoted
                    </span>
                  </div>
                );
              })()}
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 px-6 pb-5">
              <button
                onClick={() => setShowAddModal(false)}
                disabled={isAdding}
                className="px-5 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-[13px] font-Poppins text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1a2a4a] transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAddMember}
                disabled={isAdding || !addEmail.trim()}
                className="flex items-center gap-2 px-5 py-2 rounded-lg bg-[#37a39a] hover:bg-[#2d8a82] text-white text-[13px] font-semibold font-Poppins transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <AiOutlineUserAdd size={15} />
                {isAdding ? "Adding..." : "Add Member"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Confirm action modal ────────────────────────────────────────── */}
      {pendingAction && confirmConfig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#111c43] rounded-xl p-6 w-[90%] max-w-sm shadow-2xl border border-gray-100 dark:border-[#ffffff1c]">
            <h2 className="text-[16px] font-semibold font-Poppins text-black dark:text-white mb-2">
              {confirmConfig.title}
            </h2>
            <p className="text-[13px] font-Poppins text-gray-500 dark:text-gray-400 mb-6">
              {confirmConfig.body}
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setPendingAction(null)}
                disabled={isActionLoading}
                className="px-5 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-[13px] font-Poppins text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1a2a4a] transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                disabled={isActionLoading}
                className={`px-5 py-2 rounded-lg text-white text-[13px] font-Poppins transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${confirmConfig.btnClass}`}
              >
                {isActionLoading ? "Please wait..." : confirmConfig.btnLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ManageTeam;
