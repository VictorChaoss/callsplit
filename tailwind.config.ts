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
        pump: {
          black: "#080B10",
          bg: "#0B0E14",
          surface: "#111622",
          card: "#161D2C",
          border: "#1E2638",
          green: "#00E5A0",
          greenSoft: "#34F5B8",
          purple: "#9945ff",
          yellow: "#F5A623",
          pink: "#F43F5E",
          cyan: "#38bdf8",
          muted: "#8A94A6",
        },
        terminal: {
          bg: "#0B0E14",
          panel: "#111622",
          hover: "#161D2C",
          inset: "#080B10",
          border: "#1E2638",
          borderStrong: "#2A354D",
          emerald: "#00E5A0",
          amber: "#F5A623",
          red: "#F43F5E",
          text: "#F1F5F9",
          muted: "#8A94A6",
          dim: "#526075",
        },
      },
      fontFamily: {
        sans: ['"Inter"', "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        display: ['"Inter"', "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      keyframes: {
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%": { transform: "translateX(-2px)" },
          "40%": { transform: "translateX(2px)" },
          "60%": { transform: "translateX(-1px)" },
          "80%": { transform: "translateX(1px)" },
        },
      },
      animation: {
        shake: "shake 0.35s ease-in-out",
      },
    },
  },
  plugins: [],
};
export default config;
