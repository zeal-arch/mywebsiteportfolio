"use client";

import React from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

const BottomCat = dynamic(() => import("./WalkingCat"), {
  ssr: false,
  loading: () => null,
});

export default function Mascot() {
  const pathname = usePathname();

  // Hide the cat entirely on the resume page
  if (pathname?.startsWith("/resume")) {
    return null;
  }

  return <BottomCat />;
}
