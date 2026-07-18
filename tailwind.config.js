/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#fff1f2',
          100: '#ffe4e6',
          200: '#fecdd3',
          300: '#fda4af',
          400: '#fb7185',
          500: '#f43f5e',
          600: '#e11d48',
          700: '#be123c',
          800: '#9f1239',
          900: '#881337',
        },
        ink: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
        },
      },
      boxShadow: {
        soft: '0 2px 12px -2px rgba(15, 23, 42, 0.08), 0 1px 3px rgba(15, 23, 42, 0.04)',
        card: '0 4px 24px -6px rgba(15, 23, 42, 0.10)',
        pop: '0 8px 32px -8px rgba(225, 29, 72, 0.35)',
      },
      backgroundImage: {
        'funhub-gradient': 'linear-gradient(135deg, #f43f5e 0%, #fb7185 35%, #f59e0b 100%)',
        'funhub-soft': 'linear-gradient(135deg, #fff1f2 0%, #fff7ed 100%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
        'pop': 'pop 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
        'heart': 'heart 0.6s ease-out',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        slideUp: { '0%': { opacity: 0, transform: 'translateY(12px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        pop: { '0%': { transform: 'scale(0.9)' }, '50%': { transform: 'scale(1.05)' }, '100%': { transform: 'scale(1)' } },
        heart: { '0%': { transform: 'scale(0)', opacity: 0 }, '15%': { transform: 'scale(1.3)', opacity: 1 }, '40%': { transform: 'scale(0.95)' }, '60%': { transform: 'scale(1)' }, '100%': { transform: 'scale(1)', opacity: 0 } },
      },
    },
  },
  plugins: [],
};
