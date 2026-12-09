/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./client/index.html",
    "./client/src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      white: '#FFFFFF',
      black: '#08070D',
      surface: {
        DEFAULT: 'rgba(255, 255, 255, 0.025)',
        hover: 'rgba(255, 255, 255, 0.06)',
        elevated: 'rgba(255, 255, 255, 0.035)',
        glass: 'rgba(255, 255, 255, 0.04)',
      },
      border: {
        DEFAULT: 'rgba(255, 255, 255, 0.08)',
        subtle: 'rgba(255, 255, 255, 0.04)',
        focus: '#2FD3F2',
        glow: 'rgba(47, 211, 242, 0.3)',
      },
      cyan: {
        DEFAULT: '#2FD3F2',
        glow: 'rgba(47, 211, 242, 0.35)',
        dim: 'rgba(47, 211, 242, 0.12)',
      },
      purple: {
        DEFAULT: '#7B61FF',
        glow: 'rgba(123, 97, 255, 0.35)',
        dim: 'rgba(123, 97, 255, 0.12)',
      },
      ember: {
        DEFAULT: '#2FD3F2',          // Primary accent aligns with electric Ribbon cyan
        glow: 'rgba(47, 211, 242, 0.35)',
        dim: 'rgba(47, 211, 242, 0.12)',
        warm: '#E8734A',
      },
      jade: {
        DEFAULT: '#2FD3F2',          // Inflow indicator
        dim: 'rgba(47, 211, 242, 0.15)',
        glow: 'rgba(47, 211, 242, 0.35)',
      },
      text: {
        primary: '#F8F7FF',
        secondary: '#9492AB',
        muted: '#5A5873',
      },
      overbudget: {
        DEFAULT: '#F43F5E',
        dim: 'rgba(244, 63, 94, 0.15)',
      }
    },
    extend: {
      fontFamily: {
        sans: ['"Geist"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        display: ['"Geist"', '-apple-system', 'sans-serif'],
        geist: ['"Geist"', '-apple-system', 'sans-serif'],
        mono: ['"Geist"', '-apple-system', 'sans-serif'],
      },
      fontSize: {
        'focal': ['15vw', { lineHeight: '0.9', letterSpacing: '-0.03em' }],
        'focal-mobile': ['20vw', { lineHeight: '0.9', letterSpacing: '-0.03em' }],
        'title-lg': ['42px', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        'title': ['28px', { lineHeight: '1.2', letterSpacing: '-0.01em' }],
        'body': ['15px', { lineHeight: '1.6' }],
        'mono-num': ['15px', { lineHeight: '1.4' }],
        'mono-sm': ['13px', { lineHeight: '1.4' }],
        'micro': ['11px', { lineHeight: '1.3', letterSpacing: '0.08em' }],
      },
      spacing: {
        '0': '0px',
        'px': '1px',
        '1': '8px',
        '2': '16px',
        '3': '24px',
        '4': '32px',
        '5': '40px',
        '6': '48px',
        '8': '64px',
        '10': '80px',
        '12': '96px',
        '16': '128px',
        '20': '160px',
        '24': '192px',
      },
      borderRadius: {
        'none': '0px',
        'sm': '2px',
        'md': '4px',
        'lg': '8px',
        'full': '9999px',
      }
    },
  },
  plugins: [],
}
