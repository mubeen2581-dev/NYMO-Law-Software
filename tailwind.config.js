/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eef1f8',
          100: '#d6ddf0',
          200: '#adbae2',
          300: '#8498d4',
          400: '#5b75c5',
          500: '#3253b7',
          600: '#2642a0',
          700: '#1b3089',
          800: '#112272',
          900: '#0d1b5c',
          950: '#0a1240',
        },
        gold: {
          50: '#fdf9eb',
          100: '#faf0cc',
          200: '#f4e09a',
          300: '#edce67',
          400: '#e6bc35',
          500: '#d4a822',
          600: '#b88a1a',
          700: '#9a6f17',
          800: '#7d5918',
          900: '#654818',
          950: '#3a280a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
