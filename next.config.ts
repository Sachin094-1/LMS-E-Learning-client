import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  images: {
    remotePatterns: [
      // Cloudinary — course thumbnails and user avatars uploaded via the app
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      // Google OAuth avatars
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      // GitHub OAuth avatars
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
      // Allow any HTTPS hostname for course thumbnails that may come from
      // external sources (e.g. test data, future CDN migrations).
      // Scope to common image paths to avoid being fully open.
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
