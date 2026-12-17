/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Figtree"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Orbitron"', '"Figtree"', 'system-ui', 'sans-serif'],
      },
      colors: {
        night: {
          bg: '#03050f',
          panel: '#090c1b',
          panel2: '#0e1224',
          line: '#22263f',
          muted: '#a3a7c2',
        },
        neon: {
          violet: '#a855f7',
          lilac: '#a78bfa',
          blue: '#3b82f6',
          cyan: '#5eead4',
        },
        // Mapeo armónico de tokens existentes al tema oscuro premium
        selva: {
          50: '#161b36',
          100: '#1f2547',
          200: '#2d3463',
          500: '#a855f7',
          600: '#8b5cf6',
          700: '#7c5cf6',
          800: '#6d4bd0',
          900: '#0b0e1f',
        },
        sol: {
          50: '#1b1838',
          100: '#26204d',
          400: '#c084fc',
          500: '#a855f7',
          600: '#7c5cf6',
          700: '#6d3fb8',
        },
        azul: {
          50: '#11162b',
          100: '#1a2140',
          600: '#5b95ff',
          700: '#4f9dff',
          800: '#f3f4fb',
          900: '#03050f',
        },
        arena: '#03050f',
      },
      boxShadow: {
        soft: '0 10px 30px -10px rgba(0, 0, 0, 0.55)',
        elevated: '0 14px 40px -10px rgba(124, 92, 246, 0.35)',
        glow: '0 8px 34px -10px #7c5cf6',
      },
    },
  },
  plugins: [],
};
