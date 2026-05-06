"use client";

import { useGetLayoutQuery } from "@/redux/features/layout/layoutApi";
import { FC, useState } from "react";
import { HiChevronDown, HiChevronUp } from "react-icons/hi";

type FaqItem = {
  _id: string;
  question: string;
  answer: string;
};

type FaqLayout = {
  faq: FaqItem[];
};

const FAQ: FC = () => {
  const { data, isLoading } = useGetLayoutQuery("FAQ");
  const layout = data?.layout as FaqLayout | null | undefined;
  const items = layout?.faq ?? [];

  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const toggle = (idx: number) =>
    setOpenIdx((prev) => (prev === idx ? null : idx));

  if (isLoading || items.length === 0) return null;

  return (
    <section className="w-full py-16 bg-white dark:bg-[#111c43]">
      <div className="w-[92%] 800px:w-[75%] mx-auto">
        {/* Section heading */}
        <div className="text-center mb-10">
          <h2 className="font-Josefin font-bold text-[28px] 800px:text-[36px] text-black dark:text-white">
            Frequently Asked{" "}
            <span className="text-[#37a39a]">Questions</span>
          </h2>
          <p className="font-Poppins text-[15px] text-gray-500 dark:text-gray-400 mt-3">
            Everything you need to know about our platform
          </p>
        </div>

        {/* Accordion */}
        <div className="space-y-3">
          {items.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item._id}
                className={`rounded-xl border transition-colors overflow-hidden ${
                  isOpen
                    ? "border-[#37a39a]"
                    : "border-gray-200 dark:border-[#ffffff1c]"
                } bg-white dark:bg-[#1a2a4a]`}
              >
                {/* Question row */}
                <button
                  onClick={() => toggle(idx)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
                  aria-expanded={isOpen}
                >
                  <span
                    className={`font-Poppins text-[15px] font-medium ${
                      isOpen
                        ? "text-[#37a39a]"
                        : "text-black dark:text-white"
                    }`}
                  >
                    {item.question}
                  </span>
                  <span className="shrink-0 text-gray-400">
                    {isOpen ? (
                      <HiChevronUp size={18} />
                    ) : (
                      <HiChevronDown size={18} />
                    )}
                  </span>
                </button>

                {/* Answer */}
                {isOpen && (
                  <div className="px-5 pb-5 border-t border-gray-100 dark:border-[#ffffff0f] pt-3">
                    <p className="font-Poppins text-[14px] text-gray-600 dark:text-gray-300 leading-relaxed">
                      {item.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
