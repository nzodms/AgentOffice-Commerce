/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "SF Pro Display",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "system-ui",
          "sans-serif",
        ],
        mono: ["SF Mono", "ui-monospace", "Menlo", "monospace"],
      },
      colors: {
        canvas: "#f6f7fb",
        ink: {
          DEFAULT: "#1a1d29",
          soft: "#3d4254",
          muted: "#6b7185",
          faint: "#9aa0b4",
        },
        brand: {
          50: "#eef3ff",
          100: "#dde7ff",
          200: "#c2d4ff",
          300: "#9bb6ff",
          400: "#6f8ffb",
          500: "#4a6cf5",
          600: "#3450e6",
          700: "#283dc4",
          800: "#24359e",
          900: "#23337d",
        },
        success: {
          soft: "#e7f7ee",
          DEFAULT: "#1f9d57",
          deep: "#157a42",
        },
        warn: {
          soft: "#fdf1e3",
          DEFAULT: "#e0871f",
          deep: "#b86a12",
        },
        danger: {
          soft: "#fdeceb",
          DEFAULT: "#dc4c44",
          deep: "#b5352e",
        },
      },
      boxShadow: {
        glass: "0 1px 2px rgba(20,24,40,0.04), 0 8px 30px -12px rgba(20,24,40,0.12)",
        "glass-lg": "0 1px 3px rgba(20,24,40,0.05), 0 24px 60px -24px rgba(20,24,40,0.20)",
        "glass-sm": "0 1px 2px rgba(20,24,40,0.05), 0 2px 8px -4px rgba(20,24,40,0.10)",
        ring: "0 0 0 1px rgba(74,108,245,0.18), 0 8px 30px -10px rgba(74,108,245,0.30)",
        glow: "0 0 0 1px rgba(74,108,245,0.25), 0 0 24px -2px rgba(74,108,245,0.35)",
      },
      borderRadius: {
        "2xl": "1.1rem",
        "3xl": "1.5rem",
      },
      backdropBlur: {
        xs: "2px",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.55" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-4px)" },
        },
        "spin-slow": {
          to: { transform: "rotate(360deg)" },
        },
        "dash-flow": {
          to: { strokeDashoffset: "-24" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s cubic-bezier(0.22,1,0.36,1) both",
        shimmer: "shimmer 2.2s linear infinite",
        "pulse-soft": "pulse-soft 2s ease-in-out infinite",
        float: "float 4s ease-in-out infinite",
        "spin-slow": "spin-slow 18s linear infinite",
        "dash-flow": "dash-flow 1s linear infinite",
      },
    },
  },
  plugins: [],
};
