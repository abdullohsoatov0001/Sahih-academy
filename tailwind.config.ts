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
        // These use CSS variables — change automatically with theme
        white: "rgb(var(--c-white) / <alpha-value>)",
        slate: {
          50:  "rgb(var(--c-slate-50)  / <alpha-value>)",
          100: "rgb(var(--c-slate-100) / <alpha-value>)",
          200: "rgb(var(--c-slate-200) / <alpha-value>)",
          300: "rgb(var(--c-slate-300) / <alpha-value>)",
          400: "rgb(var(--c-slate-400) / <alpha-value>)",
          500: "rgb(var(--c-slate-500) / <alpha-value>)",
          600: "rgb(var(--c-slate-600) / <alpha-value>)",
          700: "rgb(var(--c-slate-700) / <alpha-value>)",
          800: "rgb(var(--c-slate-800) / <alpha-value>)",
          900: "rgb(var(--c-slate-900) / <alpha-value>)",
        },
        // Fixed brand colors (don't change with theme)
        primary: {
          DEFAULT: "#0B2C5C",
          light:   "#1A4A8A",
          dark:    "#061A3A",
          50:      "#EEF3FC",
          100:     "#D4E1F7",
        },
        gold: {
          DEFAULT: "#C9A227",
          light:   "#E8C84A",
          pale:    "#FDF6DC",
          dark:    "#A07B10",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      animation: {
        "fade-up": "fadeUp 0.5s ease forwards",
        "fade-in": "fadeIn 0.4s ease forwards",
        float:     "float 3s ease-in-out infinite",
        shimmer:   "shimmer 2s linear infinite",
      },
      keyframes: {
        fadeUp:  { from: { opacity: "0", transform: "translateY(20px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        fadeIn:  { from: { opacity: "0" }, to: { opacity: "1" } },
        float:   { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-8px)" } },
        shimmer: { "0%": { backgroundPosition: "-200% 0" }, "100%": { backgroundPosition: "200% 0" } },
      },
      boxShadow: {
        card:       "0 4px 24px rgba(11,44,92,0.08)",
        "card-hover":"0 12px 48px rgba(11,44,92,0.16)",
        gold:       "0 4px 20px rgba(201,162,39,0.3)",
      },
    },
  },
  plugins: [],
};

export default config;
