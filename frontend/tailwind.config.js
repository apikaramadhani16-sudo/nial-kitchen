/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: '#FFF8EE',
          50: '#FFFCF7',
          100: '#FFF8EE',
          200: '#FDF1DF',
          300: '#FCE7C8',
        },
        peach: {
          DEFAULT: '#F6C99E',
          50: '#FEF8F3',
          100: '#FDEFE3',
          200: '#FBDAC0',
          300: '#F6C99E',
          400: '#EEAF75',
          500: '#E5914B',
          dark: '#D47E35',
        },
        sage: {
          DEFAULT: '#A8B99A',
          50: '#F4F7F2',
          100: '#E7EDE4',
          200: '#D1DEC9',
          300: '#BCCFB0',
          400: '#A8B99A',
          500: '#8A9F7B',
          dark: '#687D59',
        },
        darkbrown: {
          DEFAULT: '#56351F',
          50: '#F8F5F3',
          100: '#EDE4DE',
          200: '#D5C2B6',
          300: '#B49784',
          400: '#88634B',
          500: '#56351F',
          600: '#462A17',
          700: '#38200F',
          dark: '#271508',
        },
        terracotta: {
          DEFAULT: '#A0482B',
          hover: '#883B20',
          light: '#FDF2EE',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        serif: ['"CleanAmpersand"', '"Playfair Display"', 'serif'],
      },
      boxShadow: {
        'soft': '0 8px 30px rgba(86, 53, 31, 0.06)',
        'card': '0 10px 25px -5px rgba(86, 53, 31, 0.08), 0 8px 10px -6px rgba(86, 53, 31, 0.05)',
        'peach': '0 10px 25px -5px rgba(246, 201, 158, 0.4)',
      }
    },
  },
  plugins: [],
}
