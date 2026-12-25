import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#F1F7F3',
          100: '#DCEBE2',
          200: '#BAD7C5',
          300: '#8CBCA0',
          400: '#5D9B78',
          500: '#397C57',
          600: '#276142',
          700: '#1D4D35',
          800: '#174C35',
          900: '#123928',
          950: '#0B2419',
        },
        earth: {
          50: '#FBF8F4',
          100: '#F4EDE2',
          200: '#E8D9C3',
          300: '#D5BB97',
          400: '#BE9667',
          500: '#A67846',
          600: '#8B5E34',
          700: '#6F4A2A',
          800: '#593B23',
          900: '#462F1D',
          950: '#291A10',
        },
        sage: {
          50: '#F6F8F5',
          100: '#EBF0E8',
          200: '#D6E0D1',
        },
        cream: '#F7F5F0',
        ink: '#1A241E',
        muted: '#55635A',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'var(--font-noto-tamil)', 'var(--font-noto-malayalam)', 'system-ui', 'sans-serif'],
        display: ['var(--font-plus-jakarta)', 'var(--font-noto-tamil)', 'var(--font-noto-malayalam)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 24px -4px rgba(18, 57, 40, 0.08)',
        card: '0 10px 30px -10px rgba(18, 57, 40, 0.12)',
        elevated: '0 20px 50px -16px rgba(18, 57, 40, 0.18)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'slide-down': {
          '0%': { opacity: '0', transform: 'translateY(-8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'fade-in': 'fade-in 0.45s ease-out forwards',
        'scale-in': 'scale-in 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        'slide-down': 'slide-down 0.28s ease-out forwards',
      },
    },
  },
  plugins: [],
};

export default config;
