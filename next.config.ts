import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Lets phones on the same Wi-Fi open the dev server by its network address.
  allowedDevOrigins: ["192.168.1.*"],
  experimental: {
    // Room for a profile photo or a company document (4 MB each).
    serverActions: { bodySizeLimit: "5mb" },
  },
  redirects() {
    // Referral links use /register?ref=...; the query is kept.
    return [{ source: "/register", destination: "/jobseeker-register", permanent: false }];
  },
  images: {
    remotePatterns: [new URL("https://employer.jobmatchynepal.com/media/**")],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
