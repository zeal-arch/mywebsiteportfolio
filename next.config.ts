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
};

export default nextConfig;
