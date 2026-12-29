import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        night: 'var(--night)',
        ink: 'var(--ink)',
        body: 'var(--body)',
        soft: 'var(--soft)',
        line: 'var(--line)',
      },
      fontFamily: { sans: ['"Archivo Variable"', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
} satisfies Config
