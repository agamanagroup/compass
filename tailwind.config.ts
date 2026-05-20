import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["DM Sans", "ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
        mono: ["DM Mono", "ui-monospace", "Menlo", "monospace"],
      },
      colors: {
        compass: {
          bg: "#0e0e10",
          card: "#141416",
          elevated: "#1a1a1e",
          border: "#242428",
          accent: "#4a6f50",
          "accent-light": "#a0bea5",
          text: "#f5f2eb",
          muted: "#6b7b6e",
        },
      },
    },
  },
  plugins: [],
};

export default config;
