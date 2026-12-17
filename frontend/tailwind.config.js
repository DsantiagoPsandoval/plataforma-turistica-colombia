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
        // Paleta oficial Plataforma Turística de Colombia
        selva: {
          50: '#eef8f3',
          100: '#d4eee1',
          200: '#a9ddc4',
          500: '#1f8a59',
          600: '#1b7a4f',
          700: '#176B45', // Verde natural principal
          800: '#135939',
          900: '#0e442c',
        },
        sol: {
          50: '#fefbeb',
          100: '#fdf3c7',
          400: '#f7d165',
          500: '#F5C542', // Amarillo colombiano
          600: '#d9a41e',
          700: '#b38212',
        },
        azul: {
          50: '#eef4f9',
          100: '#d5e4f0',
          600: '#1b5382',
          700: '#16466e',
          800: '#123B5D', // Azul profundo
          900: '#0d2b45',
        },
        caribe: {
          50: '#ecfeff',
          500: '#06b6d4',
          600: '#0891b2',
          700: '#0e7490',
        },
        arena: '#F4F6F5', // Gris claro oficial
      },
      boxShadow: {
        soft: '0 10px 30px -10px rgba(18, 59, 93, 0.10)',
        elevated: '0 20px 45px -15px rgba(18, 59, 93, 0.16)',
      },
    },
  },
  plugins: [],
};
