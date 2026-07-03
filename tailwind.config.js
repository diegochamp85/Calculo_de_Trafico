/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "Segoe UI", "system-ui", "sans-serif"]
      },
      colors: {
        ink: "#17202a",
        steel: "#506070",
        lane: "#2563eb",
        safety: "#0f766e",
        warning: "#b45309"
      }
    }
  },
  plugins: []
};
