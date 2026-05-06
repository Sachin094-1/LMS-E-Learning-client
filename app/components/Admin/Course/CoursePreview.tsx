'use client';

import { styles } from '@/app/styles/style';
import CoursePlayer from '@/app/utils/CoursePlayer';
import Image from 'next/image';
import { FC } from 'react';
import { MdOutlineOndemandVideo } from 'react-icons/md';

type Benefit = { title: string };
type Prerequisite = { title: string };
type ContentLink = { title: string; url: string };
type CourseSection = {
    videoTitle: string;
    videoUrl: string;
    description: string;
    videoSection: string;
    videoLength: string;
    links: ContentLink[];
};
type CourseInfo = {
    name: string;
    description: string;
    price: string;
    estimatedPrice: string;
    tags: string;
    level: string;
    category: string;
    demoUrl: string;
    thumbnail: string;
};

type Props = {
    active: number;
    setActive: (active: number) => void;
    courseInfo: CourseInfo;
    benefits: Benefit[];
    prerequisites: Prerequisite[];
    sections: CourseSection[];
    handleCourseCreate: () => void;
    isSubmitting?: boolean;
};

const CoursePreview: FC<Props> = ({
    setActive,
    active,
    courseInfo,
    benefits,
    prerequisites,
    sections,
    handleCourseCreate,
    isSubmitting = false,
}) => {
    const price = Number(courseInfo.price) || 0;
    const estimatedPrice = Number(courseInfo.estimatedPrice) || 0;
    const discountPercentage =
        estimatedPrice > 0 && estimatedPrice > price
            ? Math.round(((estimatedPrice - price) / estimatedPrice) * 100)
            : 0;

    // Bug fix #1: removed unused prevButton and createCourse wrapper functions —
    // the handlers are called directly via onClick below.

    return (
        <div className="w-full">
            {/* Demo video */}
            {courseInfo.demoUrl && (
                <div className="w-full mb-6">
                    <CoursePlayer
                        videoUrl={courseInfo.demoUrl}
                        title={courseInfo.name}
                    />
                </div>
            )}

            {/* Course header */}
            <div className="flex gap-6 mb-6">
                {/* Bug fix #2: use Next.js <Image> instead of <img> for optimised loading */}
                {courseInfo.thumbnail && (
                    <div className="relative w-40 h-28 shrink-0 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
                        <Image
                            src={courseInfo.thumbnail}
                            alt="thumbnail"
                            fill
                            className="object-cover"
                            sizes="160px"
                            // thumbnail may be a base64 data URL before upload — unoptimised is fine here
                            unoptimized={courseInfo.thumbnail.startsWith('data:')}
                        />
                    </div>
                )}
                <div>
                    <h2 className="text-[20px] font-semibold font-Poppins text-black dark:text-white">
                        {courseInfo.name}
                    </h2>
                    <p className="text-[13px] text-gray-500 dark:text-gray-400 font-Poppins mt-1">
                        {courseInfo.description}
                    </p>
                    <div className="flex gap-4 mt-3 flex-wrap items-center">
                        <span className="text-[13px] font-Poppins text-black dark:text-white">
                            💰 <strong>${courseInfo.price}</strong>
                            {estimatedPrice > 0 && (
                                <span className="line-through text-gray-400 ml-2">
                                    ${courseInfo.estimatedPrice}
                                </span>
                            )}
                        </span>
                        {discountPercentage > 0 && (
                            <span className="text-[12px] font-Poppins text-green-500 font-semibold">
                                {discountPercentage}% off
                            </span>
                        )}
                        <span className="text-[13px] font-Poppins text-black dark:text-white">
                            📶 {courseInfo.level}
                        </span>
                        <span className="text-[13px] font-Poppins text-black dark:text-white">
                            🏷️ {courseInfo.tags}
                        </span>
                        {courseInfo.category && (
                            <span className="text-[13px] font-Poppins text-black dark:text-white">
                                📂 {courseInfo.category}
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* Benefits */}
            <div className="mb-5">
                <h3 className="text-[15px] font-semibold font-Poppins text-black dark:text-white mb-2">
                    Benefits
                </h3>
                <ul className="list-disc list-inside space-y-1">
                    {benefits.map((b, i) => (
                        <li key={i} className="text-[13px] font-Poppins text-gray-600 dark:text-gray-300">
                            {b.title}
                        </li>
                    ))}
                </ul>
            </div>

            {/* Prerequisites */}
            <div className="mb-5">
                <h3 className="text-[15px] font-semibold font-Poppins text-black dark:text-white mb-2">
                    Prerequisites
                </h3>
                <ul className="list-disc list-inside space-y-1">
                    {prerequisites.map((p, i) => (
                        <li key={i} className="text-[13px] font-Poppins text-gray-600 dark:text-gray-300">
                            {p.title}
                        </li>
                    ))}
                </ul>
            </div>

            {/* Course content */}
            <div className="mb-8">
                <h3 className="text-[15px] font-semibold font-Poppins text-black dark:text-white mb-3">
                    Course Content ({sections.length} section{sections.length !== 1 ? 's' : ''})
                </h3>
                <div className="space-y-3">
                    {sections.map((s, i) => (
                        <div
                            key={i}
                            className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 dark:border-[#ffffff1c] bg-gray-50 dark:bg-[#1a2a4a]"
                        >
                            {/* Bug fix #3: flex-shrink-0 → shrink-0 (Tailwind v4) */}
                            <MdOutlineOndemandVideo size={20} className="text-[#37a39a] shrink-0" />
                            <div>
                                <p className="text-[13px] font-semibold font-Poppins text-black dark:text-white">
                                    {s.videoTitle}
                                </p>
                                <p className="text-[11px] text-gray-400 font-Poppins">
                                    {s.videoSection}{s.videoLength ? ` · ${s.videoLength} min` : ''}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Navigation */}
            {/* Bug fix #4: !w-auto → w-auto!, !bg-gray-500 → bg-gray-500! (Tailwind v4 important syntax) */}
            <div className="flex justify-between">
                <button
                    onClick={() => setActive(active - 1)}
                    className={`${styles.button} w-auto! px-8 bg-gray-500!`}
                >
                    ← Prev
                </button>
                <button
                    onClick={handleCourseCreate}
                    disabled={isSubmitting}
                    className={`${styles.button} w-auto! px-8 ${isSubmitting ? 'opacity-60 cursor-not-allowed' : ''}`}
                >
                    {isSubmitting ? 'Creating...' : 'Create Course'}
                </button>
            </div>
        </div>
    );
};

export default CoursePreview;
