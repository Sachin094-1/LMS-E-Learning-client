"use client";

import Header from "@/app/components/Header";
import Loader from "@/app/components/Loader/Loader";
import Footer from "@/app/components/Route/Footer";
import Heading from "@/app/utils/Heading";
import { useGetSingleCourseQuery } from "@/redux/features/courses/coursesApi";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FC, useState } from "react";
import { AiFillStar, AiOutlineCheck, AiOutlineStar } from "react-icons/ai";
import { BiUser } from "react-icons/bi";
import {
    MdOutlineOndemandVideo,
    MdOutlinePlayCircle,
    MdOutlineSignalCellularAlt,
} from "react-icons/md";
import { useSelector } from "react-redux";

// ─── Local types ──────────────────────────────────────────────────────────────

type CourseLink = { title: string; url: string };

type CourseData = {
  _id: string;
  title: string;
  videoSection: string;
  videoLength: number;
  videoUrl: string;
  description: string;
  Links: CourseLink[];
};

type Review = {
  _id: string;
  user: { name: string; avatar?: { url: string } };
  rating: number;
  comment: string;
};

type Course = {
  _id: string;
  name: string;
  description: string;
  price: number;
  estimatedPrice?: number;
  thumbnail?: { url: string };
  tags: string;
  level: string;
  demoUrl: string;
  benefits: { title: string }[];
  prerequisites: { title: string }[];
  reviews: Review[];
  courseData: CourseData[];
  ratings: number;
  purchased: number;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const StarRating: FC<{ rating: number; size?: number }> = ({
  rating,
  size = 14,
}) => (
  <span className="flex items-center gap-0.5">
    {Array.from({ length: 5 }).map((_, i) =>
      i < Math.floor(rating) ? (
        <AiFillStar key={i} size={size} className="text-amber-400" />
      ) : (
        <AiOutlineStar key={i} size={size} className="text-amber-400" />
      )
    )}
  </span>
);

const groupBySections = (courseData: CourseData[]) => {
  const map = new Map<string, CourseData[]>();
  (courseData ?? []).forEach((item) => {
    const section = item?.videoSection || "Main Content";
    if (!map.has(section)) map.set(section, []);
    map.get(section)!.push(item);
  });
  return map;
};

const totalDuration = (courseData: CourseData[]) => {
  const mins = (courseData ?? []).reduce(
    (acc, c) => acc + (c.videoLength || 0),
    0
  );
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};

// ─── Enroll card ──────────────────────────────────────────────────────────────

const EnrollCard: FC<{
  course: Course;
  isLoggedIn: boolean;
  onLogin: () => void;
}> = ({ course, isLoggedIn, onLogin }) => {
  const router = useRouter();
  const discount =
    course.estimatedPrice && course.estimatedPrice > course.price
      ? Math.round(
          ((course.estimatedPrice - course.price) / course.estimatedPrice) *
            100
        )
      : null;

  const handleEnroll = () => {
    if (!isLoggedIn) { onLogin(); return; }
    router.push(`/checkout/${course._id}`);
  };

  return (
    <div className="sticky top-24 bg-white dark:bg-[#1a2a4a] rounded-2xl border border-gray-200 dark:border-[#ffffff1c] shadow-xl overflow-hidden">
      {course.thumbnail?.url && (
        <div className="relative w-full aspect-video">
          <Image
            src={course.thumbnail.url}
            alt={course.name}
            fill
            className="object-cover"
            sizes="400px"
          />
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
            <MdOutlinePlayCircle size={52} className="text-white opacity-90" />
          </div>
        </div>
      )}

      <div className="p-5">
        <div className="flex items-baseline gap-3 mb-4">
          <span className="font-Josefin font-bold text-[28px] text-black dark:text-white">
            {course.price === 0 ? "Free" : `$${course.price}`}
          </span>
          {course.estimatedPrice && course.estimatedPrice > course.price && (
            <span className="font-Poppins text-[16px] text-gray-400 line-through">
              ${course.estimatedPrice}
            </span>
          )}
          {discount && (
            <span className="px-2 py-0.5 rounded-full bg-[#37a39a]/10 text-[#37a39a] text-[12px] font-semibold font-Poppins">
              {discount}% off
            </span>
          )}
        </div>

        {isLoggedIn ? (
          <button
            onClick={handleEnroll}
            className="w-full py-3 rounded-xl bg-[#37a39a] hover:bg-[#2d8a82] text-white font-semibold font-Poppins text-[15px] transition-colors">
            {course.price === 0 ? "Enroll for Free" : "Buy Now"}
          </button>
        ) : (
          <button
            onClick={onLogin}
            className="w-full py-3 rounded-xl bg-[#37a39a] hover:bg-[#2d8a82] text-white font-semibold font-Poppins text-[15px] transition-colors"
          >
            Login to Enroll
          </button>
        )}

        <ul className="mt-5 space-y-2.5">
          {[
            {
              icon: <MdOutlineSignalCellularAlt size={16} />,
              text: `Level: ${course.level}`,
            },
            {
              icon: <MdOutlineOndemandVideo size={16} />,
              text: `${course.courseData?.length ?? 0} lessons`,
            },
            {
              icon: <BiUser size={16} />,
              text: `${course.purchased ?? 0} students enrolled`,
            },
          ].map((item) => (
            <li
              key={item.text}
              className="flex items-center gap-2 font-Poppins text-[13px] text-gray-600 dark:text-gray-300"
            >
              <span className="text-[#37a39a]">{item.icon}</span>
              {item.text}
            </li>
          ))}
        </ul>

        {course.tags && (
          <div className="mt-4 flex flex-wrap gap-2">
            {course.tags.split(",").map((tag) => (
              <Link
                key={tag}
                href={`/courses?category=${encodeURIComponent(tag.trim())}`}
                className="px-2.5 py-1 rounded-full bg-gray-100 dark:bg-[#111c43] text-[11px] font-Poppins text-gray-500 dark:text-gray-400 hover:text-[#37a39a] transition-colors"
              >
                {tag.trim()}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────

const CourseDetailPage: FC = () => {
  const params = useParams();
  const id = params?.id as string | undefined;
  const { data, isLoading, isError } = useGetSingleCourseQuery(id ?? "");
  const course = data?.course as Course | undefined;

  const { user } = useSelector((state: { auth: { user: unknown } }) => state.auth);
  const isLoggedIn = !!user;

  const [open, setOpen] = useState(false);
  const [route, setRoute] = useState("Login");
  const [openSection, setOpenSection] = useState<string | null>(null);

  const handleLogin = () => {
    setRoute("Login");
    setOpen(true);
  };

  if (isLoading) return <Loader />;

  if (isError || !course) {
    return (
      <>
        <Header
          open={open}
          setOpen={setOpen}
          activeItem={1}
          route={route}
          setRoute={setRoute}
        />
        <div className="w-full min-h-screen flex flex-col items-center justify-center gap-4 bg-white dark:bg-[#111c43]">
          <p className="font-Josefin font-bold text-[24px] text-black dark:text-white">
            Course not found
          </p>
          <Link
            href="/courses"
            className="font-Poppins text-[14px] text-[#37a39a] hover:underline"
          >
            ← Back to courses
          </Link>
        </div>
      </>
    );
  }

  const sections = groupBySections(course.courseData ?? []);
  const avgRating = course.ratings ?? 0;
  const reviewCount = course.reviews?.length ?? 0;

  return (
    <>
      <Heading
        title={`${course.name} - LMS E-Learning`}
        description={course.description?.slice(0, 160) ?? ""}
        keywords={course.tags ?? ""}
      />
      <Header
        open={open}
        setOpen={setOpen}
        activeItem={1}
        route={route}
        setRoute={setRoute}
      />

      <div className="w-full min-h-screen bg-white dark:bg-[#111c43]">

        {/* ── Dark hero banner ─────────────────────────────────────────── */}
        <div className="w-full bg-[#0f172a] py-14">
          <div className="w-[95%] 800px:w-[92%] mx-auto flex flex-col 1000px:flex-row gap-10 items-start">

            {/* Left — course info */}
            <div className="flex-1">
              {/* Breadcrumb */}
              <div className="flex items-center gap-2 font-Poppins text-[12px] text-gray-400 mb-4 flex-wrap">
                <Link href="/" className="hover:text-[#37a39a] transition-colors">Home</Link>
                <span>/</span>
                <Link href="/courses" className="hover:text-[#37a39a] transition-colors">Courses</Link>
                <span>/</span>
                <span className="text-gray-300 truncate max-w-[200px]">{course.name}</span>
              </div>

              <h1 className="font-Josefin font-bold text-[26px] 800px:text-[34px] text-white leading-tight mb-4">
                {course.name}
              </h1>

              <p className="font-Poppins text-[14px] text-gray-300 leading-relaxed mb-5 max-w-[680px]">
                {course.description}
              </p>

              {/* Rating + meta row */}
              <div className="flex items-center gap-4 flex-wrap mb-5">
                <div className="flex items-center gap-2">
                  <StarRating rating={avgRating} size={16} />
                  <span className="font-Poppins font-semibold text-[14px] text-amber-400">
                    {avgRating.toFixed(1)}
                  </span>
                  <span className="font-Poppins text-[13px] text-gray-400">
                    ({reviewCount} review{reviewCount !== 1 ? "s" : ""})
                  </span>
                </div>
                <span className="font-Poppins text-[13px] text-gray-400 flex items-center gap-1">
                  <BiUser size={14} />
                  {course.purchased ?? 0} students
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#37a39a]/20 text-[#37a39a] text-[12px] font-semibold font-Poppins">
                  {course.level}
                </span>
              </div>

              <div className="flex items-center gap-4 font-Poppins text-[13px] text-gray-400">
                <span className="flex items-center gap-1">
                  <MdOutlineOndemandVideo size={15} />
                  {course.courseData?.length ?? 0} lessons
                </span>
                <span>⏱ {totalDuration(course.courseData ?? [])} total</span>
              </div>
            </div>

            {/* Right — enroll card (desktop only) */}
            <div className="hidden 1000px:block w-[360px] shrink-0">
              <EnrollCard
                course={course}
                isLoggedIn={isLoggedIn}
                onLogin={handleLogin}
              />
            </div>
          </div>
        </div>

        {/* ── Body ─────────────────────────────────────────────────────── */}
        <div className="w-[95%] 800px:w-[92%] mx-auto py-12 flex flex-col 1000px:flex-row gap-10 items-start">

          {/* Main content column */}
          <div className="flex-1 min-w-0">

            {/* What you'll learn */}
            {(course.benefits?.length ?? 0) > 0 && (
              <section className="mb-10">
                <h2 className="font-Josefin font-bold text-[22px] text-black dark:text-white mb-5">
                  What You&apos;ll Learn
                </h2>
                <div className="grid grid-cols-1 800px:grid-cols-2 gap-3 p-6 rounded-2xl border border-gray-200 dark:border-[#ffffff1c] bg-gray-50 dark:bg-[#1a2a4a]">
                  {course.benefits.map((b, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <AiOutlineCheck size={16} className="text-[#37a39a] shrink-0 mt-0.5" />
                      <p className="font-Poppins text-[14px] text-gray-700 dark:text-gray-300">
                        {b.title}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Prerequisites */}
            {(course.prerequisites?.length ?? 0) > 0 && (
              <section className="mb-10">
                <h2 className="font-Josefin font-bold text-[22px] text-black dark:text-white mb-5">
                  Prerequisites
                </h2>
                <ul className="space-y-2">
                  {course.prerequisites.map((p, i) => (
                    <li key={i} className="flex items-start gap-3 font-Poppins text-[14px] text-gray-600 dark:text-gray-300">
                      <span className="text-[#37a39a] mt-0.5">→</span>
                      {p.title}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Curriculum */}
            {sections.size > 0 && (
              <section className="mb-10">
                <h2 className="font-Josefin font-bold text-[22px] text-black dark:text-white mb-2">
                  Course Curriculum
                </h2>
                <p className="font-Poppins text-[13px] text-gray-400 mb-5">
                  {course.courseData?.length ?? 0} lessons · {totalDuration(course.courseData ?? [])} total
                </p>

                <div className="space-y-3">
                  {Array.from(sections.entries()).map(([section, items]) => (
                    <div
                      key={section}
                      className="rounded-xl border border-gray-200 dark:border-[#ffffff1c] overflow-hidden"
                    >
                      <button
                        onClick={() =>
                          setOpenSection(openSection === section ? null : section)
                        }
                        className="w-full flex items-center justify-between px-5 py-4 bg-gray-50 dark:bg-[#1a2a4a] hover:bg-gray-100 dark:hover:bg-[#1f3060] transition-colors text-left"
                      >
                        <span className="font-Poppins font-semibold text-[14px] text-black dark:text-white">
                          {section}
                        </span>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="font-Poppins text-[12px] text-gray-400">
                            {items.length} lesson{items.length !== 1 ? "s" : ""}
                          </span>
                          <span className="text-gray-400 text-[18px]">
                            {openSection === section ? "−" : "+"}
                          </span>
                        </div>
                      </button>

                      {openSection === section && (
                        <div className="divide-y divide-gray-100 dark:divide-[#ffffff0f]">
                          {items.map((item, idx) => (
                            <div
                              key={item._id ?? idx}
                              className="flex items-center gap-3 px-5 py-3"
                            >
                              <MdOutlinePlayCircle size={18} className="text-[#37a39a] shrink-0" />
                              <span className="font-Poppins text-[13px] text-gray-700 dark:text-gray-300 flex-1">
                                {item.title}
                              </span>
                              {item.videoLength > 0 && (
                                <span className="font-Poppins text-[12px] text-gray-400 shrink-0">
                                  {item.videoLength}m
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Reviews */}
            {reviewCount > 0 && (
              <section className="mb-10">
                <h2 className="font-Josefin font-bold text-[22px] text-black dark:text-white mb-5">
                  Student Reviews
                </h2>

                <div className="flex items-center gap-4 mb-6 p-5 rounded-2xl bg-gray-50 dark:bg-[#1a2a4a] border border-gray-200 dark:border-[#ffffff1c]">
                  <span className="font-Josefin font-bold text-[48px] text-black dark:text-white leading-none">
                    {avgRating.toFixed(1)}
                  </span>
                  <div>
                    <StarRating rating={avgRating} size={20} />
                    <p className="font-Poppins text-[13px] text-gray-400 mt-1">
                      Course Rating · {reviewCount} review{reviewCount !== 1 ? "s" : ""}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {course.reviews.map((review) => (
                    <div
                      key={review._id}
                      className="p-5 rounded-xl border border-gray-100 dark:border-[#ffffff0f] bg-white dark:bg-[#1a2a4a]"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-9 h-9 rounded-full bg-[#37a39a] flex items-center justify-center text-white font-bold font-Josefin text-[14px] shrink-0">
                          {review.user?.name?.charAt(0).toUpperCase() ?? "?"}
                        </div>
                        <div>
                          <p className="font-Poppins font-semibold text-[13px] text-black dark:text-white">
                            {review.user?.name ?? "Anonymous"}
                          </p>
                          <StarRating rating={review.rating} size={12} />
                        </div>
                      </div>
                      <p className="font-Poppins text-[13px] text-gray-600 dark:text-gray-300 leading-relaxed">
                        {review.comment}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Enroll card — mobile/tablet (below content) */}
          <div className="1000px:hidden w-full">
            <EnrollCard
              course={course}
              isLoggedIn={isLoggedIn}
              onLogin={handleLogin}
            />
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default CourseDetailPage;
