/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#09090b',
          secondary: '#111113',
          elevated: '#1a1a1e',
          surface: '#222226',
        },
        accent: {
          DEFAULT: '#6366f1',
          light: '#818cf8',
          muted: '#4f46e5',
        },
        gaming: {
          DEFAULT: '#34d399',
          subtle: 'rgba(52,211,153,0.10)',
        },
        ai: {
          DEFAULT: '#a78bfa',
          subtle: 'rgba(167,139,250,0.10)',
        },
        tech: {
          DEFAULT: '#38bdf8',
          subtle: 'rgba(56,189,248,0.10)',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        mono: ['var(--font-mono)', '"Courier New"', 'monospace'],
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'marquee': 'marquee 32s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
};