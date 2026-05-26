/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: "#040208",
          panel: "rgba(10, 8, 18, 0.75)",
          border: "rgba(120, 80, 240, 0.25)",
          text: "#e2dcfa",
          primary: "#a855f7",
          accent: "#22d3ee",
          neonGreen: "#10b981",
          neonRed: "#ef4444",
          neonOrange: "#f97316"
        }
      },
      fontFamily: {
        mono: ["Courier New", "Courier", "monospace"]
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
      }
    },
  },
  plugins: [],
};
