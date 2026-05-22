import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#05060a",
          elev: "#0a0c14",
          card: "#0d1018",
        },
        line: "#1a1f2e",
        ink: {
          DEFAULT: "#e6e8ee",
          muted: "#8a91a3",
          dim: "#5a6172",
        },
        accent: {
          DEFAULT: "#7c5cff",
          cyan: "#22d3ee",
          lime: "#a3e635",
          pink: "#f472b6",
          amber: "#fbbf24",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular"],
      },
      backgroundImage: {
        "grid": "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
        "radial-fade": "radial-gradient(ellipse at top, rgba(124,92,255,0.18), transparent 60%)",
        "aurora": "conic-gradient(from 180deg at 50% 50%, #7c5cff, #22d3ee, #a3e635, #f472b6, #7c5cff)",
      },
      boxShadow: {
        "glow": "0 0 40px -10px rgba(124,92,255,0.45)",
        "glow-cyan": "0 0 40px -10px rgba(34,211,238,0.45)",
      },
      animation: {
        "shimmer": "shimmer 2.5s linear infinite",
        "float": "float 6s ease-in-out infinite",
        "pulse-slow": "pulse 4s ease-in-out infinite",
        "scan": "scan 3s linear infinite",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100vh)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
