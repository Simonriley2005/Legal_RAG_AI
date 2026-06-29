/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        legal: {
          bg:          '#0C1018',
          surface:     '#131827',
          card:        '#1A2236',
          elevated:    '#212D45',
          border:      '#283450',
          highlight:   '#374B70',
          gold:        '#C9A84C',
          'gold-light':'#E0C06A',
          'gold-dark': '#9B7E38',
          text:        '#E8EEF8',
          muted:       '#8895AB',
          dim:         '#556076',
          success:     '#3ECF8E',
          error:       '#EF4444',
        }
      },
      animation: {
        'fade-in':   'fadeIn 0.4s ease-out',
        'slide-up':  'slideUp 0.4s ease-out',
        'pulse-slow':'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%':   { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',    opacity: '1' },
        },
      }
    },
  },
  plugins: [],
}
