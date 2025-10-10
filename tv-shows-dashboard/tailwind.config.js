/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        'bg-main': '#F9F3DB',
        'bg-white': '#FBF8ED',
        'bg-accent': '#F5F0DE',
        'text-primary': '#1A1A1A',
        'text-secondary': '#3D3D3D',
        'text-light': '#757575',
        'accent': '#C33D2D',
        'yellow': '#F1C44F',
        'blue': '#2C6189',
        'green': '#165830',
        'border': '#E8E0C8',
        'border-light': '#F2EDD9',
      },
    },
  },
  plugins: [],
}
