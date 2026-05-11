/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        green: {
          dark: '#0d4a2e',
          DEFAULT: '#166534',
          mid: '#16a34a',
          light: '#22c55e',
          pale: '#dcfce7',
        },
        amber: {
          DEFAULT: '#f59e0b',
          light: '#fbbf24',
          pale: '#fef3c7',
        },
      },
      fontFamily: {
        sora: ['Sora', 'sans-serif'],
        jakarta: ['"Plus Jakarta Sans"', 'sans-serif'],
        serif: ['"DM Serif Display"', 'serif'],
      },
      borderRadius: {
        xl2: '20px',
        xl3: '28px',
        xl4: '36px',
      },
      animation: {
        'fade-up': 'fadeUp 0.5s ease-out both',
        'fade-in': 'fadeIn 0.4s ease-out both',
        'scale-in': 'scaleIn 0.5s cubic-bezier(0.34,1.56,0.64,1) both',
        'progress': 'progress 1.5s ease-out both',
        'pulse-ring': 'pulseRing 2s ease-in-out infinite',
        'slide-up': 'slideUp 0.4s cubic-bezier(0.34,1.56,0.64,1) both',
      },
      keyframes: {
        fadeUp: { from: { opacity: '0', transform: 'translateY(20px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        scaleIn: { from: { opacity: '0', transform: 'scale(0.7)' }, to: { opacity: '1', transform: 'scale(1)' } },
        progress: { from: { width: '0%' }, to: { width: 'var(--progress-width)' } },
        pulseRing: { '0%,100%': { boxShadow: '0 0 0 0 rgba(22,163,74,0.3)' }, '50%': { boxShadow: '0 0 0 12px rgba(22,163,74,0)' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(100px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
      },
      boxShadow: {
        green: '0 8px 32px rgba(22,101,52,0.25)',
        amber: '0 8px 32px rgba(245,158,11,0.30)',
        card: '0 4px 20px rgba(0,0,0,0.08)',
        'card-lg': '0 12px 40px rgba(0,0,0,0.12)',
      },
    },
  },
  plugins: [],
};
