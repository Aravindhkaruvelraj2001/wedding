/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        wedding: {
          gold: '#C9A84C',
          'gold-light': '#E8D48B',
          cream: '#FFF8F0',
          blush: '#F8E8E0',
          rose: '#E8B4B8',
          'rose-dark': '#C88C90',
          wine: '#722F37',
          charcoal: '#2D2D2D',
        },
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Lato', 'Helvetica', 'Arial', 'sans-serif'],
        script: ['Great Vibes', 'cursive'],
      },
    },
  },
  plugins: [],
};
