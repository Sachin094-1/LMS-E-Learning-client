"use client";
import Image from "next/image";
import { FC, useEffect, useRef, useState } from "react";
import { AiFillStar } from "react-icons/ai";
import { BiChevronLeft, BiChevronRight } from "react-icons/bi";

// ─── Types ────────────────────────────────────────────────────────────────────

type Review = {
  id: number;
  name: string;
  role: string;
  avatar: string;
  rating: number;
  course: string;
  review: string;
};

// ─── Static review data ───────────────────────────────────────────────────────

const reviews: Review[] = [
  {
    id: 1,
    name: "Sarah Johnson",
    role: "Frontend Developer",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah",
    rating: 5,
    course: "React & Next.js Masterclass",
    review:
      "This platform completely transformed how I learn. The React course was incredibly well-structured — I went from knowing basic HTML to landing a frontend job in just 3 months. The instructor explains every concept with real-world examples.",
  },
  {
    id: 2,
    name: "Marcus Williams",
    role: "Full Stack Engineer",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Marcus",
    rating: 5,
    course: "Node.js & Express Backend",
    review:
      "I've tried many e-learning platforms but LMS stands out for its depth of content. The Node.js course covered everything from basics to advanced patterns. The code-along exercises made complex topics click instantly.",
  },
  {
    id: 3,
    name: "Priya Patel",
    role: "Data Scientist",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Priya",
    rating: 5,
    course: "Python for Data Science",
    review:
      "The Python data science course is phenomenal. It covers pandas, NumPy, and machine learning in a way that's actually digestible. I applied what I learned directly to my work projects within the first week.",
  },
  {
    id: 4,
    name: "James Chen",
    role: "Mobile Developer",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=James",
    rating: 4,
    course: "React Native Development",
    review:
      "Excellent course quality and very responsive support team. The React Native course helped me ship my first app to the App Store. The community forum is also super active — you never feel stuck for long.",
  },
  {
    id: 5,
    name: "Amelia Torres",
    role: "UX/UI Designer",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Amelia",
    rating: 5,
    course: "UI/UX Design Fundamentals",
    review:
      "As someone switching careers from graphic design to UX, this platform gave me exactly what I needed. The design course is practical, portfolio-focused, and the feedback from instructors is genuinely helpful.",
  },
  {
    id: 6,
    name: "David Okafor",
    role: "DevOps Engineer",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=David",
    rating: 5,
    course: "Docker & Kubernetes",
    review:
      "The DevOps course is hands-down the best I've found online. Real-world projects, clear explanations of complex orchestration concepts, and the instructor actually responds to questions. Worth every penny.",
  },
  {
    id: 7,
    name: "Yuki Tanaka",
    role: "Backend Developer",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Yuki",
    rating: 5,
    course: "TypeScript Advanced Patterns",
    review:
      "I was skeptical about online learning but LMS changed my mind. The TypeScript course dives deep into generics, decorators, and design patterns. My code quality improved dramatically after completing it.",
  },
  {
    id: 8,
    name: "Fatima Al-Hassan",
    role: "Cloud Architect",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Fatima",
    rating: 5,
    course: "AWS Cloud Practitioner",
    review:
      "Passed my AWS certification on the first attempt thanks to this course. The content is always up to date, the practice exams are spot-on, and the platform itself is a joy to use. Highly recommend to anyone in cloud.",
  },
];

// ─── Star rating ──────────────────────────────────────────────────────────────

const StarRating: FC<{ rating: number }> = ({ rating }) => (
  <div className="flex items-center gap-0.5">
    {Array.from({ length: 5 }).map((_, i) => (
      <AiFillStar
        key={i}
        size={15}
        className={i < rating ? "text-[#f6c90e]" : "text-gray-300 dark:text-gray-600"}
      />
    ))}
  </div>
);

// ─── Single review card ───────────────────────────────────────────────────────

const ReviewCard: FC<{ review: Review }> = ({ review }) => (
  <div className="flex flex-col h-full bg-white dark:bg-[#1a2a4a] rounded-2xl border border-gray-100 dark:border-[#ffffff1c] p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
    {/* Quote mark */}
    <span className="text-[48px] leading-none text-[#37a39a] font-serif opacity-40 select-none mb-2">
      &ldquo;
    </span>

    {/* Review text */}
    <p className="font-Poppins text-[14px] text-gray-600 dark:text-gray-300 leading-relaxed flex-1">
      {review.review}
    </p>

    {/* Course tag */}
    <div className="mt-4 mb-4">
      <span className="inline-block px-3 py-1 rounded-full bg-[#37a39a]/10 text-[#37a39a] text-[11px] font-semibold font-Poppins border border-[#37a39a]/20">
        {review.course}
      </span>
    </div>

    {/* Divider */}
    <div className="w-full h-px bg-gray-100 dark:bg-[#ffffff0f] mb-4" />

    {/* Author */}
    <div className="flex items-center gap-3">
      <div className="relative w-10 h-10 rounded-full overflow-hidden shrink-0 bg-gray-100 dark:bg-[#111c43]">
        <Image
          src={review.avatar}
          alt={review.name}
          fill
          className="object-cover"
          sizes="40px"
          unoptimized
        />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-Poppins font-semibold text-[14px] text-black dark:text-white truncate">
          {review.name}
        </p>
        <p className="font-Poppins text-[12px] text-gray-400 truncate">
          {review.role}
        </p>
      </div>
      <StarRating rating={review.rating} />
    </div>
  </div>
);

// ─── Reviews section ──────────────────────────────────────────────────────────

const Reviews: FC = () => {
  const [current, setCurrent] = useState(0);
  // Start with 1 on SSR — useEffect updates to the correct value after mount
  // This prevents a hydration mismatch from window.innerWidth being unavailable on the server
  const [cardsPerView, setCardsPerView] = useState(1);
  const [mounted, setMounted] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Responsive cards per view — set only on client to avoid hydration mismatch
  useEffect(() => {
    const update = () => {
      if (window.innerWidth < 640) setCardsPerView(1);
      else if (window.innerWidth < 1024) setCardsPerView(2);
      else setCardsPerView(3);
    };
    update();
    setMounted(true);
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const maxIndex = reviews.length - cardsPerView;

  const next = () => setCurrent((p) => Math.min(p + 1, maxIndex));
  const prev = () => setCurrent((p) => Math.max(p - 1, 0));

  // Auto-advance
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setCurrent((p) => (p >= maxIndex ? 0 : p + 1));
    }, 4500);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [maxIndex]);

  const pauseAuto = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const visibleReviews = reviews.slice(current, current + cardsPerView);

  return (
    <section className="w-full py-20 bg-gray-50 dark:bg-[#111c43]">
      <div className="w-[95%] 800px:w-[92%] mx-auto">

        {/* Section header */}
        <div className="text-center mb-14">
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#37a39a]/10 text-[#37a39a] text-[12px] font-semibold font-Poppins border border-[#37a39a]/20 mb-4">
            TESTIMONIALS
          </span>
          <h2 className="font-Josefin font-bold text-[28px] 800px:text-[38px] text-black dark:text-white leading-tight">
            What Our{" "}
            <span className="text-[#37a39a]">Students Say</span>
          </h2>
          <p className="font-Poppins text-[15px] text-gray-500 dark:text-gray-400 mt-3 max-w-[520px] mx-auto">
            Join over 500,000 learners who have transformed their careers with our courses
          </p>

          {/* Aggregate rating */}
          <div className="flex items-center justify-center gap-2 mt-5">
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <AiFillStar key={i} size={20} className="text-[#f6c90e]" />
              ))}
            </div>
            <span className="font-Josefin font-bold text-[18px] text-black dark:text-white">
              4.9
            </span>
            <span className="font-Poppins text-[13px] text-gray-400">
              from 12,000+ reviews
            </span>
          </div>
        </div>

        {/* Cards */}
        <div
          className="grid gap-6"
          style={mounted ? { gridTemplateColumns: `repeat(${cardsPerView}, minmax(0, 1fr))` } : { gridTemplateColumns: "repeat(1, minmax(0, 1fr))" }}
          onMouseEnter={pauseAuto}
        >
          {visibleReviews.map((r) => (
            <ReviewCard key={r.id} review={r} />
          ))}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-center gap-4 mt-10">
          <button
            onClick={prev}
            disabled={current === 0}
            aria-label="Previous reviews"
            className="w-10 h-10 rounded-full border border-gray-200 dark:border-[#ffffff1c] flex items-center justify-center text-black dark:text-white hover:bg-[#37a39a] hover:text-white hover:border-[#37a39a] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <BiChevronLeft size={22} />
          </button>

          {/* Dot indicators */}
          <div className="flex items-center gap-2">
            {mounted && Array.from({ length: maxIndex + 1 }).map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`rounded-full transition-all duration-300 ${
                  i === current
                    ? "w-6 h-2 bg-[#37a39a]"
                    : "w-2 h-2 bg-gray-300 dark:bg-gray-600 hover:bg-[#37a39a]/50"
                }`}
              />
            ))}
          </div>

          <button
            onClick={next}
            disabled={current === maxIndex}
            aria-label="Next reviews"
            className="w-10 h-10 rounded-full border border-gray-200 dark:border-[#ffffff1c] flex items-center justify-center text-black dark:text-white hover:bg-[#37a39a] hover:text-white hover:border-[#37a39a] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <BiChevronRight size={22} />
          </button>
        </div>

        {/* Trust badges */}
        <div className="flex flex-wrap items-center justify-center gap-8 mt-14 pt-10 border-t border-gray-200 dark:border-[#ffffff1c]">
          {[
            { value: "500+", label: "Courses Available" },
            { value: "500K+", label: "Active Students" },
            { value: "4.9★", label: "Average Rating" },
            { value: "98%", label: "Completion Rate" },
            { value: "24/7", label: "Support Available" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="font-Josefin font-bold text-[22px] text-black dark:text-white">
                {stat.value}
              </p>
              <p className="font-Poppins text-[12px] text-gray-400 mt-0.5">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Reviews;
