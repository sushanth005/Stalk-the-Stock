/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        tv: {
          bg: 'rgba(var(--color-tv-bg), <alpha-value>)',
          panel: 'rgba(var(--color-tv-panel), <alpha-value>)',
          border: 'rgba(var(--color-tv-border), var(--panel-border-opacity))',
          primary: 'rgba(var(--color-tv-primary), <alpha-value>)',
          secondary: 'rgba(var(--color-tv-secondary), <alpha-value>)',
          muted: 'rgba(var(--color-tv-muted), <alpha-value>)',
        },
        accent: {
          green: '#39B549',        // brand primary green
          light: '#5FD96F',        // bright green for hover/glows
          dark: '#1A7A27',         // deep green for backgrounds
          navy: '#0A1520',         // rich navy
        },
        positive: '#39B549',
        negative: '#FF4C4C',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'panel': 'var(--shadow-panel)',
        'glow': '0 0 24px rgba(57, 181, 73, 0.35)',
        'glow-sm': '0 0 12px rgba(57, 181, 73, 0.2)',
      },
      backdropBlur: {
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
      },
      animation: {
        'shimmer': 'shimmer 2s infinite linear',
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%': { opacity: '0.8', transform: 'scale(1.05)' },
        }
      }
    },
  },
  plugins: [],
}
