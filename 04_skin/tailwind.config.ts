import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#ffffff",
        foreground: "#0f172a",
        surface: "#f8fafc",
        body: "#475569",
        "brand-orange": "#f97316",
        "brand-orange-deep": "#ea580c",
        "analytics-indigo": "#6366f1",
        kithly: {
          orange: "#f97316",
        },
      },
      boxShadow: {
        card: "0 12px 40px -24px rgba(15, 23, 42, 0.22)",
        soft: "0 16px 40px -30px rgba(15, 23, 42, 0.18)",
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
        "surface-glow":
          "radial-gradient(circle at top, rgba(249, 115, 22, 0.14), transparent 38%), linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)",
      },
    },
  },
  plugins: [],
};

export default config;
