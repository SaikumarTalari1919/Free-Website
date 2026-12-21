/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#08090D',
          secondary: '#101119',
          elevated: '#171824',
          glass: 'rgba(16, 17, 25, 0.78)',
        },
        accent: {
          purple: '#8357FF',
          violet: '#A78BFA',
          cyan: '#42E8E0',
          success: '#43E6A0',
          warning: '#FBBF24',
          danger: '#F87171',
        },
        ink: {
          primary: '#F8F9FF',
          secondary: '#A6ACC2',
          muted: '#8E96B0',
        },
        line: {
          subtle: 'rgba(248, 249, 255, 0.08)',
          strong: 'rgba(248, 249, 255, 0.14)',
          purple: 'rgba(131, 87, 255, 0.38)',
          cyan: 'rgba(66, 232, 224, 0.32)',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        card: '18px',
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(131, 87, 255, 0.35), 0 18px 60px -18px rgba(131, 87, 255, 0.38)',
        card: '0 1px 0 rgba(255,255,255,0.04) inset, 0 24px 60px -30px rgba(0,0,0,0.85)',
        soft: '0 12px 32px -12px rgba(0,0,0,0.6)',
      },
      backgroundImage: {
        'radial-hero': 'radial-gradient(60% 55% at 50% 0%, rgba(131, 87, 255, 0.22) 0%, rgba(66, 232, 224, 0.06) 42%, rgba(8, 9, 13, 0) 72%)',
      },
      maxWidth: {
        content: '1240px',
      },
    },
  },
  plugins: [],
};
