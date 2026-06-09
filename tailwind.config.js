/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
    "./src/popup/**/*.{js,ts,jsx,tsx}",
    "./src/options/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#F0F4F8',
          100: '#D9E2EC',
          200: '#BCCCDC',
          300: '#9FB3C8',
          400: '#829AB1',
          500: '#627D98',
          600: '#486581',
          700: '#334E68',
          800: '#243B53',
          900: '#1E3A5F',
        },
        danger: {
          50: '#FDECEA',
          100: '#FBD5D0',
          500: '#E74C3C',
          600: '#C0392B',
          700: '#A93226',
        },
        success: {
          50: '#E8F6EF',
          100: '#C8EBD9',
          500: '#27AE60',
          600: '#229954',
          700: '#1E8449',
        },
        warning: {
          50: '#FEF5E7',
          100: '#FDEBD0',
          500: '#F39C12',
          600: '#D68910',
          700: '#B9770E',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Noto Sans SC"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      animation: {
        'fade-in-up': 'fadeInUp 0.5s ease-out forwards',
        'pulse-orange': 'pulseOrange 2s ease-in-out infinite',
        'flash-red': 'flashRed 0.5s ease-in-out 3',
        'bounce-in': 'bounceIn 0.3s ease-out',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseOrange: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(243, 156, 18, 0.4)' },
          '50%': { boxShadow: '0 0 0 10px rgba(243, 156, 18, 0)' },
        },
        flashRed: {
          '0%, 100%': { color: '#1E293B' },
          '50%': { color: '#E74C3C' },
        },
        bounceIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
