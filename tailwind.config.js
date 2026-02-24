/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        background: '#FAF7F2',
        foreground: '#1A0F0A',
        accent: '#D4750A',
        success: '#2D6A4F',
      },
      fontFamily: {
        heading: ['"Crimson Pro"', 'serif'],
        body: ['"IBM Plex Sans"', 'sans-serif'],
        tamil: ['"Noto Sans Tamil"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
