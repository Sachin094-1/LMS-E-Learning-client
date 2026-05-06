"use client";

import { useMounted } from "@/app/hooks/useMounted";
import {
    useCreateLayoutMutation,
    useEditLayoutMutation,
    useGetLayoutQuery,
} from "@/redux/features/layout/layoutApi";
import React, { useEffect } from "react";
import toast from "react-hot-toast";
import { AiOutlineDelete, AiOutlinePlus, AiOutlineSave } from "react-icons/ai";
import { MdOutlineCategory, MdOutlineErrorOutline } from "react-icons/md";
import Loader from "../../Loader/Loader";

// ─── Types ────────────────────────────────────────────────────────────────────

type CategoryItem = {
  _id?: string;
  title: string;
};

type CategoriesLayout = {
  _id: string;
  type: "Categories";
  categories: CategoryItem[];
};

// ─── Reducer ─────────────────────────────────────────────────────────────────

type EditorState = {
  items: CategoryItem[];
  isDirty: boolean;
};

type EditorAction =
  | { type: "INIT"; payload: CategoryItem[] }
  | { type: "ADD" }
  | { type: "REMOVE"; idx: number }
  | { type: "SET_TITLE"; idx: number; value: string }
  | { type: "SAVED" };

const newItem = (): CategoryItem => ({ title: "" });

function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case "INIT":
      return { items: action.payload, isDirty: false };

    case "ADD":
      return { ...state, items: [...state.items, newItem()], isDirty: true };

    case "REMOVE":
      return {
        ...state,
        items: state.items.filter((_, i) => i !== action.idx),
        isDirty: true,
      };

    case "SET_TITLE":
      return {
        ...state,
        items: state.items.map((item, i) =>
          i === action.idx ? { ...item, title: action.value } : item,
        ),
        isDirty: true,
      };

    case "SAVED":
      return { ...state, isDirty: false };

    default:
      return state;
  }
}

// ─── Suggested LMS categories ─────────────────────────────────────────────────

const SUGGESTED: string[] = [
  "Web Development",
  "Mobile Development",
  "Data Science",
  "Machine Learning & AI",
  "Cloud Computing",
  "DevOps & CI/CD",
  "Cybersecurity",
  "UI/UX Design",
  "Database Management",
  "Blockchain",
  "Game Development",
  "Digital Marketing",
];

// ─── Component ────────────────────────────────────────────────────────────────

const CategoriesEditor = () => {
  const mounted = useMounted();

  const { data, isLoading, error } = useGetLayoutQuery("Categories");
  const [createLayout, { isLoading: isCreating }] = useCreateLayoutMutation();
  const [editLayout, { isLoading: isEditing }] = useEditLayoutMutation();

  const isSaving = isCreating || isEditing;
  const existingLayout = data?.layout as CategoriesLayout | null | undefined;

  const [state, dispatch] = React.useReducer(editorReducer, {
    items: [],
    isDirty: false,
  });

  const { items, isDirty } = state;

  useEffect(() => {
    const layout = data?.layout as CategoriesLayout | null | undefined;
    if (layout?.categories?.length) {
      dispatch({ type: "INIT", payload: layout.categories });
    }
  }, [data]);

  const handleSave = async () => {
    const emptyIdx = items.findIndex((item) => !item.title.trim());
    if (emptyIdx !== -1) {
      toast.error(`Category #${emptyIdx + 1} has an empty name`);
      return;
    }

    const titles = items.map((i) => i.title.trim().toLowerCase());
    const dupIdx = titles.findIndex((t, i) => titles.indexOf(t) !== i);
    if (dupIdx !== -1) {
      toast.error(`"${items[dupIdx].title.trim()}" is a duplicate category`);
      return;
    }

    const payload = {
      type: "Categories",
      categories: items.map(({ title }) => ({ title: title.trim() })),
    };

    try {
      if (!existingLayout) {
        await createLayout(payload).unwrap();
        toast.success("Categories created successfully");
      } else {
        await editLayout(payload).unwrap();
        toast.success("Categories updated successfully");
      }
      dispatch({ type: "SAVED" });
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "data" in err
          ? (err as { data?: { message?: string } }).data?.message
          : undefined;
      toast.error(msg ?? "Failed to save categories");
    }
  };

  const addSuggested = (title: string) => {
    if (items.some((i) => i.title.trim().toLowerCase() === title.toLowerCase()))
      return;
    dispatch({ type: "ADD" });
    // Set the title on the newly added item (last index after ADD)
    dispatch({ type: "SET_TITLE", idx: items.length, value: title });
  };

  const emptyCount = items.filter((i) => !i.title.trim()).length;
  const usedSuggestions = new Set(
    items.map((i) => i.title.trim().toLowerCase()),
  );

  if (isLoading) return <Loader />;

  if (error) {
    return (
      <div className="w-full min-h-screen pt-24 px-6 bg-white dark:bg-[#111c43] flex flex-col items-center justify-center gap-3">
        <MdOutlineErrorOutline size={40} className="text-red-400" />
        <p className="text-[14px] font-Poppins text-red-400">
          Failed to load categories data
        </p>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen pt-24 px-6 pb-10 bg-white dark:bg-[#111c43]">
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-[22px] font-semibold font-Poppins text-black dark:text-white">
            Category Management
          </h1>
          <p className="text-[13px] font-Poppins text-gray-400 mt-0.5">
            {existingLayout
              ? `${items.length} categor${items.length !== 1 ? "ies" : "y"} — changes go live after saving`
              : "No categories yet — add some to get started"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => dispatch({ type: "ADD" })}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[#37a39a] text-[#37a39a] text-[13px] font-semibold font-Poppins hover:bg-[#37a39a] hover:text-white transition-colors"
          >
            <AiOutlinePlus size={16} />
            Add Category
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving || (!isDirty && !!existingLayout)}
            className="flex items-center gap-2 px-5 py-2 rounded-lg bg-[#37a39a] hover:bg-[#2d8a82] text-white text-[13px] font-semibold font-Poppins transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <AiOutlineSave size={16} />
            {isSaving
              ? "Saving…"
              : existingLayout
                ? "Save Changes"
                : "Create Categories"}
          </button>
        </div>
      </div>

      {/* Unsaved changes banner */}
      {isDirty && mounted && (
        <div className="mb-5 px-4 py-2.5 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/40 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
          <p className="text-[13px] font-Poppins text-amber-700 dark:text-amber-300">
            You have unsaved changes
          </p>
        </div>
      )}

      <div className="flex gap-6 items-start">
        {/* ── Left: category list ── */}
        <div className="flex-1 min-w-0">
          {/* Empty state */}
          {items.length === 0 && (
            <div
              onClick={() => dispatch({ type: "ADD" })}
              className="flex flex-col items-center justify-center gap-4 py-20 rounded-xl border-2 border-dashed border-gray-200 dark:border-[#ffffff1c] cursor-pointer hover:border-[#37a39a] dark:hover:border-[#37a39a] transition-colors group"
            >
              <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-[#1a2a4a] flex items-center justify-center group-hover:bg-[#37a39a]/10 transition-colors">
                <MdOutlineCategory
                  size={28}
                  className="text-gray-400 group-hover:text-[#37a39a] transition-colors"
                />
              </div>
              <div className="text-center">
                <p className="text-[15px] font-semibold font-Poppins text-gray-500 dark:text-gray-400 group-hover:text-[#37a39a] transition-colors">
                  No categories yet
                </p>
                <p className="text-[13px] font-Poppins text-gray-400 mt-1">
                  Click to add your first category
                </p>
              </div>
            </div>
          )}

          {/* Category rows */}
          {items.length > 0 && (
            <div className="space-y-2">
              {items.map((item, idx) => {
                const isEmpty = !item.title.trim();
                const isDup =
                  item.title.trim() !== "" &&
                  items.some(
                    (other, i) =>
                      i !== idx &&
                      other.title.trim().toLowerCase() ===
                        item.title.trim().toLowerCase(),
                  );

                return (
                  <div
                    key={idx}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-colors bg-white dark:bg-[#1a2a4a] ${
                      isDup
                        ? "border-red-300 dark:border-red-700/60"
                        : isEmpty
                          ? "border-amber-300 dark:border-amber-700/60"
                          : "border-gray-200 dark:border-[#ffffff1c]"
                    }`}
                  >
                    {/* Index badge */}
                    <span className="w-6 h-6 rounded-full bg-[#37a39a]/10 text-[#37a39a] text-[11px] font-bold font-Poppins flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>

                    {/* Input */}
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) =>
                        dispatch({
                          type: "SET_TITLE",
                          idx,
                          value: e.target.value,
                        })
                      }
                      placeholder="e.g. Web Development"
                      maxLength={60}
                      className="flex-1 bg-transparent text-[13px] font-Poppins text-black dark:text-white placeholder:text-gray-400 outline-none"
                    />

                    {/* Char count */}
                    <span className="text-[11px] font-Poppins text-gray-400 shrink-0">
                      {item.title.length}/60
                    </span>

                    {/* Duplicate warning */}
                    {isDup && (
                      <span className="text-[11px] font-Poppins text-red-400 shrink-0">
                        Duplicate
                      </span>
                    )}

                    {/* Empty warning */}
                    {isEmpty && !isDup && (
                      <span className="text-[11px] font-Poppins text-amber-500 shrink-0">
                        Empty
                      </span>
                    )}

                    {/* Delete */}
                    <button
                      onClick={() => dispatch({ type: "REMOVE", idx })}
                      className="text-gray-400 hover:text-red-400 transition-colors shrink-0"
                      aria-label="Delete category"
                    >
                      <AiOutlineDelete size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Bottom count */}
          {items.length > 0 && (
            <div className="mt-5 pt-4 border-t border-gray-200 dark:border-[#ffffff1c]">
              <p className="text-[12px] font-Poppins text-gray-400">
                {items.length} categor{items.length !== 1 ? "ies" : "y"}
                {emptyCount > 0 && (
                  <span className="text-amber-500 ml-2">
                    · {emptyCount} empty
                  </span>
                )}
              </p>
            </div>
          )}
        </div>

        {/* ── Right: suggestions panel ── */}
        <div className="w-64 shrink-0 rounded-xl border border-gray-200 dark:border-[#ffffff1c] bg-white dark:bg-[#1a2a4a] p-4">
          <p className="text-[12px] font-semibold font-Poppins text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
            Suggested Categories
          </p>
          <div className="flex flex-col gap-1.5">
            {SUGGESTED.map((title) => {
              const used = usedSuggestions.has(title.toLowerCase());
              return (
                <button
                  key={title}
                  onClick={() => addSuggested(title)}
                  disabled={used}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg text-[12px] font-Poppins text-left transition-colors ${
                    used
                      ? "bg-[#37a39a]/10 text-[#37a39a] cursor-default"
                      : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#111c43] hover:text-[#37a39a]"
                  }`}
                >
                  <span>{title}</span>
                  {used ? (
                    <span className="text-[10px] text-[#37a39a] font-semibold">
                      Added
                    </span>
                  ) : (
                    <AiOutlinePlus
                      size={13}
                      className="text-gray-400 shrink-0"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoriesEditor;
