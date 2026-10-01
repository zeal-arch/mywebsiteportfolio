import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Transpile Three.js packages that ship as ESM-only
  transpilePackages: ["three", "@react-three/fiber", "@react-three/drei"],

  // React Compiler — exclude R3F components that rely on mutable refs
  reactCompiler: {
    compilationMode: "annotation",
  },

  // Optimise local images: serve WebP/AVIF automatically
  images: {
    formats: ["image/avif", "image/webp"],
    // Add external domains here if you ever use remote images, e.g.:
    // domains: ["example.com"],
  },

  compress: true,
  poweredByHeader: false,

  // Set long-term immutable caching headers for static assets, images & animations.
  // ":path+" (one or more segments) matches files inside the folder but NOT the folder path itself:
  // "/projects/:path*" also matched the /projects PAGE, so browsers cached its HTML for a year.
  async headers() {
    return [
      {
        source: "/cat/:path+",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/projects/:path+",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/theme-toggle/:path+",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/resume.pdf",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
