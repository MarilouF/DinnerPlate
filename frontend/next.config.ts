import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  async redirects() {
    return [{ source: "/", destination: "/catalog", permanent: false }];
  },
  experimental: {
    agentFeedback: true,
    // Recipe images travel through the save Server Action (resized client-side first).
    serverActions: { bodySizeLimit: "10mb" },
  },
  images: {
    // Uploaded recipe images, proxied from the backend by app/api/images/[id].
    localPatterns: [
      { pathname: "/api/images/**", search: "" },
      // App logo in public/, rendered via next/image on the catalog page.
      { pathname: "/dinner-plate-logo.png", search: "" },
    ],
  },
  // Allow devices on the local network (e.g. a phone) to load dev assets/HMR.
  allowedDevOrigins: ["192.168.*.*"],
  cacheComponents: true,
  partialPrefetching: true,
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
