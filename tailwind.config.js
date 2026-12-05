/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './js/ui.js'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: '#07143F',
        surface: '#0E2050',
        elevated: '#152A66',
        line: '#22376F',
        gold: '#FAB440',
        iris: '#4E47C6',
        irislight: '#8E8AD9',
        ivory: '#F8FAFC',
        muted: '#A8B2C4',
        danger: '#FF6B85',
      },
    },
  },
  plugins: [],
};
