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
        obsidian: "#0D0D0B",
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
        ivory: "#F7F5F0",
        parchment: "#E5E3DC",
        stone: "#888780",
      },
      fontFamily: {
        serif: ["var(--font-dm-serif)", "serif"],
        sans: ["var(--font-sora)", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
