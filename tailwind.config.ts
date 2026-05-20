import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "media",   // uses prefers-color-scheme automatically
  theme: {
    extend: {
      colors: {
        brand: {
          primary:   "#01473A",
          secondary: "#74C58F",
        },
      },
      fontFamily: {
        sans: ["-apple-system", "SF Pro Display", "Helvetica Neue", "sans-serif"],
        mono: ["SF Mono", "ui-monospace", "Menlo", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
