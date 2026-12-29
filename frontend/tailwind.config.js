/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        brand: {
          blue: '#0057AD',
          blueHover: '#00468C',
          blueSecondary: '#2F80ED',
          yellow: '#F4C542',
          yellowHover: '#E5B632',
          bg: '#F7F9FC',
          card: '#FFFFFF',
          border: '#E5E7EB',
          text: '#111827',
          muted: '#6B7280',
        },
        dark: {
          950: '#F7F9FC',
          900: '#FFFFFF',
          800: '#F3F4F6',
          700: '#E5E7EB',
          600: '#D1D5DB',
          500: '#9CA3AF',
        },
        neon: {
          blue: '#0057AD',
          purple: '#2F80ED',
          cyan: '#0284C7',
          green: '#22C55E',
          red: '#EF4444',
          orange: '#F59E0B',
        },
        accent: {
          green: '#22C55E',
          red: '#EF4444',
          blue: '#0057AD',
          yellow: '#F4C542',
        },
      },
      animation: {
        'gradient-rotate': 'gradient-rotate 8s ease infinite',
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'spin-slow': 'spin-slow 3s linear infinite',
      },
      keyframes: {
        'gradient-rotate': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        'glow-pulse': {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'spin-slow': {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}
