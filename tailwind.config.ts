import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          50: "#f7f7f8",
          100: "#ececee",
          200: "#d9d9de",
          300: "#b8b8c1",
          400: "#91919f",
          500: "#737384",
          600: "#5d5d6b",
          700: "#4c4c58",
          800: "#41414a",
          900: "#393940",
          950: "#18181b",
        },
        forge: {
          50: "#f4f6f7",
          100: "#e3e8eb",
          200: "#c9d2d8",
          300: "#a4b3bc",
          400: "#778d9a",
          500: "#5c7280",
          600: "#4f616d",
          700: "#44525c",
          800: "#3c4750",
          900: "#343d45",
          950: "#23292e",
        },
        accent: {
          DEFAULT: "#c9a962",
          dim: "#a8894a",
          glow: "#e8d5a3",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "mesh-dark":
          "radial-gradient(ellipse 65% 55% at 92% 2%, rgba(70, 175, 255, 0.18) 0%, transparent 58%), radial-gradient(ellipse 70% 58% at 8% 94%, rgba(84, 210, 255, 0.14) 0%, transparent 56%), radial-gradient(ellipse 120% 90% at 50% -25%, rgba(139, 207, 255, 0.12) 0%, transparent 60%), linear-gradient(180deg, #0a172a 0%, #0d1f35 45%, #081525 100%)",
        "glass-shine":
          "linear-gradient(135deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0.02) 40%, rgba(255,255,255,0.08) 100%)",
        "silver-foil":
          "linear-gradient(125deg, #9ca3af 0%, #e5e7eb 25%, #6b7280 45%, #d1d5db 60%, #9ca3af 100%)",
      },
      boxShadow: {
        glass: "0 8px 32px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.06)",
        "glass-lg":
          "0 24px 80px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
        ring: "0 0 0 1px rgba(255, 255, 255, 0.08)",
      },
      animation: {
        "pulse-soft": "pulse-soft 4s ease-in-out infinite",
      },
      keyframes: {
        "pulse-soft": {
          "0%, 100%": { opacity: "0.5" },
          "50%": { opacity: "0.85" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
