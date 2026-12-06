/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      screens: {
        'short-landscape': { raw: '(max-width: 1023px) and (max-height: 500px)' },
      },
      colors: {
        // Apple 系统标签色：主标题纯白与副标题半透明
        apple: {
          label: '#f5f5f7',
          secondary: 'rgba(235, 235, 245, 0.62)',
          tertiary: 'rgba(235, 235, 245, 0.42)',
        },
        lab: {
          bg: '#070b14',
          panel: '#0d1424',
          card: '#131d33',
          border: '#1e2d4a',
          accent: '#38bdf8',
          emerald: '#34d399',
          amber: '#fbbf24',
          rose: '#fb7185',
        }
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          '"SF Pro Text"',
          '"PingFang SC"',
          '"Inter"',
          '"Microsoft YaHei"',
          'sans-serif',
        ],
        mono: [
          '"SF Mono"',
          '"JetBrains Mono"',
          '"Fira Code"',
          'Consolas',
          'monospace',
        ],
      },
      transitionTimingFunction: {
        liquid: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
}
