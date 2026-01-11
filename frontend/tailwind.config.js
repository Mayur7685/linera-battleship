import { heroui } from "@heroui/theme";

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        linera: {
          primary: "#DE2A02",
          secondary: "#1a1a2e",
          accent: "#4a9eff",
          dark: "#0f0f1a",
          light: "#f5f5f7",
        },
        battleship: {
          water: "#1e3a5f",
          hit: "#dc2626",
          miss: "#6b7280",
          ship: "#374151",
          hover: "#3b82f6",
        },
      },
      fontFamily: {
        sans: ["Epilogue", "sans-serif"],
        display: ["Hanken Grotesk", "sans-serif"],
        mono: ["Fira Code", "monospace"],
      },
    },
  },
  darkMode: "class",
  plugins: [heroui()],
};
