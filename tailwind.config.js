/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1E1B18',
        primary: { DEFAULT: '#1A73E8', hover: '#1557B0', soft: '#D2E3FC', dark: '#041E49' },
        surface: { DEFAULT: '#FFFFFF', 1: '#F8F9FA', 2: '#F1F3F4', 3: '#E8EAED' },
        line: { DEFAULT: '#DADCE0', soft: '#E8EAED' },
        muted: '#5F6368',
        danger: { DEFAULT: '#EA4335', soft: '#FCE8E6' },
        good: { DEFAULT: '#34A853', soft: '#E6F4EA' },
        warn: { DEFAULT: '#B06000', soft: '#FEF7E0' }
      },
      fontFamily: {
        sans: ['Roboto', 'system-ui', 'sans-serif'],
        mono: ['"Roboto Mono"', 'monospace']
      },
      keyframes: {
        'fade-up': { from: { opacity: '0', transform: 'translateY(10px)' }, to: { opacity: '1', transform: 'none' } },
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'slide-up': { from: { transform: 'translateY(100%)' }, to: { transform: 'none' } },
        'slide-right': { from: { transform: 'translateX(100%)' }, to: { transform: 'none' } },
        pop: { '0%': { transform: 'scale(.5)', opacity: '0' }, '70%': { transform: 'scale(1.1)' }, '100%': { transform: 'scale(1)', opacity: '1' } }
      },
      animation: {
        'fade-up': 'fade-up .35s ease-out backwards',
        'fade-in': 'fade-in .2s ease-out backwards',
        'slide-up': 'slide-up .3s cubic-bezier(.2,.8,.2,1) backwards',
        'slide-right': 'slide-right .3s cubic-bezier(.2,.8,.2,1) backwards',
        pop: 'pop .35s ease-out backwards'
      }
    }
  },
  plugins: []
};
