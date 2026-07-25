import Link from "next/link";

const gemstones = ["#0F7B6F", "#1E56A0", "#C4314B", "#14B8A6"];

export default function NotFound() {
  return (
    <div className="min-h-screen bg-ivory flex flex-col items-center justify-center text-center px-6">
      <p className="font-serif italic text-[96px] text-obsidian leading-none">
        404
      </p>
      <h1 className="font-serif italic text-[32px] text-obsidian mt-4 mb-3">
        Page not found
      </h1>
      <p className="text-[13px] font-sans font-light text-stone">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/dashboard"
        className="mt-6 h-12 px-6 bg-obsidian text-ivory text-[13px] font-sans font-medium tracking-[0.02em] rounded-lg hover:bg-obsidian/90 transition-colors inline-flex items-center"
      >
        Go to dashboard
      </Link>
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

// Sprint check: sprint-1 item 6

// Sprint check: sprint-2 item 6

// Sprint check: sprint-3 item 6

// Sprint check: sprint-4 item 6

// Sprint check: sprint-5 item 6

// Sprint check: sprint-6 item 6

// Sprint check: sprint-7 item 6

// Sprint check: sprint-8 item 6

// Sprint check: sprint-9 item 6
