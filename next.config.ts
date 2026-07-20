import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Transpile Three.js packages that ship as ESM-only
  transpilePackages: ["three", "@react-three/fiber", "@react-three/drei"],

  // React Compiler — exclude R3F components that rely on mutable refs
  reactCompiler: {
    compilationMode: "annotation",
  },
};

export default nextConfig;
