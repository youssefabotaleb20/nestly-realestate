/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // The first five follow the sun: src/lib/light.js switches them between day and night.
      colors: {
        sky: 'var(--sky)',
        ink: 'var(--ink)',
        soft: 'var(--soft)',
        line: 'var(--line)',
        button: 'var(--button)',
        'on-button': 'var(--on-button)',
        cypress: '#17452e',
        plaster: '#f7f8f5',
        sun: '#ffc02e',
      },
      fontFamily: { sans: ['"Instrument Sans Variable"', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
}
