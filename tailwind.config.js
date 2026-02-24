/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      animation: {
        'float': 'float 4s ease-in-out infinite',
        'float-d1': 'float 4s ease-in-out 1.3s infinite',
        'float-d2': 'float 4s ease-in-out 2.6s infinite',
        'scan-down': 'scan-down 2.5s ease-in-out infinite',
        'type-cursor': 'blink 1s step-end infinite',
        'stamp': 'stamp 0.4s cubic-bezier(0.17, 0.67, 0.83, 0.67) forwards',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'spin-slow': 'spin 4s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'scan-down': {
          '0%': { transform: 'translateY(-100%)', opacity: '0.9' },
          '100%': { transform: 'translateY(600%)', opacity: '0' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        stamp: {
          '0%': { transform: 'scale(2.5) rotate(-15deg)', opacity: '0' },
          '60%': { transform: 'scale(0.9) rotate(3deg)', opacity: '1' },
          '100%': { transform: 'scale(1) rotate(0deg)', opacity: '1' },
        },
      },
      fontFamily: {
        mono: ['"Courier New"', 'Courier', 'monospace'],
      },
    },
  },
  plugins: [],
}
