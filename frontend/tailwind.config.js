/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",   // IMPORTANT FIX
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}