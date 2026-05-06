"use client";

import Header from "@/app/components/Header";
import Loader from "@/app/components/Loader/Loader";
import Heading from "@/app/utils/Heading";
import { useLoadUserQuery } from "@/redux/features/api/apiSlice";
import { useGetSingleCourseQuery } from "@/redux/features/courses/coursesApi";
import {
    useCreateOrderMutation,
    useCreatePaymentIntentMutation,
    useGetStripePublishableKeyQuery,
} from "@/redux/features/orders/ordersApi";
import {
    CardElement,
    Elements,
    useElements,
    useStripe,
} from "@stripe/react-stripe-js";
import { loadStripe, Stripe as StripeType } from "@stripe/stripe-js";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FC, useCallback, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { AiOutlineCheck, AiOutlineLock } from "react-icons/ai";
import { BiArrowBack } from "react-icons/bi";
import { MdOutlinePayment } from "react-icons/md";
import { useSelector } from "react-redux";

// ─── Types ────────────────────────────────────────────────────────────────────

type Course = {
  _id: string;
  name: string;
  description: string;
  price: number;
  estimatedPrice?: number;
  thumbnail?: { url: string };
  level: string;
  tags: string;
  benefits: { title: string }[];
  courseData: { title: string }[];
  ratings: number;
  purchased: number;
};

// ─── Card form (inside Elements context) ─────────────────────────────────────

const CheckoutForm: FC<{
  course: Course;
  clientSecret: string;
  onSuccess: (paymentIntent: object) => void;
  isDark: boolean;
}> = ({ course, clientSecret, onSuccess, isDark }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [cardError, setCardError] = useState("");

  const cardStyle = useMemo(
    () => ({
      style: {
        base: {
          fontSize: "15px",
          color: isDark ? "#e2e8f0" : "#1f2937",
          fontFamily: "Poppins, sans-serif",
          fontSmoothing: "antialiased",
          "::placeholder": {
            color: isDark ? "#64748b" : "#9ca3af",
          },
          iconColor: isDark ? "#94a3b8" : "#6b7280",
        },
        invalid: {
          color: "#ef4444",
          iconColor: "#ef4444",
        },
      },
    }),
    [isDark]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setProcessing(true);
    setCardError("");

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) {
      setProcessing(false);
      return;
    }

    const { error, paymentIntent } = await stripe.confirmCardPayment(
      clientSecret,
      {
        payment_method: {
          card: cardElement,
          billing_details: { name: "LMS Student" },
        },
      }
    );

    if (error) {
      setCardError(error.message ?? "Payment failed. Please try again.");
      setProcessing(false);
    } else if (paymentIntent?.status === "succeeded") {
      onSuccess(paymentIntent);
    } else {
      setCardError("Unexpected payment status. Please try again.");
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Card input */}
      <div>
        <label className="block font-Poppins text-[13px] font-semibold text-gray-600 dark:text-gray-300 mb-2">
          Card Details
        </label>
        <div
          className={`px-4 py-3.5 rounded-xl border transition-colors ${
            cardError
              ? "border-red-400 dark:border-red-500"
              : "border-gray-300 dark:border-[#ffffff1c] focus-within:border-[#37a39a]"
          } bg-white dark:bg-[#0d1535]`}
        >
          <CardElement options={cardStyle} />
        </div>
        {cardError && (
          <p className="mt-2 text-[12px] font-Poppins text-red-500 flex items-center gap-1">
            ⚠ {cardError}
          </p>
        )}
      </div>

      {/* Test card hint */}
      <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/40">
        <p className="font-Poppins text-[12px] text-amber-700 dark:text-amber-400 font-semibold mb-1.5">
          🧪 Test Mode — Use these dummy card details:
        </p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1">
          {[
            ["Card number", "4242 4242 4242 4242"],
            ["Expiry", "12 / 34"],
            ["CVC", "123"],
            ["ZIP", "10001"],
          ].map(([label, value]) => (
            <div key={label}>
              <span className="font-Poppins text-[10px] text-amber-500 dark:text-amber-500 uppercase tracking-wider">
                {label}
              </span>
              <p className="font-mono text-[12px] font-bold text-amber-700 dark:text-amber-300">
                {value}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Pay button */}
      <button
        type="submit"
        disabled={!stripe || processing}
        className="w-full py-3.5 rounded-xl bg-[#37a39a] hover:bg-[#2d8a82] active:bg-[#256e67] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold font-Poppins text-[15px] transition-colors flex items-center justify-center gap-2 shadow-md"
      >
        {processing ? (
          <>
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <AiOutlineLock size={17} />
            Pay ${course.price.toFixed(2)}
          </>
        )}
      </button>

      <p className="text-center font-Poppins text-[11px] text-gray-400 flex items-center justify-center gap-1">
        <AiOutlineLock size={11} />
        256-bit SSL · Secured by Stripe
      </p>
    </form>
  );
};

// ─── Checkout wrapper — loads Stripe & creates PaymentIntent ─────────────────

const CheckoutWrapper: FC<{
  course: Course;
  isDark: boolean;
  onSuccess: (paymentIntent: object) => void;
}> = ({ course, isDark, onSuccess }) => {
  const { data: keyData, isLoading: keyLoading } =
    useGetStripePublishableKeyQuery();
  const [createPaymentIntent] = useCreatePaymentIntentMutation();

  const [clientSecret, setClientSecret] = useState<string>("");
  const [initError, setInitError] = useState<string>("");
  const stripePromiseRef = useRef<Promise<StripeType | null> | null>(null);
  const [stripeReady, setStripeReady] = useState(false);
  const intentCreated = useRef(false);

  // Load Stripe.js once when the publishable key arrives
  useEffect(() => {
    if (!keyData?.publishableKey || stripePromiseRef.current) return;
    stripePromiseRef.current = loadStripe(keyData.publishableKey);
    setStripeReady(true);
  }, [keyData]);

  // Create PaymentIntent once per mount
  useEffect(() => {
    if (intentCreated.current || !course.price || course.price <= 0) return;
    intentCreated.current = true;

    createPaymentIntent({ amount: course.price })
      .unwrap()
      .then((res) => setClientSecret(res.client_secret))
      .catch((err) => {
        const msg =
          err?.data?.message ?? "Failed to initialise payment. Please refresh.";
        setInitError(msg);
        toast.error(msg);
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (keyLoading || !stripeReady || !clientSecret) {
    if (initError) {
      return (
        <div className="py-8 text-center">
          <p className="font-Poppins text-[13px] text-red-500">{initError}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-3 font-Poppins text-[13px] text-[#37a39a] hover:underline"
          >
            Retry
          </button>
        </div>
      );
    }
    return (
      <div className="flex flex-col items-center justify-center py-10 gap-3">
        <div className="w-8 h-8 border-4 border-[#37a39a] border-t-transparent rounded-full animate-spin" />
        <p className="font-Poppins text-[12px] text-gray-400">
          Initialising secure payment...
        </p>
      </div>
    );
  }

  return (
    // Do NOT pass clientSecret in options — that switches to Payment Element API
    // which conflicts with CardElement. CardElement uses the legacy integration.
    <Elements stripe={stripePromiseRef.current}>
      <CheckoutForm
        course={course}
        clientSecret={clientSecret}
        onSuccess={onSuccess}
        isDark={isDark}
      />
    </Elements>
  );
};

// ─── Free enroll form ─────────────────────────────────────────────────────────

const FreeEnrollForm: FC<{ onEnroll: () => void; loading: boolean }> = ({
  onEnroll,
  loading,
}) => (
  <div className="space-y-4">
    <div className="p-4 rounded-xl bg-[#37a39a]/10 border border-[#37a39a]/20 text-center">
      <p className="font-Poppins font-semibold text-[15px] text-[#37a39a]">
        🎉 This course is completely free!
      </p>
      <p className="font-Poppins text-[13px] text-gray-500 dark:text-gray-400 mt-1">
        Click below to enroll instantly — no payment required.
      </p>
    </div>
    <button
      onClick={onEnroll}
      disabled={loading}
      className="w-full py-3.5 rounded-xl bg-[#37a39a] hover:bg-[#2d8a82] disabled:opacity-60 text-white font-semibold font-Poppins text-[15px] transition-colors flex items-center justify-center gap-2 shadow-md"
    >
      {loading ? (
        <>
          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          Enrolling...
        </>
      ) : (
        <>
          <AiOutlineCheck size={17} />
          Enroll for Free
        </>
      )}
    </button>
  </div>
);

// ─── Page ─────────────────────────────────────────────────────────────────────

const CheckoutPage: FC = () => {
  const params = useParams();
  const courseId = params?.courseId as string | undefined;
  const router = useRouter();

  const { data, isLoading } = useGetSingleCourseQuery(courseId ?? "");
  const course = data?.course as Course | undefined;

  const { user } = useSelector((state: any) => state.auth);
  const [createOrder, { isLoading: orderLoading }] = useCreateOrderMutation();
  const { refetch: refetchUser } = useLoadUserQuery(undefined);

  const [open, setOpen] = useState(false);
  const [route, setRoute] = useState("Login");

  // Detect dark mode for CardElement styling
  const [isDark, setIsDark] = useState(false);
  useEffect(() => {
    const check = () =>
      setIsDark(document.documentElement.classList.contains("dark"));
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  // Open login modal if not authenticated
  useEffect(() => {
    if (!user) {
      setRoute("Login");
      setOpen(true);
    }
  }, [user]);

  const handleOrderSuccess = useCallback(
    async (paymentIntent?: object) => {
      if (!course) return;
      try {
        await createOrder({
          courseId: course._id,
          payment_info: paymentIntent ?? {},
        }).unwrap();

        // Re-fetch the user from /me so Redux gets the updated courses array
        // before we navigate to My Courses — without this the page shows 0 courses
        await refetchUser();

        toast.success("🎉 Enrollment successful!");
        router.push(
          `/payment-success?course=${encodeURIComponent(course.name)}&courseId=${course._id}`
        );
      } catch (err: any) {
        toast.error(err?.data?.message ?? "Order creation failed. Please contact support.");
      }
    },
    [course, createOrder, refetchUser, router]
  );

  if (isLoading) return <Loader />;

  if (!course) {
    return (
      <>
        <Header open={open} setOpen={setOpen} activeItem={1} route={route} setRoute={setRoute} />
        <div className="w-full min-h-screen flex flex-col items-center justify-center gap-4 bg-white dark:bg-[#111c43]">
          <p className="font-Josefin font-bold text-[22px] text-black dark:text-white">
            Course not found
          </p>
          <Link href="/courses" className="font-Poppins text-[14px] text-[#37a39a] hover:underline">
            ← Back to courses
          </Link>
        </div>
      </>
    );
  }

  const discount =
    course.estimatedPrice && course.estimatedPrice > course.price
      ? Math.round(
          ((course.estimatedPrice - course.price) / course.estimatedPrice) * 100
        )
      : null;

  const includedItems = [
    `${course.courseData?.length ?? 0} on-demand lessons`,
    "Full lifetime access",
    "Certificate of completion",
    "Access on mobile & desktop",
    ...(course.benefits?.slice(0, 3).map((b) => b.title) ?? []),
  ];

  return (
    <>
      <Heading
        title={`Checkout — ${course.name}`}
        description="Secure checkout powered by Stripe"
        keywords={course.tags ?? ""}
      />
      <Header
        open={open}
        setOpen={setOpen}
        activeItem={1}
        route={route}
        setRoute={setRoute}
      />

      <div className="w-full min-h-screen bg-gray-50 dark:bg-[#0d1535] py-12">
        <div className="w-[95%] 800px:w-[88%] `1200px:w-[1100px] mx-auto">

          {/* Back */}
          <Link
            href={`/course/${course._id}`}
            className="inline-flex items-center gap-2 font-Poppins text-[13px] text-gray-500 dark:text-gray-400 hover:text-[#37a39a] transition-colors mb-8"
          >
            <BiArrowBack size={16} />
            Back to course
          </Link>

          <div className="grid grid-cols-1 1000px:grid-cols-2 gap-8 items-start">

            {/* ── Left: Order summary ─────────────────────────────────── */}
            <div className="bg-white dark:bg-[#1a2a4a] rounded-2xl border border-gray-200 dark:border-[#ffffff1c] overflow-hidden shadow-sm">
              {course.thumbnail?.url && (
                <div className="relative w-full aspect-video">
                  <Image
                    src={course.thumbnail.url}
                    alt={course.name}
                    fill
                    className="object-cover"
                    sizes="600px"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#37a39a] text-white text-[11px] font-semibold font-Poppins">
                      {course.level}
                    </span>
                  </div>
                </div>
              )}

              <div className="p-6">
                <h2 className="font-Josefin font-bold text-[18px] text-black dark:text-white leading-snug mb-4">
                  {course.name}
                </h2>

                {/* Price */}
                <div className="flex items-baseline gap-3 mb-5">
                  <span className="font-Josefin font-bold text-[28px] text-black dark:text-white">
                    {course.price === 0 ? "Free" : `$${course.price}`}
                  </span>
                  {course.estimatedPrice && course.estimatedPrice > course.price && (
                    <span className="font-Poppins text-[15px] text-gray-400 line-through">
                      ${course.estimatedPrice}
                    </span>
                  )}
                  {discount && (
                    <span className="px-2 py-0.5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-[12px] font-semibold font-Poppins">
                      {discount}% off
                    </span>
                  )}
                </div>

                {/* Included */}
                <div className="border-t border-gray-100 dark:border-[#ffffff0f] pt-4 mb-5">
                  <p className="font-Poppins font-semibold text-[11px] text-gray-400 uppercase tracking-wider mb-3">
                    What&apos;s included
                  </p>
                  <ul className="space-y-2">
                    {includedItems.map((item) => (
                      <li key={item} className="flex items-center gap-2 font-Poppins text-[13px] text-gray-600 dark:text-gray-300">
                        <AiOutlineCheck size={14} className="text-[#37a39a] shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Order breakdown */}
                <div className="border-t border-gray-100 dark:border-[#ffffff0f] pt-4 space-y-2">
                  <div className="flex justify-between font-Poppins text-[13px] text-gray-500 dark:text-gray-400">
                    <span>Subtotal</span>
                    <span>{course.price === 0 ? "Free" : `$${course.price}`}</span>
                  </div>
                  {discount && (
                    <div className="flex justify-between font-Poppins text-[13px] text-green-600 dark:text-green-400">
                      <span>Discount ({discount}%)</span>
                      <span>-${(course.estimatedPrice! - course.price).toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-Poppins font-bold text-[15px] text-black dark:text-white pt-2 border-t border-gray-100 dark:border-[#ffffff0f]">
                    <span>Total</span>
                    <span>{course.price === 0 ? "Free" : `$${course.price}`}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* ── Right: Payment form ─────────────────────────────────── */}
            <div className="bg-white dark:bg-[#1a2a4a] rounded-2xl border border-gray-200 dark:border-[#ffffff1c] p-6 shadow-sm">

              {/* Header */}
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-[#37a39a]/10 flex items-center justify-center">
                  <MdOutlinePayment size={20} className="text-[#37a39a]" />
                </div>
                <div>
                  <h3 className="font-Josefin font-bold text-[18px] text-black dark:text-white">
                    {course.price === 0 ? "Free Enrollment" : "Secure Payment"}
                  </h3>
                  <p className="font-Poppins text-[12px] text-gray-400">
                    {course.price === 0 ? "No payment required" : "Powered by Stripe"}
                  </p>
                </div>
              </div>

              {/* Logged-in user info */}
              {user && (
                <div className="mb-5 p-3 rounded-xl bg-gray-50 dark:bg-[#0d1535] border border-gray-200 dark:border-[#ffffff0f] flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#37a39a] flex items-center justify-center text-white font-bold font-Josefin text-[14px] shrink-0">
                    {user?.name?.charAt(0).toUpperCase() ?? "U"}
                  </div>
                  <div className="min-w-0">
                    <p className="font-Poppins font-semibold text-[13px] text-black dark:text-white truncate">
                      {user?.name}
                    </p>
                    <p className="font-Poppins text-[11px] text-gray-400 truncate">
                      {user?.email}
                    </p>
                  </div>
                  <span className="ml-auto px-2 py-0.5 rounded-full bg-[#37a39a]/10 text-[#37a39a] text-[10px] font-semibold font-Poppins shrink-0">
                    Verified
                  </span>
                </div>
              )}

              {/* Form */}
              {course.price === 0 ? (
                <FreeEnrollForm
                  onEnroll={() => handleOrderSuccess()}
                  loading={orderLoading}
                />
              ) : (
                <CheckoutWrapper
                  course={course}
                  isDark={isDark}
                  onSuccess={handleOrderSuccess}
                />
              )}

              {/* Trust badges */}
              <div className="mt-6 pt-5 border-t border-gray-100 dark:border-[#ffffff0f]">
                <div className="flex flex-wrap items-center justify-center gap-5">
                  {[
                    { icon: "🔒", text: "SSL Secured" },
                    { icon: "💳", text: "Stripe Protected" },
                    { icon: "↩️", text: "30-Day Refund" },
                    { icon: "🛡️", text: "PCI Compliant" },
                  ].map((b) => (
                    <div key={b.text} className="flex items-center gap-1.5">
                      <span className="text-[13px]">{b.icon}</span>
                      <span className="font-Poppins text-[11px] text-gray-400">{b.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CheckoutPage;
