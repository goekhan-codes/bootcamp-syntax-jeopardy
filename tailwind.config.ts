import type { Config } from "tailwindcss";

/**
 * Tailwind-Theme, abgeleitet aus dem Corporate Design von syntax-institut.de.
 * Die Farben wurden direkt aus dem kompilierten CSS der Website extrahiert.
 *
 * Marken-Kernfarben:
 *   Navy      #060f38  (Hauptfarbe)
 *   Gelb      #fff250  (Akzent/Signal)
 *   Lavendel  #ad9afe  (Highlight)
 *   Hellblau  #e9f1fa  (Seitenhintergrund)
 *   Fläche    #edeafc  (Cards/Panels)
 */
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./data/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "#060f38",
          medium: "#263157",
          accent: "#fff250",
          accentDark: "#f9e91b",
          purple: "#ad9afe",
          purpleDark: "#9178fd",
          bg: "#e9f1fa",
          surface: "#edeafc",
          text: "#131c44",
          textMuted: "#2b3356",
          border: "#8798b4",
          green: "#00c758",
          pink: "#fad6f0",
          mint: "#bcf5cb",
        },
        // Team-Farben: Rot vs. Blau (Blau stammt aus der Marken-Palette)
        team: {
          red: "#fb2c36",
          redDark: "#e40014",
          blue: "#1885f9",
          blueDark: "#0b63c7",
        },
      },
      fontFamily: {
        // Original-Schriften der Marke (via Fontshare-API geladen, siehe layout.tsx)
        display: ['"Clash Display"', "system-ui", "sans-serif"],
        sans: ['"Clash Grotesk"', "system-ui", "sans-serif"],
      },
      borderRadius: {
        sm: "4px",
        md: "6px",
        lg: "8px",
        xl: "12px",
        "2xl": "16px",
        "3xl": "24px",
      },
      boxShadow: {
        // Weiche, navy-getönte Schatten wie auf der Syntax-Website
        soft: "0 4px 20px rgba(6,15,56,0.05)",
        card: "0 8px 30px rgba(6,15,56,0.10)",
        deep: "0 12px 40px rgba(6,15,56,0.15)",
        glow: "0 0 35px rgba(173,154,254,0.45)",
      },
      keyframes: {
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        floatSlow: {
          "0%,100%": { transform: "translateY(0) translateX(0)" },
          "50%": { transform: "translateY(-24px) translateX(12px)" },
        },
        wiggle: {
          "0%,100%": { transform: "rotate(-7deg)" },
          "50%": { transform: "rotate(7deg)" },
        },
        pop: {
          "0%": { transform: "scale(1)" },
          "45%": { transform: "scale(1.18)" },
          "100%": { transform: "scale(1)" },
        },
        slideIn: {
          "0%": { transform: "translateX(-28px)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
        slideUp: {
          "0%": { transform: "translateY(30px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        bounceIn: {
          "0%": { transform: "scale(0.85)", opacity: "0" },
          "60%": { transform: "scale(1.04)", opacity: "1" },
          "100%": { transform: "scale(1)" },
        },
        dance: {
          "0%,100%": { transform: "translateY(0) rotate(-6deg)" },
          "25%": { transform: "translateY(-16px) rotate(6deg)" },
          "50%": { transform: "translateY(0) rotate(-6deg)" },
          "75%": { transform: "translateY(-9px) rotate(4deg)" },
        },
        gradientMove: {
          "0%,100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        countPulse: {
          "0%,100%": { transform: "scale(1)", opacity: "1" },
          "50%": { transform: "scale(1.25)", opacity: "0.7" },
        },
      },
      animation: {
        float: "float 3s ease-in-out infinite",
        "float-slow": "floatSlow 9s ease-in-out infinite",
        wiggle: "wiggle 1.1s ease-in-out infinite",
        pop: "pop 0.35s ease-out",
        "slide-in": "slideIn 0.45s cubic-bezier(0.22,1,0.36,1)",
        "slide-up": "slideUp 0.5s ease-out both",
        "bounce-in": "bounceIn 0.4s ease-out",
        dance: "dance 1.2s ease-in-out infinite",
        "gradient-move": "gradientMove 12s ease infinite",
        shimmer: "shimmer 2s infinite",
        "count-pulse": "countPulse 1s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
