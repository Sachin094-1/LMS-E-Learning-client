"use client";

import Header from "@/app/components/Header";
import Heading from "@/app/utils/Heading";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FC, Suspense, useState } from "react";
import { AiOutlineCheck } from "react-icons/ai";
import { MdOutlineOndemandVideo } from "react-icons/md";

// ─── Inner component (uses useSearchParams — must be inside Suspense) ─────────

const SuccessContent: FC<{
  onOpenLogin: () => void;
}> = ({ onOpenLogin: _onOpenLogin }) => {
  const searchParams = useSearchParams();
  const courseName = searchParams?.get("course") ?? "your course";
  const courseId = searchParams?.get("courseId") ?? "";

  return (
    <div className="w-full min-h-screen bg-gray-50 dark:bg-[#0d1535] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg">

        {/* Success card */}
        <div className="bg-white dark:bg-[#1a2a4a] rounded-2xl border border-gray-200 dark:border-[#ffffff1c] shadow-xl overflow-hidden">

          {/* Green header */}
          <div className="bg-linear-to-r from-[#37a39a] to-[#2d8a82] px-8 py-10 text-center">
            {/* Animated checkmark */}
            <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-5">
              <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center">
                <AiOutlineCheck size={32} className="text-[#37a39a]" />
              </div>
            </div>
            <h1 className="font-Josefin font-bold text-[26px] text-white mb-2">
              Payment Successful!
            </h1>
            <p className="font-Poppins text-[14px] text-white/85">
              Your enrollment is confirmed and active
            </p>
          </div>

          {/* Body */}
          <div className="px-8 py-7">

            {/* Course enrolled */}
            <div className="flex items-center gap-4 p-4 rounded-xl bg-gray-50 dark:bg-[#0d1535] border border-gray-200 dark:border-[#ffffff0f] mb-6">
              <div className="w-12 h-12 rounded-xl bg-[#37a39a]/10 flex items-center justify-center shrink-0">
                <MdOutlineOndemandVideo size={22} className="text-[#37a39a]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-Poppins text-[11px] text-gray-400 uppercase tracking-wider mb-0.5">
                  Course Enrolled
                </p>
                <p className="font-Poppins font-semibold text-[14px] text-black dark:text-white truncate">
                  {courseName}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-[11px] font-semibold font-Poppins shrink-0">
                ✓ Active
              </span>
            </div>

            {/* What's next */}
            <div className="mb-7">
              <p className="font-Poppins font-semibold text-[12px] text-gray-400 uppercase tracking-wider mb-4">
                What&apos;s Next
              </p>
              <ul className="space-y-3">
                {[
                  "A confirmation email has been sent to your inbox",
                  "Access your course from your profile page",
                  "Learn at your own pace — progress is saved automatically",
                  "Complete all lessons to earn your certificate",
                ].map((step, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-[#37a39a] flex items-center justify-center text-white font-bold font-Poppins text-[11px] shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <p className="font-Poppins text-[13px] text-gray-600 dark:text-gray-300 leading-relaxed">
                      {step}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            {/* CTAs */}
            <div className="flex flex-col gap-3">
              {courseId && (
                <Link href={`/course/${courseId}`}>
                  <button className="w-full py-3 rounded-xl bg-[#37a39a] hover:bg-[#2d8a82] text-white font-semibold font-Poppins text-[14px] transition-colors">
                    Start Learning Now →
                  </button>
                </Link>
              )}
              <Link href="/my-courses">
                <button className="w-full py-3 rounded-xl border border-gray-200 dark:border-[#ffffff1c] text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#0d1535] font-Poppins text-[14px] transition-colors">
                  Go to My Courses
                </button>
              </Link>
              <Link href="/courses">
                <button className="w-full py-2.5 text-[#37a39a] hover:underline font-Poppins text-[13px] transition-colors">
                  Browse More Courses
                </button>
              </Link>
            </div>
          </div>
        </div>

        {/* Support note */}
        <p className="text-center font-Poppins text-[12px] text-gray-400 mt-5">
          Questions?{" "}
          <a
            href="mailto:support@lmselearning.com"
            className="text-[#37a39a] hover:underline"
          >
            support@lmselearning.com
          </a>
        </p>
      </div>
    </div>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────

const PaymentSuccessPage: FC = () => {
  const [open, setOpen] = useState(false);
  const [route, setRoute] = useState("Login");

  return (
    <>
      <Heading
        title="Payment Successful — LMS E-Learning"
        description="Your course enrollment is confirmed"
        keywords="payment, success, enrollment, LMS"
      />
      <Header
        open={open}
        setOpen={setOpen}
        activeItem={-1}
        route={route}
        setRoute={setRoute}
      />
      <Suspense fallback={<div className="w-full min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-[#37a39a] border-t-transparent rounded-full animate-spin" /></div>}>
        <SuccessContent onOpenLogin={() => { setRoute("Login"); setOpen(true); }} />
      </Suspense>
    </>
  );
};

export default PaymentSuccessPage;
