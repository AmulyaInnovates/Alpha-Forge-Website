/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        forge: {
          bg: 'var(--forge-bg)',
          surface: 'var(--forge-surface)',
          border: 'var(--forge-border)',
          text: 'var(--forge-text)',
          muted: 'var(--forge-muted)',
          accent: 'var(--forge-accent)',
          'accent-hover': 'var(--forge-accent-hover)',
          flame: 'var(--forge-flame)',
          'flame-hover': '#F05A2A',
        },
      },
      fontFamily: {
        display: ['"Segoe UI"', '"Trebuchet MS"', 'sans-serif'],
        body: ['"Segoe UI"', 'system-ui', 'sans-serif'],
        mono: ['"Cascadia Mono"', '"Consolas"', 'monospace'],
      },
    },
  },
  plugins: [],
}
