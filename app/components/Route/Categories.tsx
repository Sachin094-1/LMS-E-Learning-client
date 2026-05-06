"use client";

import { useGetLayoutQuery } from "@/redux/features/layout/layoutApi";
import Link from "next/link";
import { FC } from "react";
import { MdOutlineCategory } from "react-icons/md";

type CategoryItem = {
  _id: string;
  title: string;
};

type CategoriesLayout = {
  categories: CategoryItem[];
};

// Deterministic colour palette cycling through categories
const COLOURS = [
  "bg-blue-500",
  "bg-emerald-500",
  "bg-violet-500",
  "bg-amber-500",
  "bg-rose-500",
  "bg-cyan-500",
  "bg-orange-500",
  "bg-indigo-500",
  "bg-teal-500",
  "bg-pink-500",
  "bg-lime-500",
  "bg-sky-500",
];

const Categories: FC = () => {
  const { data, isLoading } = useGetLayoutQuery("Categories");
  const layout = data?.layout as CategoriesLayout | null | undefined;
  const categories = layout?.categories ?? [];

  if (isLoading || categories.length === 0) return null;

  return (
    <section className="w-full py-16 bg-gray-50 dark:bg-[#0d1535]">
      <div className="w-[92%] mx-auto">
        {/* Section heading */}
        <div className="text-center mb-10">
          <h2 className="font-Josefin font-bold text-[28px] 800px:text-[36px] text-black dark:text-white">
            Browse by{" "}
            <span className="text-[#37a39a]">Category</span>
          </h2>
          <p className="font-Poppins text-[15px] text-gray-500 dark:text-gray-400 mt-3 max-w-[480px] mx-auto">
            Explore our wide range of courses across{" "}
            {categories.length} categories
          </p>
        </div>

        {/* Category grid */}
        <div className="grid grid-cols-2 400px:grid-cols-3 800px:grid-cols-4 1200px:grid-cols-6 gap-4">
          {categories.map((cat, idx) => (
            <Link
              key={cat._id}
              href={`/courses?category=${encodeURIComponent(cat.title)}`}
            >
              <div className="group flex flex-col items-center gap-3 p-5 rounded-2xl bg-white dark:bg-[#1a2a4a] border border-gray-100 dark:border-[#ffffff1c] hover:border-[#37a39a] dark:hover:border-[#37a39a] hover:shadow-md transition-all cursor-pointer">
                {/* Icon circle */}
                <div
                  className={`w-12 h-12 rounded-full ${COLOURS[idx % COLOURS.length]} flex items-center justify-center text-white group-hover:scale-110 transition-transform`}
                >
                  <MdOutlineCategory size={22} />
                </div>
                {/* Label */}
                <p className="font-Poppins text-[13px] font-medium text-center text-gray-700 dark:text-gray-300 group-hover:text-[#37a39a] transition-colors leading-snug">
                  {cat.title}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Categories;
