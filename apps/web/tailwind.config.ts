import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#102D2B",
        navy: "#103F39",
        primary: "#16744D",
        secondary: "#66756E",
        canvas: "#F5F4ED",
        border: "#E1E7DE",
        success: "#16A36A",
        warning: "#A66D12",
        danger: "#DC5252",
        "ai-accent": "#B8841F",
      },
      borderRadius: {
        card: "12px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(16,45,43,.04), 0 8px 24px rgba(16,45,43,.05)",
      },
      keyframes: {
        "slide-in": {
          from: { transform: "translateX(100%)" },
          to: { transform: "translateX(0)" },
        },
      },
      animation: {
        "slide-in": "slide-in 220ms cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
