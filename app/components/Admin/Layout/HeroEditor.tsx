"use client";

import { useMounted } from "@/app/hooks/useMounted";
import {
    useCreateLayoutMutation,
    useEditLayoutMutation,
    useGetLayoutQuery,
} from "@/redux/features/layout/layoutApi";
import Image from "next/image";
import React, { useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { AiOutlineCamera, AiOutlineSave } from "react-icons/ai";
import { MdOutlineErrorOutline, MdOutlinePreview } from "react-icons/md";
import Loader from "../../Loader/Loader";

// ─── Types ────────────────────────────────────────────────────────────────────

type BannerLayout = {
    _id: string;
    type: "Banner";
    banner: {
        image: { public_id: string; url: string };
        title: string;
        subTitle: string;
    };
};

type FormState = {
    title: string;
    subTitle: string;
    imagePreview: string;
    imageBase64: string;
    isDirty: boolean;
    showPreview: boolean;
};

type FormAction =
    | { type: "INIT"; payload: { title: string; subTitle: string; imageUrl: string } }
    | { type: "SET_TITLE"; payload: string }
    | { type: "SET_SUBTITLE"; payload: string }
    | { type: "SET_IMAGE"; payload: { preview: string; base64: string } }
    | { type: "TOGGLE_PREVIEW" }
    | { type: "SAVED" };

const initialForm: FormState = {
    title: "",
    subTitle: "",
    imagePreview: "",
    imageBase64: "",
    isDirty: false,
    showPreview: false,
};

function formReducer(state: FormState, action: FormAction): FormState {
    switch (action.type) {
        case "INIT":
            return {
                ...state,
                title: action.payload.title,
                subTitle: action.payload.subTitle,
                imagePreview: action.payload.imageUrl,
                imageBase64: "",
                isDirty: false,
            };
        case "SET_TITLE":
            return { ...state, title: action.payload, isDirty: true };
        case "SET_SUBTITLE":
            return { ...state, subTitle: action.payload, isDirty: true };
        case "SET_IMAGE":
            return { ...state, imagePreview: action.payload.preview, imageBase64: action.payload.base64, isDirty: true };
        case "TOGGLE_PREVIEW":
            return { ...state, showPreview: !state.showPreview };
        case "SAVED":
            return { ...state, imageBase64: "", isDirty: false };
        default:
            return state;
    }
}

// ─── Live preview ─────────────────────────────────────────────────────────────

const HeroPreview = ({
    title,
    subTitle,
    imageUrl,
}: {
    title: string;
    subTitle: string;
    imageUrl: string;
}) => (
    <div className="w-full rounded-xl overflow-hidden border border-gray-200 dark:border-[#ffffff1c] bg-linear-to-br from-[#0f1b3d] to-[#1a2a4a] p-6 flex flex-col md:flex-row items-center gap-6">
        {/* Text side */}
        <div className="flex-1 min-w-0">
            <div className="inline-block px-3 py-1 rounded-full bg-[#37a39a]/20 border border-[#37a39a]/30 text-[#37a39a] text-[11px] font-semibold font-Poppins mb-3 uppercase tracking-wider">
                LMS E-Learning Platform
            </div>
            <h1 className="text-[22px] md:text-[28px] font-bold font-Poppins text-white leading-tight mb-3">
                {title || <span className="text-gray-500 italic">Your hero title here…</span>}
            </h1>
            <p className="text-[13px] font-Poppins text-gray-300 leading-relaxed mb-5">
                {subTitle || <span className="text-gray-600 italic">Your subtitle here…</span>}
            </p>
            <div className="flex gap-3 flex-wrap">
                <div className="px-4 py-2 rounded-full bg-[#37a39a] text-white text-[12px] font-semibold font-Poppins">
                    Explore Courses
                </div>
                <div className="px-4 py-2 rounded-full border border-white/20 text-white text-[12px] font-semibold font-Poppins">
                    Learn More
                </div>
            </div>
        </div>

        {/* Image side */}
        <div className="shrink-0 w-40 h-40 md:w-52 md:h-52 rounded-full overflow-hidden border-4 border-[#37a39a]/40 bg-[#1a2a4a] flex items-center justify-center">
            {imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src={imageUrl}
                    alt="Hero banner"
                    className="w-full h-full object-cover"
                />
            ) : (
                <div className="flex flex-col items-center gap-2 text-gray-600">
                    <AiOutlineCamera size={32} />
                    <span className="text-[11px] font-Poppins">No image</span>
                </div>
            )}
        </div>
    </div>
);

// ─── Main component ───────────────────────────────────────────────────────────

const HeroEditor = () => {
    const mounted = useMounted();

    const { data, isLoading, error } = useGetLayoutQuery("Banner");
    const [createLayout, { isLoading: isCreating }] = useCreateLayoutMutation();
    const [editLayout, { isLoading: isEditing }] = useEditLayoutMutation();

    const isSaving = isCreating || isEditing;

    const [form, dispatch] = React.useReducer(formReducer, initialForm);
    const { title, subTitle, imagePreview, imageBase64, isDirty, showPreview } = form;

    const fileInputRef = useRef<HTMLInputElement>(null);

    // Populate form from fetched data — single dispatch avoids cascading renders
    useEffect(() => {
        const layout = data?.layout as BannerLayout | null | undefined;
        if (layout?.banner) {
            dispatch({
                type: "INIT",
                payload: {
                    title: layout.banner.title ?? "",
                    subTitle: layout.banner.subTitle ?? "",
                    imageUrl: layout.banner.image?.url ?? "",
                },
            });
        }
    }, [data]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast.error("Please select an image file");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image must be smaller than 5 MB");
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            const result = reader.result as string;
            dispatch({ type: "SET_IMAGE", payload: { preview: result, base64: result } });
        };
        reader.readAsDataURL(file);
    };

    const handleSave = async () => {
        if (!title.trim()) { toast.error("Title is required"); return; }
        if (!subTitle.trim()) { toast.error("Subtitle is required"); return; }

        const existingLayout = data?.layout as BannerLayout | null | undefined;
        const isNew = !existingLayout;

        // For a new banner, an image is required
        if (isNew && !imageBase64) {
            toast.error("Please upload a banner image");
            return;
        }

        // Build payload — only include image when a new base64 was picked
        // For edits without a new image, omit the field so the server keeps the existing one
        const payload: Record<string, string> = {
            type: "Banner",
            title: title.trim(),
            subTitle: subTitle.trim(),
        };
        if (imageBase64) {
            payload.image = imageBase64;
        } else if (isNew) {
            payload.image = imagePreview; // shouldn't reach here due to guard above
        }

        try {
            if (isNew) {
                await createLayout(payload).unwrap();
                toast.success("Hero section created successfully");
            } else {
                await editLayout(payload).unwrap();
                toast.success("Hero section updated successfully");
            }
            dispatch({ type: "SAVED" });
        } catch (err: unknown) {
            const msg =
                err && typeof err === "object" && "data" in err
                    ? (err as { data?: { message?: string } }).data?.message
                    : undefined;
            toast.error(msg ?? "Failed to save hero section");
        }
    };

    if (isLoading) return <Loader />;

    if (error && !("status" in error && (error as { status: number }).status === 404)) {
        return (
            <div className="w-full min-h-screen pt-24 px-6 bg-white dark:bg-[#111c43] flex flex-col items-center justify-center gap-3">
                <MdOutlineErrorOutline size={40} className="text-red-400" />
                <p className="text-[14px] font-Poppins text-red-400">Failed to load hero section</p>
            </div>
        );
    }

    const existingLayout = data?.layout as BannerLayout | null | undefined;

    return (
        <div className="w-full min-h-screen pt-24 px-6 pb-10 bg-white dark:bg-[#111c43]">
            {/* Page header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-[22px] font-semibold font-Poppins text-black dark:text-white">
                        Hero Section
                    </h1>
                    <p className="text-[13px] font-Poppins text-gray-400 mt-0.5">
                        {existingLayout
                            ? "Editing existing banner — changes go live immediately after saving"
                            : "No banner exists yet — fill in the form to create one"}
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => dispatch({ type: "TOGGLE_PREVIEW" })}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-[13px] font-Poppins text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#1a2a4a] transition-colors"
                    >
                        <MdOutlinePreview size={16} />
                        {showPreview ? "Hide Preview" : "Show Preview"}
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={isSaving || (!isDirty && !!existingLayout)}
                        className="flex items-center gap-2 px-5 py-2 rounded-lg bg-[#37a39a] hover:bg-[#2d8a82] text-white text-[13px] font-semibold font-Poppins transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        <AiOutlineSave size={16} />
                        {isSaving ? "Saving…" : existingLayout ? "Save Changes" : "Create Banner"}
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

            {/* Live preview */}
            {showPreview && (
                <div className="mb-6">
                    <p className="text-[12px] font-semibold font-Poppins text-gray-400 uppercase tracking-wider mb-2">
                        Live Preview
                    </p>
                    <HeroPreview title={title} subTitle={subTitle} imageUrl={imagePreview} />
                </div>
            )}

            {/* Editor form */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left — text fields */}
                <div className="space-y-5">
                    {/* Title */}
                    <div className="p-5 rounded-xl border border-gray-200 dark:border-[#ffffff1c] bg-gray-50 dark:bg-[#1a2a4a]">
                        <label className="block text-[13px] font-semibold font-Poppins text-gray-600 dark:text-gray-300 mb-1">
                            Hero Title <span className="text-red-500">*</span>
                        </label>
                        <p className="text-[11px] font-Poppins text-gray-400 mb-2">
                            The main headline displayed on the homepage
                        </p>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => dispatch({ type: "SET_TITLE", payload: e.target.value })}
                            placeholder="e.g. Improve Your Online Learning Experience"
                            maxLength={120}
                            className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#111c43] text-black dark:text-white text-[13px] font-Poppins outline-none focus:border-[#37a39a] transition-colors"
                        />
                        <p className="text-[11px] text-gray-400 font-Poppins mt-1 text-right">
                            {title.length}/120
                        </p>
                    </div>

                    {/* Subtitle */}
                    <div className="p-5 rounded-xl border border-gray-200 dark:border-[#ffffff1c] bg-gray-50 dark:bg-[#1a2a4a]">
                        <label className="block text-[13px] font-semibold font-Poppins text-gray-600 dark:text-gray-300 mb-1">
                            Subtitle <span className="text-red-500">*</span>
                        </label>
                        <p className="text-[11px] font-Poppins text-gray-400 mb-2">
                            A short description shown below the title
                        </p>
                        <textarea
                            value={subTitle}
                            onChange={(e) => dispatch({ type: "SET_SUBTITLE", payload: e.target.value })}
                            placeholder="e.g. We have 40k+ online courses & 500k+ registered students. Find your desired courses from them."
                            rows={4}
                            maxLength={300}
                            className="w-full px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#111c43] text-black dark:text-white text-[13px] font-Poppins outline-none focus:border-[#37a39a] transition-colors resize-none"
                        />
                        <p className="text-[11px] text-gray-400 font-Poppins mt-1 text-right">
                            {subTitle.length}/300
                        </p>
                    </div>

                    {/* Current values summary */}
                    {existingLayout && (
                        <div className="p-4 rounded-xl border border-gray-200 dark:border-[#ffffff1c] bg-white dark:bg-[#111c43]">
                            <p className="text-[12px] font-semibold font-Poppins text-gray-400 uppercase tracking-wider mb-3">
                                Current Live Values
                            </p>
                            <div className="space-y-2">
                                <div>
                                    <span className="text-[11px] font-Poppins text-gray-400">Title:</span>
                                    <p className="text-[13px] font-Poppins text-black dark:text-white mt-0.5">
                                        {existingLayout.banner?.title || "—"}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-[11px] font-Poppins text-gray-400">Subtitle:</span>
                                    <p className="text-[13px] font-Poppins text-black dark:text-white mt-0.5 line-clamp-2">
                                        {existingLayout.banner?.subTitle || "—"}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right — image upload */}
                <div className="p-5 rounded-xl border border-gray-200 dark:border-[#ffffff1c] bg-gray-50 dark:bg-[#1a2a4a]">
                    <label className="block text-[13px] font-semibold font-Poppins text-gray-600 dark:text-gray-300 mb-1">
                        Banner Image <span className="text-red-500">*</span>
                    </label>
                    <p className="text-[11px] font-Poppins text-gray-400 mb-4">
                        Recommended: square image, min 400×400px, max 5 MB (JPG/PNG/WebP)
                    </p>

                    {/* Image preview area */}
                    <div
                        onClick={() => fileInputRef.current?.click()}
                        className="relative w-full aspect-square max-w-[280px] mx-auto rounded-2xl overflow-hidden border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-[#37a39a] dark:hover:border-[#37a39a] transition-colors cursor-pointer group bg-white dark:bg-[#111c43]"
                    >
                        {imagePreview ? (
                            <>
                                <Image
                                    src={imagePreview}
                                    alt="Banner preview"
                                    fill
                                    className="object-cover"
                                    sizes="280px"
                                    unoptimized={imagePreview.startsWith("data:")}
                                />
                                {/* Hover overlay */}
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                                    <AiOutlineCamera size={28} className="text-white" />
                                    <span className="text-[12px] font-Poppins text-white font-semibold">
                                        Change Image
                                    </span>
                                </div>
                            </>
                        ) : (
                            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-gray-400">
                                <div className="w-14 h-14 rounded-full bg-gray-100 dark:bg-[#1a2a4a] flex items-center justify-center group-hover:bg-[#37a39a]/10 transition-colors">
                                    <AiOutlineCamera size={24} className="group-hover:text-[#37a39a] transition-colors" />
                                </div>
                                <div className="text-center">
                                    <p className="text-[13px] font-Poppins font-semibold group-hover:text-[#37a39a] transition-colors">
                                        Click to upload
                                    </p>
                                    <p className="text-[11px] font-Poppins mt-0.5">
                                        JPG, PNG or WebP · max 5 MB
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={handleImageChange}
                    />

                    {imagePreview && (
                        <div className="mt-3 flex justify-center">
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="text-[12px] font-Poppins text-[#37a39a] hover:underline"
                            >
                                Replace image
                            </button>
                        </div>
                    )}

                    {/* New image badge */}
                    {imageBase64 && (
                        <div className="mt-3 flex items-center justify-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-amber-400" />
                            <span className="text-[11px] font-Poppins text-amber-600 dark:text-amber-400">
                                New image selected — save to apply
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {/* Bottom save bar */}
            <div className="mt-8 flex items-center justify-between pt-5 border-t border-gray-200 dark:border-[#ffffff1c]">
                <p className="text-[12px] font-Poppins text-gray-400">
                    {existingLayout
                        ? "Changes are applied to the live homepage immediately after saving."
                        : "This will create the hero banner on the live homepage."}
                </p>
                <button
                    onClick={handleSave}
                    disabled={isSaving || (!isDirty && !!existingLayout)}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#37a39a] hover:bg-[#2d8a82] text-white text-[13px] font-semibold font-Poppins transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                >
                    <AiOutlineSave size={16} />
                    {isSaving ? "Saving…" : existingLayout ? "Save Changes" : "Create Banner"}
                </button>
            </div>
        </div>
    );
};

export default HeroEditor;
