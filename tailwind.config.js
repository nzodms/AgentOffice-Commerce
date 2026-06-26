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
        canvas: "#f5f6fa",
        line: {
          DEFAULT: "#e8eaf2",
          soft: "#eef0f6",
          strong: "#dde0ec",
        },
        ink: {
          DEFAULT: "#161922",
          soft: "#3a3f51",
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
        success: { soft: "#e7f7ee", DEFAULT: "#1f9d57", deep: "#157a42" },
        warn: { soft: "#fdf1e3", DEFAULT: "#e0871f", deep: "#b86a12" },
        danger: { soft: "#fdeceb", DEFAULT: "#dc4c44", deep: "#b5352e" },
      },
      boxShadow: {
        // système d'élévation premium, à base d'ombres douces et superposées
        soft: "0 1px 2px rgba(16,20,40,0.04), 0 4px 16px -8px rgba(16,20,40,0.10)",
        glass: "0 1px 2px rgba(16,20,40,0.04), 0 8px 28px -14px rgba(16,20,40,0.14)",
        "glass-sm": "0 1px 2px rgba(16,20,40,0.05), 0 2px 8px -4px rgba(16,20,40,0.09)",
        "glass-lg": "0 1px 3px rgba(16,20,40,0.05), 0 24px 60px -26px rgba(16,20,40,0.22)",
        panel: "inset 0 1px 0 rgba(255,255,255,0.6), 0 1px 2px rgba(16,20,40,0.04), 0 12px 34px -18px rgba(16,20,40,0.16)",
        pop: "0 1px 2px rgba(16,20,40,0.06), 0 18px 50px -16px rgba(16,20,40,0.26)",
        ring: "0 0 0 1px rgba(74,108,245,0.16), 0 10px 30px -12px rgba(74,108,245,0.32)",
        glow: "0 0 0 1px rgba(74,108,245,0.22), 0 0 28px -4px rgba(74,108,245,0.40)",
        "glow-amber": "0 0 0 1px rgba(224,135,31,0.24), 0 0 26px -4px rgba(224,135,31,0.40)",
        "glow-emerald": "0 0 0 1px rgba(31,157,87,0.22), 0 0 26px -4px rgba(31,157,87,0.36)",
        "inner-hi": "inset 0 1px 0 rgba(255,255,255,0.7)",
      },
      borderRadius: {
        "2xl": "1.1rem",
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
      backdropBlur: { xs: "2px" },
      transitionTimingFunction: {
        premium: "cubic-bezier(0.22, 1, 0.36, 1)",
        spring: "cubic-bezier(0.34, 1.56, 0.64, 1)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        rise: {
          "0%": { opacity: "0", transform: "translateY(10px) scale(0.99)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.55" },
        },
        "halo-pulse": {
          "0%, 100%": { opacity: "0.4", transform: "scale(1)" },
          "50%": { opacity: "0.85", transform: "scale(1.06)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-4px)" },
        },
        "spin-slow": { to: { transform: "rotate(360deg)" } },
        "dash-flow": { to: { strokeDashoffset: "-24" } },
        "pop-in": {
          "0%": { opacity: "0", transform: "scale(0.6)" },
          "60%": { transform: "scale(1.12)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        blip: {
          "0%": { opacity: "0", transform: "scale(0.4)" },
          "30%": { opacity: "1" },
          "100%": { opacity: "0", transform: "scale(1.8)" },
        },
        "gradient-pan": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s cubic-bezier(0.22,1,0.36,1) both",
        rise: "rise 0.55s cubic-bezier(0.22,1,0.36,1) both",
        shimmer: "shimmer 2.2s linear infinite",
        "pulse-soft": "pulse-soft 2s ease-in-out infinite",
        "halo-pulse": "halo-pulse 2.4s ease-in-out infinite",
        float: "float 4s ease-in-out infinite",
        "spin-slow": "spin-slow 18s linear infinite",
        "dash-flow": "dash-flow 1s linear infinite",
        "pop-in": "pop-in 0.4s cubic-bezier(0.34,1.56,0.64,1) both",
        blip: "blip 2.4s ease-out infinite",
        "gradient-pan": "gradient-pan 6s ease infinite",
      },
    },
  },
  plugins: [],
};
