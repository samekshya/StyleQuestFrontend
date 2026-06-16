import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        emerald: {
          DEFAULT: "#0F7B6F",
          dark: "#0A5950",
          light: "#E6F7F5",
        },
        sapphire: {
          DEFAULT: "#1E56A0",
          light: "#E8F0FA",
        },
        ruby: {
          DEFAULT: "#C4314B",
          light: "#FEF0F2",
        },
        teal: {
          DEFAULT: "#14B8A6",
          light: "#E6FFF9",
        },
        surface: "#F3F4F6",
        border: "#E5E7EB",
        "text-primary": "#111518",
        "text-secondary": "#6B7280",
        "text-hint": "#9CA3AF",
        sidebar: "#111518",
      },
      fontFamily: {
        sora: ["var(--font-sora)", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
