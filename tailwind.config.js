/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  safelist: [
    'bg-black',
    'text-white',
    'absolute',
    'z-10',
    'top-4',
    'left-4',
    'bg-gray-800',
    'border',
    'border-gray-700',
    'w-full',
    'h-screen',
    'overflow-hidden',
    'relative'
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}