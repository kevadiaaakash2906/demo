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
      }
    }
  },
  plugins: []
};
