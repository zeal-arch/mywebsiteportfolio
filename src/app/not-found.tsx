import Link from "next/link";
import { DynaPuff } from "next/font/google";

const dynaPuff = DynaPuff({ subsets: ["latin"], weight: ["600"], display: "swap" });

export default function NotFound() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center px-6 text-center pt-32 pb-16 min-h-[70vh]">
      <h1
        className={`${dynaPuff.className} text-[clamp(80px,15vw,150px)] leading-none tracking-tight text-(--primary-blue) mb-4`}
        style={{ textShadow: "0px 4px 24px rgba(62, 115, 155, 0.2)" }}
      >
        404
      </h1>
      <h2 className="text-2xl md:text-3xl font-medium text-foreground mb-4">
        Page not found
      </h2>
      <p className="text-foreground/70 max-w-[500px] mx-auto mb-10 text-[15px] md:text-lg">
        The page you are looking for doesn&apos;t exist or has been moved.
      </p>
      
      <Link href="/" className="btn-primary">
        RETURN HOME
      </Link>
    </main>
  );
}
