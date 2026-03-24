import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0a0c10",
        surface: "#0d0f16",
        card: "#12141e",
        border: "#1a1c28",
        amber: {
          DEFAULT: "#c8a44a",
          dim: "rgba(200, 148, 74, 0.18)",
        },
        "text-primary": "#e0d6c4",
        "text-sec": "#8a8070",
        "text-muted": "#3c3830",
        ai: "#b8aa90",
        green: {
          DEFAULT: "#6aaa8a",
          dim: "rgba(106, 170, 138, 0.15)",
        },
        phil: {
          DEFAULT: "#a593d0",
          dim: "rgba(165, 147, 208, 0.2)",
        },
        psy: {
          DEFAULT: "#c87878",
          dim: "rgba(200, 120, 120, 0.2)",
        },
        adv: {
          DEFAULT: "#6fb8b0",
          dim: "rgba(111, 184, 176, 0.2)",
        },
      },
      fontFamily: {
        mono: ["var(--font-geist-mono)"],
        display: ["var(--font-cormorant)"],
      },
      maxWidth: {
        terminal: "72ch",
      },
      animation: {
        "cursor-blink": "cursor-blink 1s step-end infinite",
        "typing-dot": "typing-dot 1.2s ease-in-out infinite",
      },
      keyframes: {
        "cursor-blink": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
        "typing-dot": {
          "0%, 100%": { opacity: "0.15", transform: "scale(0.7)" },
          "50%": { opacity: "0.85", transform: "scale(1.2)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
