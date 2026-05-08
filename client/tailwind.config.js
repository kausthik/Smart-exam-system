/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans:    ['DM Sans', 'system-ui', 'sans-serif'],
        display: ['DM Serif Display', 'Georgia', 'serif'],
      },
      colors: {
        brand: {
          50:  '#eeedfe',
          100: '#cecbf6',
          200: '#afa9ec',
          400: '#7f77dd',
          500: '#6c63ff',
          600: '#534ab7',
          700: '#3c3489',
          800: '#26215c',
        },
        surface: {
          DEFAULT: '#13161e',
          2:       '#1a1d27',
          3:       '#22263a',
        },
      },
      borderColor: { DEFAULT: 'rgba(255,255,255,0.08)' },
    },
  },
  plugins: [],
};
