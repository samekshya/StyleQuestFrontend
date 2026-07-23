"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const gemstones = ["#0F7B6F", "#1E56A0", "#C4314B", "#14B8A6"];

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");
  const homeHref = isAdmin ? "/admin/dashboard" : "/dashboard";
  const homeLabel = isAdmin ? "Go to admin dashboard" : "Go to dashboard";

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-ivory flex flex-col items-center justify-center text-center px-6">
      <h1 className="font-serif italic text-[32px] text-obsidian mb-3">
        Something went wrong
      </h1>
      <p className="text-[13px] font-sans font-light text-stone">
        An unexpected error occurred. Please try again or return to the
        dashboard.
      </p>
      <div className="flex gap-3 mt-6">
        <button
          onClick={reset}
          className="h-12 px-6 bg-obsidian text-ivory text-[13px] font-sans font-medium tracking-[0.02em] rounded-lg hover:bg-obsidian/90 transition-colors"
        >
          Try again
        </button>
        <Link
          href={homeHref}
          className="h-12 px-6 bg-white text-obsidian text-[13px] font-sans font-medium tracking-[0.02em] rounded-lg hover:bg-parchment/40 transition-colors inline-flex items-center"
          style={{ border: "0.5px solid #E5E3DC" }}
        >
          {homeLabel}
        </Link>
      </div>
      <div className="flex gap-1.5 mt-8">
        {gemstones.map((color) => (
          <span
            key={color}
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: color }}
          />
        ))}
      </div>
    </div>
  );
}

// Sprint check: sprint-1 item 2

// Sprint check: sprint-2 item 2

// Sprint check: sprint-3 item 2

// Sprint check: sprint-4 item 2

// Sprint check: sprint-5 item 2

// Sprint check: sprint-6 item 2

// Sprint check: sprint-7 item 2

// Sprint check: sprint-8 item 2

// Sprint check: sprint-9 item 2
