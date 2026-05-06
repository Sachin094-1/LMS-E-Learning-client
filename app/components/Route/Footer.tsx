"use client";
import { useSubscribeNewsletterMutation } from "@/redux/features/newsletter/newsletterApi";
import Link from "next/link";
import { FC, useState } from "react";
import toast from "react-hot-toast";
import {
    AiFillFacebook,
    AiFillGithub,
    AiFillInstagram,
    AiFillTwitterCircle,
    AiFillYoutube,
} from "react-icons/ai";
import { MdEmail, MdLocationOn, MdPhone } from "react-icons/md";

// ─── Data ─────────────────────────────────────────────────────────────────────

const footerLinks = [
  {
    heading: "Platform",
    links: [
      { label: "Browse Courses", href: "/courses" },
      { label: "Learning Paths", href: "/courses" },
      { label: "Certifications", href: "/courses" },
      { label: "Live Sessions", href: "/courses" },
      { label: "Pricing", href: "/" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Careers", href: "/" },
      { label: "Blog", href: "/" },
      { label: "Press", href: "/" },
      { label: "Partners", href: "/" },
    ],
  },
  {
    heading: "Support",
    links: [
      { label: "Help Center", href: "/faq" },
      { label: "FAQ", href: "/faq" },
      { label: "Community Forum", href: "/" },
      { label: "Contact Us", href: "/" },
      { label: "Report an Issue", href: "/" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Privacy Policy", href: "/policy" },
      { label: "Terms of Service", href: "/policy" },
      { label: "Cookie Policy", href: "/policy" },
      { label: "Accessibility", href: "/" },
      { label: "Sitemap", href: "/" },
    ],
  },
];

const socialLinks = [
  {
    icon: <AiFillTwitterCircle size={20} />,
    href: "https://twitter.com",
    label: "Twitter",
  },
  {
    icon: <AiFillFacebook size={20} />,
    href: "https://facebook.com",
    label: "Facebook",
  },
  {
    icon: <AiFillInstagram size={20} />,
    href: "https://instagram.com",
    label: "Instagram",
  },
  {
    icon: <AiFillYoutube size={20} />,
    href: "https://youtube.com",
    label: "YouTube",
  },
  {
    icon: <AiFillGithub size={20} />,
    href: "https://github.com",
    label: "GitHub",
  },
];

const contactItems = [
  {
    icon: <MdEmail size={16} className="shrink-0 mt-0.5" />,
    text: "support@lmselearning.com",
  },
  {
    icon: <MdPhone size={16} className="shrink-0 mt-0.5" />,
    text: "+1 (800) 123-4567",
  },
  {
    icon: <MdLocationOn size={16} className="shrink-0 mt-0.5" />,
    text: "123 Learning Ave, San Francisco, CA 94105",
  },
];

// ─── Component ────────────────────────────────────────────────────────────────

const Footer: FC = () => {
  const [email, setEmail] = useState("");
  const [subscribeNewsletter, { isLoading }] = useSubscribeNewsletterMutation();

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      toast.error("Please enter your email address");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      toast.error("Please enter a valid email address");
      return;
    }
    try {
      const res = await subscribeNewsletter({ email: trimmed }).unwrap();
      toast.success(res.message || "Successfully subscribed!");
      setEmail("");
    } catch (err: any) {
      const msg = err?.data?.message || "Subscription failed. Please try again.";
      // 409 = already subscribed — treat as info not error
      if (err?.status === 409) {
        toast("You're already subscribed!", { icon: "ℹ️" });
      } else {
        toast.error(msg);
      }
    }
  };
  return (
    <footer className="w-full bg-[#0f172a] text-gray-300">
      {/* ── Top CTA banner ─────────────────────────────────────────────── */}
      <div className="w-full bg-linear-to-r from-[#37a39a] to-[#2d8a82] py-12">
        <div className="w-[95%] 800px:w-[92%] mx-auto flex flex-col 800px:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="font-Josefin font-bold text-[24px] 800px:text-[28px] text-white">
              Start Learning Today
            </h3>
            <p className="font-Poppins text-[14px] text-white/80 mt-1">
              Join 500,000+ students already learning on our platform
            </p>
          </div>
          <div className="flex flex-col 400px:flex-row gap-3 shrink-0">
            <Link href="/courses">
              <span className="inline-block bg-white text-[#37a39a] hover:bg-gray-100 transition-colors font-Poppins font-semibold px-6 py-3 rounded-full text-[14px] cursor-pointer">
                Browse Courses
              </span>
            </Link>
            <Link href="/about">
              <span className="inline-block border-2 border-white text-white hover:bg-white hover:text-[#37a39a] transition-colors font-Poppins font-semibold px-6 py-3 rounded-full text-[14px] cursor-pointer">
                Learn More
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* ── Main footer body ────────────────────────────────────────────── */}
      <div className="w-[95%] 800px:w-[92%] mx-auto py-16">
        <div className="grid grid-cols-1 800px:grid-cols-2 1200px:grid-cols-6 gap-10">

          {/* Brand column — spans 2 cols on large screens */}
          <div className="1200px:col-span-2">
            {/* Logo */}
            <Link href="/" className="inline-block mb-5">
              <span className="font-Josefin font-bold text-[22px] text-white">
                LMS{" "}
                <span className="text-[#37a39a]">E-Learning</span>
              </span>
            </Link>

            <p className="font-Poppins text-[14px] text-gray-400 leading-relaxed max-w-[280px]">
              Empowering learners worldwide with high-quality, affordable online
              education. Learn at your own pace, from anywhere in the world.
            </p>

            {/* Contact */}
            <ul className="mt-6 space-y-3">
              {contactItems.map((item) => (
                <li
                  key={item.text}
                  className="flex items-start gap-2 font-Poppins text-[13px] text-gray-400"
                >
                  <span className="text-[#37a39a]">{item.icon}</span>
                  {item.text}
                </li>
              ))}
            </ul>

            {/* Social links */}
            <div className="flex items-center gap-3 mt-6">
              {socialLinks.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="w-9 h-9 rounded-full bg-white/5 hover:bg-[#37a39a] flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {footerLinks.map((col) => (
            <div key={col.heading}>
              <h4 className="font-Poppins font-semibold text-[14px] text-white uppercase tracking-wider mb-5">
                {col.heading}
              </h4>
              <ul className="space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="font-Poppins text-[13px] text-gray-400 hover:text-[#37a39a] transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* ── Newsletter ───────────────────────────────────────────────── */}
        <div className="mt-14 pt-10 border-t border-white/10">
          <div className="flex flex-col 800px:flex-row items-start 800px:items-center justify-between gap-6">
            <div>
              <h4 className="font-Poppins font-semibold text-[15px] text-white">
                Subscribe to our newsletter
              </h4>
              <p className="font-Poppins text-[13px] text-gray-400 mt-1">
                Get the latest courses, tutorials, and platform updates.
              </p>
            </div>
            <form
              onSubmit={handleSubscribe}
              className="flex items-center gap-2 w-full 800px:w-auto"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                disabled={isLoading}
                className="flex-1 800px:w-[260px] px-4 py-2.5 rounded-full bg-white/5 border border-white/10 text-white placeholder-gray-500 font-Poppins text-[13px] outline-none focus:border-[#37a39a] transition-colors disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="px-5 py-2.5 rounded-full bg-[#37a39a] hover:bg-[#2d8a82] text-white font-Poppins font-semibold text-[13px] transition-colors shrink-0 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isLoading ? "Subscribing..." : "Subscribe"}
              </button>
            </form>
          </div>
        </div>

        {/* ── Trust badges ─────────────────────────────────────────────── */}
        <div className="mt-10 pt-8 border-t border-white/10">
          <div className="flex flex-wrap items-center justify-center 800px:justify-start gap-6">
            {[
              "🔒 SSL Secured",
              "✅ 30-Day Money Back",
              "🏆 Industry Certified",
              "🌍 Available Worldwide",
              "📱 Mobile Friendly",
            ].map((badge) => (
              <span
                key={badge}
                className="font-Poppins text-[12px] text-gray-500 flex items-center gap-1"
              >
                {badge}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ── Bottom bar ──────────────────────────────────────────────────── */}
      <div className="border-t border-white/10">
        <div className="w-[95%] 800px:w-[92%] mx-auto py-5 flex flex-col 800px:flex-row items-center justify-between gap-3">
          <p className="font-Poppins text-[12px] text-gray-500 text-center 800px:text-left">
            © 2026 LMS E-Learning. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            {["Privacy Policy", "Terms of Service", "Cookie Policy"].map(
              (item) => (
                <Link
                  key={item}
                  href="/policy"
                  className="font-Poppins text-[12px] text-gray-500 hover:text-[#37a39a] transition-colors"
                >
                  {item}
                </Link>
              )
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
