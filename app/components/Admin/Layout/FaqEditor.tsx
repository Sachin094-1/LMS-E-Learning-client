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
import { HiChevronDown, HiChevronUp } from "react-icons/hi";
import { MdOutlineErrorOutline, MdOutlineQuestionAnswer } from "react-icons/md";
import Loader from "../../Loader/Loader";

// ─── Types ────────────────────────────────────────────────────────────────────

type FaqItem = {
  _id?: string;
  question: string;
  answer: string;
};

type FaqLayout = {
  _id: string;
  type: "FAQ";
  faq: FaqItem[];
};

// ─── Reducer ─────────────────────────────────────────────────────────────────

type EditorState = {
  items: FaqItem[];
  expandedIdx: number | null;
  isDirty: boolean;
};

type EditorAction =
  | { type: "INIT"; payload: FaqItem[] }
  | { type: "ADD" }
  | { type: "REMOVE"; idx: number }
  | { type: "SET_QUESTION"; idx: number; value: string }
  | { type: "SET_ANSWER"; idx: number; value: string }
  | { type: "TOGGLE_EXPAND"; idx: number }
  | { type: "MOVE_UP"; idx: number }
  | { type: "MOVE_DOWN"; idx: number }
  | { type: "SAVED" };

const newItem = (): FaqItem => ({ question: "", answer: "" });

function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case "INIT":
      return { items: action.payload, expandedIdx: null, isDirty: false };

    case "ADD": {
      const items = [...state.items, newItem()];
      return { ...state, items, expandedIdx: items.length - 1, isDirty: true };
    }

    case "REMOVE": {
      const items = state.items.filter((_, i) => i !== action.idx);
      const expandedIdx =
        state.expandedIdx === action.idx
          ? null
          : state.expandedIdx !== null && state.expandedIdx > action.idx
            ? state.expandedIdx - 1
            : state.expandedIdx;
      return { ...state, items, expandedIdx, isDirty: true };
    }

    case "SET_QUESTION": {
      const items = state.items.map((item, i) =>
        i === action.idx ? { ...item, question: action.value } : item,
      );
      return { ...state, items, isDirty: true };
    }

    case "SET_ANSWER": {
      const items = state.items.map((item, i) =>
        i === action.idx ? { ...item, answer: action.value } : item,
      );
      return { ...state, items, isDirty: true };
    }

    case "TOGGLE_EXPAND":
      return {
        ...state,
        expandedIdx: state.expandedIdx === action.idx ? null : action.idx,
      };

    case "MOVE_UP": {
      if (action.idx === 0) return state;
      const items = [...state.items];
      [items[action.idx - 1], items[action.idx]] = [
        items[action.idx],
        items[action.idx - 1],
      ];
      const expandedIdx =
        state.expandedIdx === action.idx
          ? action.idx - 1
          : state.expandedIdx === action.idx - 1
            ? action.idx
            : state.expandedIdx;
      return { ...state, items, expandedIdx, isDirty: true };
    }

    case "MOVE_DOWN": {
      if (action.idx === state.items.length - 1) return state;
      const items = [...state.items];
      [items[action.idx], items[action.idx + 1]] = [
        items[action.idx + 1],
        items[action.idx],
      ];
      const expandedIdx =
        state.expandedIdx === action.idx
          ? action.idx + 1
          : state.expandedIdx === action.idx + 1
            ? action.idx
            : state.expandedIdx;
      return { ...state, items, expandedIdx, isDirty: true };
    }

    case "SAVED":
      return { ...state, isDirty: false };

    default:
      return state;
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

const FaqEditor = () => {
  const mounted = useMounted();

  const { data, isLoading, error } = useGetLayoutQuery("FAQ");
  const [createLayout, { isLoading: isCreating }] = useCreateLayoutMutation();
  const [editLayout, { isLoading: isEditing }] = useEditLayoutMutation();

  const isSaving = isCreating || isEditing;
  const existingLayout = data?.layout as FaqLayout | null | undefined;

  const [state, dispatch] = React.useReducer(editorReducer, {
    items: [],
    expandedIdx: null,
    isDirty: false,
  });

  const { items, expandedIdx, isDirty } = state;

  // Populate from fetched data — single dispatch, no cascading renders
  useEffect(() => {
    const layout = data?.layout as FaqLayout | null | undefined;
    if (layout?.faq?.length) {
      dispatch({ type: "INIT", payload: layout.faq });
    }
  }, [data]);

  const handleSave = async () => {
    // Validate — every item must have both question and answer
    const empty = items.findIndex(
      (item) => !item.question.trim() || !item.answer.trim(),
    );
    if (empty !== -1) {
      dispatch({ type: "TOGGLE_EXPAND", idx: empty });
      toast.error(`FAQ #${empty + 1} is missing a question or answer`);
      return;
    }

    const existingLayout = data?.layout as FaqLayout | null | undefined;
    const payload = {
      type: "FAQ",
      faq: items.map(({ question, answer }) => ({
        question: question.trim(),
        answer: answer.trim(),
      })),
    };

    try {
      if (!existingLayout) {
        await createLayout(payload).unwrap();
        toast.success("FAQ section created successfully");
      } else {
        await editLayout(payload).unwrap();
        toast.success("FAQ updated successfully");
      }
      dispatch({ type: "SAVED" });
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "data" in err
          ? (err as { data?: { message?: string } }).data?.message
          : undefined;
      toast.error(msg ?? "Failed to save FAQ");
    }
  };

  const incompleteCount = items.filter(
    (i) => !i.question.trim() || !i.answer.trim(),
  ).length;

  const saveButton = (className: string) => (
    <button
      onClick={handleSave}
      disabled={isSaving || (!isDirty && !!existingLayout)}
      className={`flex items-center gap-2 rounded-lg bg-[#37a39a] hover:bg-[#2d8a82] text-white text-[13px] font-semibold font-Poppins transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
    >
      <AiOutlineSave size={16} />
      {isSaving ? "Saving…" : existingLayout ? "Save Changes" : "Create FAQ"}
    </button>
  );

  if (isLoading) return <Loader />;

  if (error) {
    return (
      <div className="w-full min-h-screen pt-24 px-6 bg-white dark:bg-[#111c43] flex flex-col items-center justify-center gap-3">
        <MdOutlineErrorOutline size={40} className="text-red-400" />
        <p className="text-[14px] font-Poppins text-red-400">
          Failed to load FAQ data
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
            FAQ Management
          </h1>
          <p className="text-[13px] font-Poppins text-gray-400 mt-0.5">
            {existingLayout
              ? `${items.length} question${items.length !== 1 ? "s" : ""} — changes go live after saving`
              : "No FAQ exists yet — add questions to create one"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => dispatch({ type: "ADD" })}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[#37a39a] text-[#37a39a] text-[13px] font-semibold font-Poppins hover:bg-[#37a39a] hover:text-white transition-colors"
          >
            <AiOutlinePlus size={16} />
            Add Question
          </button>
          {saveButton("px-5 py-2")}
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

      {/* Empty state */}
      {items.length === 0 && (
        <div
          onClick={() => dispatch({ type: "ADD" })}
          className="flex flex-col items-center justify-center gap-4 py-20 rounded-xl border-2 border-dashed border-gray-200 dark:border-[#ffffff1c] cursor-pointer hover:border-[#37a39a] dark:hover:border-[#37a39a] transition-colors group"
        >
          <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-[#1a2a4a] flex items-center justify-center group-hover:bg-[#37a39a]/10 transition-colors">
            <MdOutlineQuestionAnswer
              size={28}
              className="text-gray-400 group-hover:text-[#37a39a] transition-colors"
            />
          </div>
          <div className="text-center">
            <p className="text-[15px] font-semibold font-Poppins text-gray-500 dark:text-gray-400 group-hover:text-[#37a39a] transition-colors">
              No FAQ items yet
            </p>
            <p className="text-[13px] font-Poppins text-gray-400 mt-1">
              Click to add your first question
            </p>
          </div>
        </div>
      )}

      {/* FAQ list */}
      {items.length > 0 && (
        <div className="space-y-3">
          {items.map((item, idx) => {
            const isExpanded = expandedIdx === idx;
            const isEmpty = !item.question.trim() || !item.answer.trim();

            return (
              <div
                key={idx}
                className={`rounded-xl border transition-colors ${
                  isExpanded
                    ? "border-[#37a39a] dark:border-[#37a39a]"
                    : isEmpty
                      ? "border-amber-300 dark:border-amber-700/60"
                      : "border-gray-200 dark:border-[#ffffff1c]"
                } bg-white dark:bg-[#1a2a4a] overflow-hidden`}
              >
                {/* Item header */}
                <div
                  className="flex items-center gap-3 px-4 py-3 cursor-pointer select-none"
                  onClick={() => dispatch({ type: "TOGGLE_EXPAND", idx })}
                >
                  {/* Index badge */}
                  <span className="w-6 h-6 rounded-full bg-[#37a39a]/10 text-[#37a39a] text-[11px] font-bold font-Poppins flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>

                  {/* Question preview */}
                  <p
                    className={`flex-1 text-[13px] font-Poppins truncate ${
                      item.question.trim()
                        ? "text-black dark:text-white font-semibold"
                        : "text-gray-400 italic"
                    }`}
                  >
                    {item.question.trim() || "Untitled question…"}
                  </p>

                  {/* Empty warning */}
                  {isEmpty && (
                    <span className="text-[11px] font-Poppins text-amber-500 shrink-0 mr-1">
                      Incomplete
                    </span>
                  )}

                  {/* Reorder buttons */}
                  <div
                    className="flex flex-col gap-0.5 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() => dispatch({ type: "MOVE_UP", idx })}
                      disabled={idx === 0}
                      className="text-gray-400 hover:text-[#37a39a] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      aria-label="Move up"
                    >
                      <HiChevronUp size={14} />
                    </button>
                    <button
                      onClick={() => dispatch({ type: "MOVE_DOWN", idx })}
                      disabled={idx === items.length - 1}
                      className="text-gray-400 hover:text-[#37a39a] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      aria-label="Move down"
                    >
                      <HiChevronDown size={14} />
                    </button>
                  </div>

                  {/* Delete */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      dispatch({ type: "REMOVE", idx });
                    }}
                    className="text-gray-400 hover:text-red-400 transition-colors shrink-0"
                    aria-label="Delete question"
                  >
                    <AiOutlineDelete size={16} />
                  </button>

                  {/* Expand chevron */}
                  <span className="text-gray-400 shrink-0">
                    {isExpanded ? (
                      <HiChevronUp size={16} />
                    ) : (
                      <HiChevronDown size={16} />
                    )}
                  </span>
                </div>

                {/* Expanded editor */}
                {isExpanded && (
                  <div
                    className="px-4 pb-4 border-t border-gray-100 dark:border-[#ffffff0f] space-y-3 pt-3"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Question */}
                    <div>
                      <label className="block text-[12px] font-semibold font-Poppins text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">
                        Question <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={item.question}
                        onChange={(e) =>
                          dispatch({
                            type: "SET_QUESTION",
                            idx,
                            value: e.target.value,
                          })
                        }
                        placeholder="e.g. How do I enroll in a course?"
                        maxLength={200}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-[#111c43] text-black dark:text-white text-[13px] font-Poppins outline-none focus:border-[#37a39a] transition-colors"
                      />
                      <p className="text-[11px] text-gray-400 font-Poppins mt-1 text-right">
                        {item.question.length}/200
                      </p>
                    </div>

                    {/* Answer */}
                    <div>
                      <label className="block text-[12px] font-semibold font-Poppins text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">
                        Answer <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        value={item.answer}
                        onChange={(e) =>
                          dispatch({
                            type: "SET_ANSWER",
                            idx,
                            value: e.target.value,
                          })
                        }
                        placeholder="e.g. You can enroll by clicking the 'Enroll Now' button on the course page…"
                        rows={4}
                        maxLength={1000}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-[#111c43] text-black dark:text-white text-[13px] font-Poppins outline-none focus:border-[#37a39a] transition-colors resize-none"
                      />
                      <p className="text-[11px] text-gray-400 font-Poppins mt-1 text-right">
                        {item.answer.length}/1000
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom action bar */}
      {items.length > 0 && (
        <div className="mt-8 pt-5 border-t border-gray-200 dark:border-[#ffffff1c]">
          <p className="text-[12px] font-Poppins text-gray-400">
            {items.length} question{items.length !== 1 ? "s" : ""}
            {incompleteCount > 0 && (
              <span className="text-amber-500 ml-2">
                · {incompleteCount} incomplete
              </span>
            )}
          </p>
        </div>
      )}
    </div>
  );
};

export default FaqEditor;
