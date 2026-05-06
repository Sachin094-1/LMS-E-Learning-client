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
import { MdOutlineArticle, MdOutlineErrorOutline } from "react-icons/md";
import Loader from "../../Loader/Loader";

// ─── Types ────────────────────────────────────────────────────────────────────

type ContentSection = { _id?: string; heading: string; body: string };

type AboutLayout = {
    _id: string;
    type: "About";
    about: { title: string; subtitle: string; sections: ContentSection[] };
};

// ─── Reducer ─────────────────────────────────────────────────────────────────

type EditorState = {
    title: string;
    subtitle: string;
    sections: ContentSection[];
    expandedIdx: number | null;
    isDirty: boolean;
};

type EditorAction =
    | { type: "INIT"; payload: { title: string; subtitle: string; sections: ContentSection[] } }
    | { type: "SET_TITLE"; value: string }
    | { type: "SET_SUBTITLE"; value: string }
    | { type: "ADD_SECTION" }
    | { type: "REMOVE_SECTION"; idx: number }
    | { type: "SET_HEADING"; idx: number; value: string }
    | { type: "SET_BODY"; idx: number; value: string }
    | { type: "MOVE_UP"; idx: number }
    | { type: "MOVE_DOWN"; idx: number }
    | { type: "TOGGLE_EXPAND"; idx: number }
    | { type: "SAVED" };

const newSection = (): ContentSection => ({ heading: "", body: "" });

function editorReducer(state: EditorState, action: EditorAction): EditorState {
    switch (action.type) {
        case "INIT":
            return {
                title: action.payload.title,
                subtitle: action.payload.subtitle,
                sections: action.payload.sections,
                expandedIdx: null,
                isDirty: false,
            };

        case "SET_TITLE":
            return { ...state, title: action.value, isDirty: true };

        case "SET_SUBTITLE":
            return { ...state, subtitle: action.value, isDirty: true };

        case "ADD_SECTION": {
            const sections = [...state.sections, newSection()];
            return { ...state, sections, expandedIdx: sections.length - 1, isDirty: true };
        }

        case "REMOVE_SECTION": {
            const sections = state.sections.filter((_, i) => i !== action.idx);
            const expandedIdx =
                state.expandedIdx === action.idx
                    ? null
                    : state.expandedIdx !== null && state.expandedIdx > action.idx
                        ? state.expandedIdx - 1
                        : state.expandedIdx;
            return { ...state, sections, expandedIdx, isDirty: true };
        }

        case "SET_HEADING": {
            const sections = state.sections.map((s, i) =>
                i === action.idx ? { ...s, heading: action.value } : s,
            );
            return { ...state, sections, isDirty: true };
        }

        case "SET_BODY": {
            const sections = state.sections.map((s, i) =>
                i === action.idx ? { ...s, body: action.value } : s,
            );
            return { ...state, sections, isDirty: true };
        }

        case "MOVE_UP": {
            if (action.idx === 0) return state;
            const sections = [...state.sections];
            [sections[action.idx - 1], sections[action.idx]] = [sections[action.idx], sections[action.idx - 1]];
            const expandedIdx =
                state.expandedIdx === action.idx
                    ? action.idx - 1
                    : state.expandedIdx === action.idx - 1
                        ? action.idx
                        : state.expandedIdx;
            return { ...state, sections, expandedIdx, isDirty: true };
        }

        case "MOVE_DOWN": {
            if (action.idx === state.sections.length - 1) return state;
            const sections = [...state.sections];
            [sections[action.idx], sections[action.idx + 1]] = [sections[action.idx + 1], sections[action.idx]];
            const expandedIdx =
                state.expandedIdx === action.idx
                    ? action.idx + 1
                    : state.expandedIdx === action.idx + 1
                        ? action.idx
                        : state.expandedIdx;
            return { ...state, sections, expandedIdx, isDirty: true };
        }

        case "TOGGLE_EXPAND":
            return { ...state, expandedIdx: state.expandedIdx === action.idx ? null : action.idx };

        case "SAVED":
            return { ...state, isDirty: false };

        default:
            return state;
    }
}

// ─── Component ────────────────────────────────────────────────────────────────

const AboutEditor = () => {
    const mounted = useMounted();

    const { data, isLoading, error } = useGetLayoutQuery("About");
    const [createLayout, { isLoading: isCreating }] = useCreateLayoutMutation();
    const [editLayout, { isLoading: isEditing }] = useEditLayoutMutation();

    const isSaving = isCreating || isEditing;
    const existingLayout = data?.layout as AboutLayout | null | undefined;

    const [state, dispatch] = React.useReducer(editorReducer, {
        title: "",
        subtitle: "",
        sections: [],
        expandedIdx: null,
        isDirty: false,
    });

    const { title, subtitle, sections, expandedIdx, isDirty } = state;

    useEffect(() => {
        const layout = data?.layout as AboutLayout | null | undefined;
        if (layout?.about) {
            dispatch({
                type: "INIT",
                payload: {
                    title: layout.about.title ?? "",
                    subtitle: layout.about.subtitle ?? "",
                    sections: layout.about.sections ?? [],
                },
            });
        }
    }, [data]);

    const handleSave = async () => {
        if (!title.trim()) { toast.error("Title is required"); return; }
        if (!subtitle.trim()) { toast.error("Subtitle is required"); return; }

        const emptyIdx = sections.findIndex((s) => !s.heading.trim() || !s.body.trim());
        if (emptyIdx !== -1) {
            dispatch({ type: "TOGGLE_EXPAND", idx: emptyIdx });
            toast.error(`Section #${emptyIdx + 1} is missing a heading or body`);
            return;
        }

        const payload = {
            type: "About",
            title: title.trim(),
            subtitle: subtitle.trim(),
            sections: sections.map(({ heading, body }) => ({
                heading: heading.trim(),
                body: body.trim(),
            })),
        };

        try {
            if (!existingLayout) {
                await createLayout(payload).unwrap();
                toast.success("About page created successfully");
            } else {
                await editLayout(payload).unwrap();
                toast.success("About page updated successfully");
            }
            dispatch({ type: "SAVED" });
        } catch (err: unknown) {
            const msg =
                err && typeof err === "object" && "data" in err
                    ? (err as { data?: { message?: string } }).data?.message
                    : undefined;
            toast.error(msg ?? "Failed to save About page");
        }
    };

    const incompleteCount = sections.filter((s) => !s.heading.trim() || !s.body.trim()).length;

    const saveButton = (className: string) => (
        <button
            onClick={handleSave}
            disabled={isSaving || (!isDirty && !!existingLayout)}
            className={`flex items-center gap-2 rounded-lg bg-[#37a39a] hover:bg-[#2d8a82] text-white text-[13px] font-semibold font-Poppins transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
        >
            <AiOutlineSave size={16} />
            {isSaving ? "Saving…" : existingLayout ? "Save Changes" : "Create About"}
        </button>
    );

    if (isLoading) return <Loader />;

    if (error && !("status" in error && (error as { status: number }).status === 404)) {
        return (
            <div className="w-full min-h-screen pt-24 px-6 bg-white dark:bg-[#111c43] flex flex-col items-center justify-center gap-3">
                <MdOutlineErrorOutline size={40} className="text-red-400" />
                <p className="text-[14px] font-Poppins text-red-400">Failed to load About data</p>
            </div>
        );
    }

    return (
        <div className="w-full min-h-screen pt-24 px-6 pb-10 bg-white dark:bg-[#111c43]">
            {/* Page header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-[22px] font-semibold font-Poppins text-black dark:text-white">
                        About Page
                    </h1>
                    <p className="text-[13px] font-Poppins text-gray-400 mt-0.5">
                        {existingLayout
                            ? `${sections.length} section${sections.length !== 1 ? "s" : ""} — changes go live after saving`
                            : "No About page exists yet — fill in the form to create one"}
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => dispatch({ type: "ADD_SECTION" })}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[#37a39a] text-[#37a39a] text-[13px] font-semibold font-Poppins hover:bg-[#37a39a] hover:text-white transition-colors"
                    >
                        <AiOutlinePlus size={16} />
                        Add Section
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

            {/* Title & Subtitle fields */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
                <div className="p-5 rounded-xl border border-gray-200 dark:border-[#ffffff1c] bg-gray-50 dark:bg-[#1a2a4a]">
                    <label className="block text-[12px] font-semibold font-Poppins text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">
                        Title <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => dispatch({ type: "SET_TITLE", value: e.target.value })}
                        placeholder="e.g. About Our Platform"
                        maxLength={100}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#111c43] text-black dark:text-white text-[13px] font-Poppins outline-none focus:border-[#37a39a] transition-colors"
                    />
                    <p className="text-[11px] text-gray-400 font-Poppins mt-1 text-right">{title.length}/100</p>
                </div>

                <div className="p-5 rounded-xl border border-gray-200 dark:border-[#ffffff1c] bg-gray-50 dark:bg-[#1a2a4a]">
                    <label className="block text-[12px] font-semibold font-Poppins text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">
                        Subtitle <span className="text-red-500">*</span>
                    </label>
                    <textarea
                        value={subtitle}
                        onChange={(e) => dispatch({ type: "SET_SUBTITLE", value: e.target.value })}
                        placeholder="e.g. We are dedicated to providing the best online learning experience…"
                        rows={3}
                        maxLength={300}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#111c43] text-black dark:text-white text-[13px] font-Poppins outline-none focus:border-[#37a39a] transition-colors resize-none"
                    />
                    <p className="text-[11px] text-gray-400 font-Poppins mt-1 text-right">{subtitle.length}/300</p>
                </div>
            </div>

            {/* Empty state */}
            {sections.length === 0 && (
                <div
                    onClick={() => dispatch({ type: "ADD_SECTION" })}
                    className="flex flex-col items-center justify-center gap-4 py-20 rounded-xl border-2 border-dashed border-gray-200 dark:border-[#ffffff1c] cursor-pointer hover:border-[#37a39a] dark:hover:border-[#37a39a] transition-colors group"
                >
                    <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-[#1a2a4a] flex items-center justify-center group-hover:bg-[#37a39a]/10 transition-colors">
                        <MdOutlineArticle size={28} className="text-gray-400 group-hover:text-[#37a39a] transition-colors" />
                    </div>
                    <div className="text-center">
                        <p className="text-[15px] font-semibold font-Poppins text-gray-500 dark:text-gray-400 group-hover:text-[#37a39a] transition-colors">
                            No sections yet
                        </p>
                        <p className="text-[13px] font-Poppins text-gray-400 mt-1">
                            Click to add your first content section
                        </p>
                    </div>
                </div>
            )}

            {/* Sections list */}
            {sections.length > 0 && (
                <div className="space-y-3">
                    {sections.map((section, idx) => {
                        const isExpanded = expandedIdx === idx;
                        const isEmpty = !section.heading.trim() || !section.body.trim();

                        return (
                            <div
                                key={idx}
                                className={`rounded-xl border transition-colors ${isExpanded
                                    ? "border-[#37a39a] dark:border-[#37a39a]"
                                    : isEmpty
                                        ? "border-amber-300 dark:border-amber-700/60"
                                        : "border-gray-200 dark:border-[#ffffff1c]"
                                    } bg-white dark:bg-[#1a2a4a] overflow-hidden`}
                            >
                                {/* Section header row */}
                                <div
                                    className="flex items-center gap-3 px-4 py-3 cursor-pointer select-none"
                                    onClick={() => dispatch({ type: "TOGGLE_EXPAND", idx })}
                                >
                                    <span className="w-6 h-6 rounded-full bg-[#37a39a]/10 text-[#37a39a] text-[11px] font-bold font-Poppins flex items-center justify-center shrink-0">
                                        {idx + 1}
                                    </span>

                                    <p className={`flex-1 text-[13px] font-Poppins truncate ${section.heading.trim()
                                        ? "text-black dark:text-white font-semibold"
                                        : "text-gray-400 italic"
                                        }`}>
                                        {section.heading.trim() || "Untitled section…"}
                                    </p>

                                    {isEmpty && (
                                        <span className="text-[11px] font-Poppins text-amber-500 shrink-0 mr-1">
                                            Incomplete
                                        </span>
                                    )}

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
                                            disabled={idx === sections.length - 1}
                                            className="text-gray-400 hover:text-[#37a39a] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                            aria-label="Move down"
                                        >
                                            <HiChevronDown size={14} />
                                        </button>
                                    </div>

                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            dispatch({ type: "REMOVE_SECTION", idx });
                                        }}
                                        className="text-gray-400 hover:text-red-400 transition-colors shrink-0"
                                        aria-label="Delete section"
                                    >
                                        <AiOutlineDelete size={16} />
                                    </button>

                                    <span className="text-gray-400 shrink-0">
                                        {isExpanded ? <HiChevronUp size={16} /> : <HiChevronDown size={16} />}
                                    </span>
                                </div>

                                {/* Expanded editor */}
                                {isExpanded && (
                                    <div
                                        className="px-4 pb-4 border-t border-gray-100 dark:border-[#ffffff0f] space-y-3 pt-3"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <div>
                                            <label className="block text-[12px] font-semibold font-Poppins text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">
                                                Heading <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={section.heading}
                                                onChange={(e) =>
                                                    dispatch({ type: "SET_HEADING", idx, value: e.target.value })
                                                }
                                                placeholder="e.g. Our Mission"
                                                maxLength={100}
                                                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-[#111c43] text-black dark:text-white text-[13px] font-Poppins outline-none focus:border-[#37a39a] transition-colors"
                                            />
                                            <p className="text-[11px] text-gray-400 font-Poppins mt-1 text-right">
                                                {section.heading.length}/100
                                            </p>
                                        </div>

                                        <div>
                                            <label className="block text-[12px] font-semibold font-Poppins text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">
                                                Body <span className="text-red-500">*</span>
                                            </label>
                                            <textarea
                                                value={section.body}
                                                onChange={(e) =>
                                                    dispatch({ type: "SET_BODY", idx, value: e.target.value })
                                                }
                                                placeholder="Write the section content here…"
                                                rows={5}
                                                maxLength={2000}
                                                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-[#111c43] text-black dark:text-white text-[13px] font-Poppins outline-none focus:border-[#37a39a] transition-colors resize-none"
                                            />
                                            <p className="text-[11px] text-gray-400 font-Poppins mt-1 text-right">
                                                {section.body.length}/2000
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
            {sections.length > 0 && (
                <div className="mt-8 pt-5 border-t border-gray-200 dark:border-[#ffffff1c] flex items-center justify-between">
                    <p className="text-[12px] font-Poppins text-gray-400">
                        {sections.length} section{sections.length !== 1 ? "s" : ""}
                        {incompleteCount > 0 && (
                            <span className="text-amber-500 ml-2">· {incompleteCount} incomplete</span>
                        )}
                    </p>
                    {saveButton("px-6 py-2.5")}
                </div>
            )}
        </div>
    );
};

export default AboutEditor;
