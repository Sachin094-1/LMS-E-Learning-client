"use client";
import Link from "next/link";
import { FC } from "react";
import { BiSearch } from "react-icons/bi";

const Hero: FC = () => {
  return (
    <div className="w-full min-h-screen flex items-center relative overflow-hidden">
      {/* Animated background */}
      <div className="hero_animation absolute inset-0 pointer-events-none" />

      <div className="w-[95%] 800px:w-[92%] mx-auto flex flex-col 800px:flex-row items-center justify-between gap-12 py-28 800px:py-0 z-10">
        {/* Left — text */}
        <div className="flex-1 text-center 800px:text-left">
          <h1 className="font-Josefin font-bold text-[32px] 800px:text-[48px] 1200px:text-[56px] leading-tight text-black dark:text-white">
            Improve Your Online{" "}
            <span className="text-[#37a39a]">Learning Experience</span>
          </h1>

          <p className="font-Poppins text-[15px] 800px:text-[17px] text-gray-600 dark:text-gray-300 mt-5 max-w-[500px] mx-auto 800px:mx-0 leading-relaxed">
            We have{" "}
            <span className="font-semibold text-black dark:text-white">
              500+
            </span>{" "}
            online courses &amp; 500K+ registered students. Find your desired
            course from them.
          </p>

          {/* Search bar */}
          <div className="mt-8 flex items-center bg-white dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded-full shadow-md overflow-hidden max-w-[480px] mx-auto 800px:mx-0">
            <input
              type="text"
              placeholder="Search courses..."
              className="flex-1 px-5 py-3 bg-transparent text-black dark:text-white placeholder-gray-400 dark:placeholder-gray-500 font-Poppins text-[15px] outline-none"
            />
            <button className="bg-[#37a39a] hover:bg-[#2d8a82] transition-colors text-white px-5 py-3 flex items-center gap-1 font-Poppins font-medium text-[15px] whitespace-nowrap">
              <BiSearch size={18} />
              Search
            </button>
          </div>

          {/* Stats */}
          <div className="mt-10 flex items-center justify-center 800px:justify-start gap-8">
            <Stat value="500+" label="Courses" />
            <div className="w-px h-10 bg-gray-300 dark:bg-gray-600" />
            <Stat value="500K+" label="Students" />
            <div className="w-px h-10 bg-gray-300 dark:bg-gray-600" />
            <Stat value="4.9★" label="Rating" />
          </div>

          {/* CTAs */}
          <div className="mt-10 flex flex-col 400px:flex-row gap-4 justify-center 800px:justify-start">
            <Link href="/courses">
              <span className="inline-block bg-[#37a39a] hover:bg-[#2d8a82] transition-colors text-white font-Poppins font-medium px-8 py-3 rounded-full text-[16px] cursor-pointer">
                Explore Courses
              </span>
            </Link>
            <Link href="/about">
              <span className="inline-block border border-[#37a39a] text-[#37a39a] hover:bg-[#37a39a] hover:text-white transition-colors font-Poppins font-medium px-8 py-3 rounded-full text-[16px] cursor-pointer">
                Learn More
              </span>
            </Link>
          </div>
        </div>

        {/* Right — illustration card */}
        <div className="flex-1 flex justify-center 800px:justify-end">
          <div className="relative w-[300px] 800px:w-[380px] 1200px:w-[440px]">
            {/* Glow */}
            <div className="absolute inset-0 rounded-full bg-[#37a39a] opacity-10 blur-3xl scale-110" />

            <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-6 border border-gray-100 dark:border-gray-700">
              {/* Card header */}
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-full bg-[#37a39a] flex items-center justify-center text-white font-bold text-lg font-Josefin">
                  L
                </div>
                <div>
                  <p className="font-Poppins font-semibold text-black dark:text-white text-[15px]">
                    LMS E-Learning
                  </p>
                  <p className="font-Poppins text-gray-400 text-[12px]">
                    Your learning partner
                  </p>
                </div>
              </div>

              <Link href="/courses">
                <span className="mt-4 block text-center font-Poppins text-[13px] text-[#37a39a] hover:underline cursor-pointer">
                  View all courses →
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Stat: FC<{ value: string; label: string }> = ({ value, label }) => (
  <div className="text-center">
    <p className="font-Josefin font-bold text-[22px] text-black dark:text-white">
      {value}
    </p>
    <p className="font-Poppins text-[13px] text-gray-500 dark:text-gray-400">
      {label}
    </p>
  </div>
);

export default Hero;
