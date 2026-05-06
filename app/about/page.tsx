"use client";

import Header from "@/app/components/Header";
import Heading from "@/app/utils/Heading";
import { useGetLayoutQuery } from "@/redux/features/layout/layoutApi";
import Link from "next/link";
import { FC, useState } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

type ContentSection = { _id: string; heading: string; body: string };
type AboutLayout = {
  about: { title: string; subtitle: string; sections: ContentSection[] };
};

// ─── Loading skeleton ─────────────────────────────────────────────────────────

const AboutSkeleton: FC = () => (
  <div className="w-full min-h-screen bg-white dark:bg-[#111c43] animate-pulse">
    {/* Hero skeleton */}
    <div className="w-full py-16 border-b border-gray-100 dark:border-[#ffffff0f]">
      <div className="w-[92%] 800px:w-[75%] mx-auto text-center space-y-4">
        <div className="h-10 bg-gray-200 dark:bg-[#1a2a4a] rounded-lg w-64 mx-auto" />
        <div className="h-4 bg-gray-200 dark:bg-[#1a2a4a] rounded w-96 mx-auto" />
        <div className="h-4 bg-gray-200 dark:bg-[#1a2a4a] rounded w-80 mx-auto" />
      </div>
    </div>
    {/* Cards skeleton */}
    <div className="w-[92%] 800px:w-[75%] mx-auto py-14 space-y-5">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="p-6 rounded-xl border border-gray-100 dark:border-[#ffffff0f] bg-gray-50 dark:bg-[#1a2a4a] space-y-3"
        >
          <div className="h-5 bg-gray-200 dark:bg-[#111c43] rounded w-48" />
          <div className="h-4 bg-gray-200 dark:bg-[#111c43] rounded w-full" />
          <div className="h-4 bg-gray-200 dark:bg-[#111c43] rounded w-5/6" />
        </div>
      ))}
    </div>
  </div>
);

// ─── Content ──────────────────────────────────────────────────────────────────

const AboutContent: FC = () => {
  const { data, isLoading } = useGetLayoutQuery("About");
  const layout = data?.layout as AboutLayout | null | undefined;
  const about = layout?.about;

  if (isLoading) return <AboutSkeleton />;

  if (!about || !about.title) {
    return (
      <div className="w-full min-h-[60vh] bg-white dark:bg-[#111c43] flex flex-col items-center justify-center gap-4 px-6">
        <div className="w-16 h-16 rounded-full bg-[#37a39a]/10 flex items-center justify-center">
          <span className="text-[#37a39a] text-3xl font-bold font-Josefin">
            ?
          </span>
        </div>
        <p className="text-[16px] font-Poppins text-gray-500 dark:text-gray-400 text-center">
          The About page hasn&apos;t been configured yet.
        </p>
        <Link
          href="/admin/about"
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
            {about.title.split(" ").map((word, i, arr) =>
              i === arr.length - 1 ? (
                <span key={i} className="text-[#37a39a]">
                  {" "}
                  {word}
                </span>
              ) : (
                <span key={i}>
                  {i > 0 ? " " : ""}
                  {word}
                </span>
              ),
            )}
          </h1>
          <p className="font-Poppins text-[15px] 800px:text-[16px] text-gray-500 dark:text-gray-400 max-w-[600px] mx-auto leading-relaxed">
            {about.subtitle}
          </p>
        </div>
      </div>

      {/* Sections */}
      {about.sections && about.sections.length > 0 && (
        <div className="w-[92%] 800px:w-[75%] mx-auto py-14 space-y-6">
          {about.sections.map((section) => (
            <div
              key={section._id}
              className="p-6 800px:p-8 rounded-xl border border-gray-100 dark:border-[#ffffff0f] bg-gray-50 dark:bg-[#1a2a4a]"
            >
              <h2 className="font-Josefin font-bold text-[20px] 800px:text-[22px] text-black dark:text-white mb-3">
                <span className="inline-block w-1 h-5 bg-[#37a39a] rounded-full mr-3 align-middle" />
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
  const [route, setRoute] = useState("Login");

  return (
    <>
      <Heading
        title="About - LMS E-Learning"
        description="Learn about our LMS platform"
        keywords="about, LMS, e-learning"
      />
      <Header
        open={open}
        setOpen={setOpen}
        activeItem={2}
        route={route}
        setRoute={setRoute}
      />
      <AboutContent />
    </>
  );
};

export default Page;
