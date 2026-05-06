'use client';

import Header from '@/app/components/Header';
import Heading from '@/app/utils/Heading';
import { useGetLayoutQuery } from '@/redux/features/layout/layoutApi';
import Link from 'next/link';
import { FC, useState } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

type ContentSection = { _id: string; heading: string; body: string };
type PolicyLayout = { policy: { title: string; lastUpdated: string; sections: ContentSection[] } };

// ─── Loading skeleton ─────────────────────────────────────────────────────────

const PolicySkeleton: FC = () => (
    <div className="w-full min-h-screen bg-white dark:bg-[#111c43] animate-pulse">
        <div className="w-full py-16 border-b border-gray-100 dark:border-[#ffffff0f]">
            <div className="w-[92%] 800px:w-[75%] mx-auto text-center space-y-4">
                <div className="h-10 bg-gray-200 dark:bg-[#1a2a4a] rounded-lg w-64 mx-auto" />
                <div className="h-4 bg-gray-200 dark:bg-[#1a2a4a] rounded w-48 mx-auto" />
            </div>
        </div>
        <div className="w-[92%] 800px:w-[75%] mx-auto py-14 space-y-5">
            {[1, 2, 3].map((i) => (
                <div key={i} className="p-6 rounded-xl border border-gray-100 dark:border-[#ffffff0f] bg-gray-50 dark:bg-[#1a2a4a] space-y-3">
                    <div className="h-5 bg-gray-200 dark:bg-[#111c43] rounded w-48" />
                    <div className="h-4 bg-gray-200 dark:bg-[#111c43] rounded w-full" />
                    <div className="h-4 bg-gray-200 dark:bg-[#111c43] rounded w-5/6" />
                </div>
            ))}
        </div>
    </div>
);

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Format a date string in a timezone-safe way.
 * Uses UTC methods so server and client always produce the same output
 * regardless of the server's or browser's local timezone.
 */
const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];

function formatDate(dateStr: string): string {
    if (!dateStr) return "";
    try {
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return dateStr;
        return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
    } catch {
        return dateStr;
    }
}

// ─── Content ──────────────────────────────────────────────────────────────────

const PolicyContent: FC = () => {
    const { data, isLoading } = useGetLayoutQuery("Policy");
    const layout = data?.layout as PolicyLayout | null | undefined;
    const policy = layout?.policy;

    if (isLoading) return <PolicySkeleton />;

    if (!policy || !policy.title) {
        return (
            <div className="w-full min-h-[60vh] bg-white dark:bg-[#111c43] flex flex-col items-center justify-center gap-4 px-6">
                <div className="w-16 h-16 rounded-full bg-[#37a39a]/10 flex items-center justify-center">
                    <span className="text-[#37a39a] text-3xl font-bold font-Josefin">!</span>
                </div>
                <p className="text-[16px] font-Poppins text-gray-500 dark:text-gray-400 text-center">
                    The Policy page hasn&apos;t been configured yet.
                </p>
                <Link
                    href="/admin/policy"
                    className="text-[13px] font-Poppins text-[#37a39a] hover:underline"
                >
                    Configure it in the admin panel →
                </Link>
            </div>
        );
    }

    return (
        <div className="w-full min-h-screen bg-white dark:bg-[#111c43]">
            {/* Hero section */}
            <div className="w-full bg-linear-to-br from-[#37a39a]/10 to-transparent dark:from-[#37a39a]/5 border-b border-gray-100 dark:border-[#ffffff0f] py-16">
                <div className="w-[92%] 800px:w-[75%] mx-auto text-center">
                    <h1 className="font-Josefin font-bold text-[32px] 800px:text-[44px] text-black dark:text-white mb-4 leading-tight">
                        {policy.title}
                    </h1>
                    {policy.lastUpdated && (
                        <p className="font-Poppins text-[14px] text-gray-400 dark:text-gray-500">
                            Last updated:{" "}
                            <span className="text-[#37a39a] font-medium">
                                {formatDate(policy.lastUpdated)}
                            </span>
                        </p>
                    )}
                </div>
            </div>

            {/* Sections */}
            {policy.sections && policy.sections.length > 0 && (
                <div className="w-[92%] 800px:w-[75%] mx-auto py-14 space-y-6">
                    {policy.sections.map((section, idx) => (
                        <div
                            key={section._id}
                            className="p-6 800px:p-8 rounded-xl border border-gray-100 dark:border-[#ffffff0f] bg-gray-50 dark:bg-[#1a2a4a]"
                        >
                            <h2 className="font-Josefin font-bold text-[20px] 800px:text-[22px] text-black dark:text-white mb-3 flex items-center gap-3">
                                <span className="w-7 h-7 rounded-full bg-[#37a39a]/10 text-[#37a39a] text-[12px] font-bold font-Poppins flex items-center justify-center shrink-0">
                                    {idx + 1}
                                </span>
                                {section.heading}
                            </h2>
                            <p className="font-Poppins text-[14px] 800px:text-[15px] text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                                {section.body}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

// ─── Page ─────────────────────────────────────────────────────────────────────

const Page: FC = () => {
    const [open, setOpen] = useState(false);
    const [route, setRoute] = useState('Login');

    return (
        <>
            <Heading
                title="Policy - LMS E-Learning"
                description="Privacy policy and terms of service for our LMS platform"
                keywords="policy, privacy, terms, LMS, e-learning"
            />
            <Header
                open={open}
                setOpen={setOpen}
                activeItem={3}
                route={route}
                setRoute={setRoute}
            />
            <PolicyContent />
        </>
    );
};

export default Page;
