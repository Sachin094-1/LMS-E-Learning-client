"use client";

import Image from "next/image";
import Link from "next/link";
import { FC } from "react";
import { AiFillStar, AiOutlineStar } from "react-icons/ai";
import { BiUser } from "react-icons/bi";

export type CourseCardData = {
  _id: string;
  name: string;
  price: number;
  estimatedPrice?: number;
  level: string;
  tags: string;
  ratings: number;
  purchased: number;
  thumbnail?: { url: string };
};

type Props = {
  course: CourseCardData;
  onEnroll: (course: CourseCardData) => void;
};

// ─── Star rating helper ───────────────────────────────────────────────────────

const StarRating: FC<{ rating: number }> = ({ rating }) => {
  const full = Math.floor(rating);
  const empty = 5 - full;
  return (
    <span className="flex items-center gap-0.5">
      {Array.from({ length: full }).map((_, i) => (
        <AiFillStar key={`f${i}`} size={13} className="text-amber-400" />
      ))}
      {Array.from({ length: empty }).map((_, i) => (
        <AiOutlineStar key={`e${i}`} size={13} className="text-amber-400" />
      ))}
    </span>
  );
};

// ─── Level badge colours ──────────────────────────────────────────────────────

const LEVEL_COLOUR: Record<string, string> = {
  Beginner: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  Intermediate: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  Advanced: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
};

const levelColour = (level: string) =>
  LEVEL_COLOUR[level] ??
  "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400";

// ─── Component ────────────────────────────────────────────────────────────────

const CourseCard: FC<Props> = ({ course, onEnroll }) => {
  const discount =
    course.estimatedPrice && course.estimatedPrice > course.price
      ? Math.round(
          ((course.estimatedPrice - course.price) / course.estimatedPrice) *
            100,
        )
      : null;

  return (
    <div className="group flex flex-col rounded-2xl border border-gray-200 dark:border-[#ffffff1c] bg-white dark:bg-[#1a2a4a] overflow-hidden hover:shadow-lg hover:border-[#37a39a] dark:hover:border-[#37a39a] transition-all">
      {/* Thumbnail */}
      <Link href={`/course/${course._id}`} className="block relative w-full aspect-video bg-gray-100 dark:bg-[#111c43] overflow-hidden shrink-0">
        {course.thumbnail?.url ? (
          <Image
            src={course.thumbnail.url}
            alt={course.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-[32px] font-bold font-Josefin text-[#37a39a] opacity-30">
              {course.name.charAt(0)}
            </span>
          </div>
        )}
        {/* Discount badge */}
        {discount && (
          <span className="absolute top-2 left-2 bg-[#37a39a] text-white text-[11px] font-semibold font-Poppins px-2 py-0.5 rounded-full">
            -{discount}%
          </span>
        )}
      </Link>

      {/* Body */}
      <div className="flex flex-col flex-1 p-4 gap-3">
        {/* Title */}
        <Link href={`/course/${course._id}`}>
          <h3 className="font-Poppins font-semibold text-[14px] text-black dark:text-white line-clamp-2 group-hover:text-[#37a39a] transition-colors leading-snug">
            {course.name}
          </h3>
        </Link>

        {/* Tags + level */}
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={`text-[11px] font-Poppins font-medium px-2 py-0.5 rounded-full ${levelColour(course.level)}`}
          >
            {course.level}
          </span>
          {course.tags && (
            <span className="text-[11px] font-Poppins text-gray-400 truncate">
              {course.tags.split(",")[0].trim()}
            </span>
          )}
        </div>

        {/* Rating + students */}
        <div className="flex items-center gap-3 text-[12px] font-Poppins text-gray-500 dark:text-gray-400">
          <span className="flex items-center gap-1">
            <StarRating rating={course.ratings ?? 0} />
            <span className="ml-0.5">{(course.ratings ?? 0).toFixed(1)}</span>
          </span>
          <span className="flex items-center gap-1">
            <BiUser size={13} />
            {course.purchased ?? 0} students
          </span>
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Price + CTA */}
        <div className="flex items-center justify-between mt-1">
          <div className="flex items-baseline gap-2">
            <span className="font-Poppins font-bold text-[16px] text-black dark:text-white">
              {course.price === 0 ? "Free" : `$${course.price}`}
            </span>
            {course.estimatedPrice && course.estimatedPrice > course.price && (
              <span className="font-Poppins text-[12px] text-gray-400 line-through">
                ${course.estimatedPrice}
              </span>
            )}
          </div>
          <button
            onClick={() => onEnroll(course)}
            className="px-4 py-1.5 rounded-lg bg-[#37a39a] hover:bg-[#2d8a82] text-white text-[12px] font-semibold font-Poppins transition-colors"
          >
            {course.price === 0 ? "Enroll Free" : "Buy Now"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
