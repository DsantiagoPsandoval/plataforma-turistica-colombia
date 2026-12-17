/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      colors: {
        selva: {
          50: '#effaf6',
          100: '#d7f4e9',
          200: '#b1e8d5',
          500: '#10b981',
          600: '#059669',
          700: '#0b6e56',
          800: '#0b4f3f',
          900: '#073b2f',
        },
        sol: {
          50: '#fffbeb',
          100: '#fef3c7',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
        },
        caribe: {
          50: '#ecfeff',
          500: '#06b6d4',
          600: '#0891b2',
          700: '#0e7490',
        },
        arena: '#FAF8F5',
      },
      boxShadow: {
        soft: '0 10px 30px -10px rgba(11, 79, 63, 0.12)',
        elevated: '0 20px 45px -15px rgba(15, 23, 42, 0.16)',
      },
    },
  },
  plugins: [],
};
