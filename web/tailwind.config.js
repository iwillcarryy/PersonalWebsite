/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#FBF6EA',
        cream: '#FCE7A4',
        'cream-deep': '#F5D26B',
        'cream-soft': '#FDF3D3',
        ink: '#33302A',
        'ink-soft': '#7C7260',
        line: '#E7DCC2',
      },
      fontFamily: {
        hand: ['"ZCOOL KuaiLe"', 'Nunito', 'system-ui', 'sans-serif'],
        sans: ['Nunito', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
