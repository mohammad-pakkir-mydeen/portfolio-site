/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: "oklch(var(--canvas) / <alpha-value>)",
          soft: "oklch(var(--canvas-soft) / <alpha-value>)",
        },
        panel: {
          DEFAULT: "oklch(var(--panel) / <alpha-value>)",
          raised: "oklch(var(--panel-raised) / <alpha-value>)",
          border: "oklch(var(--panel-border) / <alpha-value>)",
        },
        ink: {
          DEFAULT: "oklch(var(--ink) / <alpha-value>)",
          muted: "oklch(var(--ink-muted) / <alpha-value>)",
          faint: "oklch(var(--ink-faint) / <alpha-value>)",
        },
        good: "oklch(var(--good) / <alpha-value>)",
        alarm: "oklch(var(--alarm) / <alpha-value>)",
        accent: {
          DEFAULT: "oklch(var(--accent) / <alpha-value>)",
          indigo: "oklch(var(--accent) / <alpha-value>)",
          violet: "oklch(var(--accent-soft) / <alpha-value>)",
          blue: "oklch(var(--accent) / <alpha-value>)",
          cyan: "oklch(var(--accent-cool) / <alpha-value>)",
        },
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["Inter Variable", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono Variable", "ui-monospace", "monospace"],
      },
      borderRadius: {
        card: "var(--radius)",
        control: "var(--radius-control)",
      },
      maxWidth: {
        content: "1240px",
      },
      backgroundImage: {
        "grid-fade":
          "radial-gradient(ellipse 80% 50% at 50% -10%, oklch(var(--accent) / 0.09), transparent 68%)",
      },
      boxShadow: {
        card: "var(--card-shadow)",
        window: "0 24px 70px -12px rgba(0,0,0,0.65)",
        glow: "0 8px 24px -14px oklch(var(--accent) / 0.45)",
      },
      keyframes: {
        pop: { "0%": { opacity: 0, transform: "translateY(10px) scale(0.98)" } },
        "fade-up": {
          "0%": { opacity: 0, transform: "translateY(14px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        "count-fade": {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
        pulseSoft: {
          "0%, 100%": { opacity: 0.5 },
          "50%": { opacity: 1 },
        },
      },
      animation: {
        pop: "pop 180ms cubic-bezier(0.16,1,0.3,1)",
        "fade-up": "fade-up 0.5s cubic-bezier(0.16,1,0.3,1) forwards",
        "pulse-soft": "pulseSoft 2.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
