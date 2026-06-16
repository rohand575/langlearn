/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Constant brand palette
        brand: {
          DEFAULT: '#6157FF',
          50: '#EEEDFF',
          100: '#DEDCFF',
          200: '#C2BEFF',
          300: '#9E97FF',
          400: '#7B72FF',
          500: '#6157FF',
          600: '#4A40E0',
          700: '#3A32B4',
          dark: '#4A40E0',
        },
        success: { DEFAULT: '#3DD27E', dark: '#2BB36A', soft: '#E4F9ED' },
        danger: { DEFAULT: '#FF4D6D', dark: '#E63956', soft: '#FFE6EB' },
        streak: { DEFAULT: '#FF8A3D', dark: '#E8742B' },
        gold: { DEFAULT: '#FFC83D', dark: '#E8B020' },
        info: { DEFAULT: '#3DA8FF', dark: '#2B90E8' },
        grape: { DEFAULT: '#A855F7', dark: '#9333EA' },
        // Theme tokens (flip in dark mode via CSS vars)
        bg: 'rgb(var(--bg) / <alpha-value>)',
        surface: 'rgb(var(--surface) / <alpha-value>)',
        surface2: 'rgb(var(--surface-2) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        muted: 'rgb(var(--muted) / <alpha-value>)',
        subtle: 'rgb(var(--subtle) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['Nunito', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Baloo 2', 'Nunito', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
      boxShadow: {
        card: '0 1px 2px rgb(16 24 40 / 0.04), 0 4px 16px rgb(16 24 40 / 0.06)',
        cardhover: '0 2px 4px rgb(16 24 40 / 0.06), 0 12px 32px rgb(16 24 40 / 0.10)',
        pop: '0 10px 40px rgb(97 87 255 / 0.28)',
        inset: 'inset 0 -4px 0 rgb(0 0 0 / 0.12)',
      },
      keyframes: {
        'slide-up': { '0%': { transform: 'translateY(12px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        'fade-in': { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        pop: { '0%': { transform: 'scale(0.8)', opacity: '0' }, '60%': { transform: 'scale(1.05)' }, '100%': { transform: 'scale(1)', opacity: '1' } },
        shake: { '0%,100%': { transform: 'translateX(0)' }, '20%,60%': { transform: 'translateX(-6px)' }, '40%,80%': { transform: 'translateX(6px)' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        'ring-fill': { '0%': { strokeDashoffset: 'var(--dash)' }, '100%': { strokeDashoffset: '0' } },
      },
      animation: {
        'slide-up': 'slide-up 0.4s cubic-bezier(0.16,1,0.3,1) both',
        'fade-in': 'fade-in 0.3s ease both',
        pop: 'pop 0.35s cubic-bezier(0.16,1,0.3,1) both',
        shake: 'shake 0.4s ease both',
        float: 'float 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
