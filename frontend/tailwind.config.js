/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        medical: {
          low: "#16a34a",
          high: "#dc2626",
          info: "#2563eb",
        },
      },
    },
  },
  plugins: [],
};

