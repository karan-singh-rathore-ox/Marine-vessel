/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'maritime-50': '#f0f9ff',
        'maritime-100': '#e0f2fe', 
        'maritime-200': '#bae6fd',
        'maritime-300': '#7dd3fc',
        'maritime-400': '#38bdf8',
        'maritime-500': '#0ea5e9',
        'maritime-600': '#0284c7',
        'maritime-700': '#0369a1',
        'maritime-800': '#075985',
        'maritime-900': '#0c4a6e',
      }
    },
  },
  plugins: [],
}