import type { Config } from 'tailwindcss';

/**
 * -----------------------------------------------------------------------------
 * BRAND COLOR CUSTOMIZATION
 * -----------------------------------------------------------------------------
 * Want to re-brand the whole site? Change the `primary` and `accent` color
 * scales below. Everything (buttons, links, badges, highlights) uses these
 * tokens, so a single edit here restyles the entire website.
 *
 * The `primary` scale is your main brand color (default: a trustworthy blue).
 * The `ink` scale is the deep cinematic dark used for immersive sections.
 * The `whatsapp` scale is the WhatsApp-green used for booking CTAs.
 * -----------------------------------------------------------------------------
 */
const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './data/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb', // main brand color
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
          950: '#172554',
        },
        // Deep cinematic darks — the "studio floor" of the site.
        ink: {
          950: '#050607',
          900: '#0a0c0f',
          800: '#101318',
          700: '#181c23',
          600: '#232830',
          500: '#343a45',
        },
        // Warm off-white used for the light editorial sections.
        bone: {
          50: '#faf9f7',
          100: '#f4f2ee',
          200: '#e8e5df',
        },
        // WhatsApp brand green — used for all booking CTAs.
        whatsapp: {
          light: '#25D366',
          DEFAULT: '#128C7E',
          dark: '#075E54',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      transitionTimingFunction: {
        // Slow, expensive-feeling cinematic easing.
        cinematic: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        'pulse-ring': {
          '0%': { transform: 'scale(0.9)', opacity: '0.7' },
          '70%': { transform: 'scale(1.4)', opacity: '0' },
          '100%': { transform: 'scale(1.4)', opacity: '0' },
        },
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        /** Slow cinematic push-in on hero imagery. */
        'slow-zoom': {
          '0%': { transform: 'scale(1.08)' },
          '100%': { transform: 'scale(1)' },
        },
        /** Scroll indicator line travelling downwards. */
        'scroll-hint': {
          '0%': { transform: 'scaleY(0)', transformOrigin: 'top' },
          '45%': { transform: 'scaleY(1)', transformOrigin: 'top' },
          '55%': { transform: 'scaleY(1)', transformOrigin: 'bottom' },
          '100%': { transform: 'scaleY(0)', transformOrigin: 'bottom' },
        },
        'modal-in': {
          '0%': { opacity: '0', transform: 'translateY(24px) scale(0.98)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'sheet-in': {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' },
        },
        'overlay-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'pulse-ring': 'pulse-ring 2.6s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fade-in 0.4s ease-out',
        shimmer: 'shimmer 1.5s infinite',
        'slow-zoom': 'slow-zoom 2.6s cubic-bezier(0.16, 1, 0.3, 1) both',
        'scroll-hint': 'scroll-hint 2.4s cubic-bezier(0.65, 0, 0.35, 1) infinite',
        'modal-in': 'modal-in 0.45s cubic-bezier(0.16, 1, 0.3, 1) both',
        'sheet-in': 'sheet-in 0.4s cubic-bezier(0.16, 1, 0.3, 1) both',
        'overlay-in': 'overlay-in 0.3s ease-out both',
      },
    },
  },
  plugins: [],
};

export default config;
