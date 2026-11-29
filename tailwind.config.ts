import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#F2F7F4',
          100: '#DCECE2',
          200: '#B8D8C5',
          300: '#8ABEA0',
          400: '#559E76',
          500: '#2D6A4F',
          600: '#23553E',
          700: '#1B4332',
          800: '#143326',
          900: '#0D2219',
        },
        cream: '#FAF7F0',
        beige: '#F1E9DA',
        gold: {
          100: '#FDF5E1',
          400: '#E5B44B',
          500: '#D9A02E',
          600: '#B8821D',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-playfair)', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
export default config;
