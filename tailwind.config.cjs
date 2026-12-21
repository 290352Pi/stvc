/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { brand: '#b3261e', brand2: '#8f1d17', pine: '#1f5d46', cream: '#fff8ec', gold: '#c99a2e' },
    },
  },
  plugins: [],
};
