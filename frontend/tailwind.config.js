/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      maxWidth: { '8xl': '1440px' },
      fontSize: {
        'hero-mobile': 'clamp(1.75rem, 7vw, 4.2rem)',
        'hero-desktop': 'clamp(2.5rem, 5vw, 4.2rem)',
        'section-heading': 'clamp(1.5rem, 4vw, 3.2rem)',
      },
      colors: {
        'bg-base':     '#0A0E1A',
        'bg-surface':  'rgba(20,25,35,0.7)',
        'bg-raised':   '#1E2532',
        'bg-border':   'rgba(255,255,255,0.08)',
        'bg-border-h': 'rgba(255,255,255,0.15)',

        brand: {
          DEFAULT:  '#14B8A6',
          light:    '#5EEAD4',
          glow:     'rgba(20,184,166,0.25)',
          muted:    'rgba(20,184,166,0.15)',
        },
        
        coral: {
          DEFAULT:  '#FF6B6B',
          glow:     'rgba(255,107,107,0.15)',
        },
        
        purple: {
          DEFAULT:  '#A78BFA',
          glow:     'rgba(167,139,250,0.15)',
        },

        amber: {
          DEFAULT:  '#F59E0B',
          glow:     'rgba(245,158,11,0.15)',
        },

        red: { // For destructive only
          DEFAULT:  '#EF4444',
          glow:     'rgba(239,68,68,0.15)',
        },

        'text-1': '#FFFFFF',
        'text-2': '#E2E8F0',
        'text-3': '#94A3B8',

        // Legacy aliases for existing code compatibility
        violet: { 
          DEFAULT:  '#14B8A6',
          light:    '#5EEAD4',
          glow:     'rgba(20,184,166,0.25)',
          glow2:    'rgba(20,184,166,0.10)',
        },
        emerald: {
          DEFAULT:  '#14B8A6',
          glow:     'rgba(20,184,166,0.15)',
        },
        void: {
          DEFAULT: '#0A0E1A',
          2: 'rgba(20,25,35,0.7)',
          3: '#1E2532',
        },
        brand_legacy: {
          purple: '#14B8A6',
          light: '#5EEAD4',
          glow: 'rgba(20,184,166,0.25)',
        },
        border: {
          DEFAULT: 'rgba(255,255,255,0.08)',
          glow: 'rgba(20,184,166,0.4)',
        },
        text: {
          1: '#FFFFFF',
          2: '#E2E8F0',
          3: '#94A3B8',
        },
        subly: {
          orange: '#FF6B6B',
          'orange-hover': '#fa5a5a',
          dark: '#0A0E1A',
          gray: '#EFEFEF',
          'gray-section': '#F5F5F5',
        },
        surface: {
          DEFAULT: 'var(--color-surface)',
          elevated: 'var(--color-surface-elevated)',
        },
        primary: 'var(--color-text-primary)',
        secondary: 'var(--color-text-secondary)',
        muted: 'var(--color-text-muted)',
        subtle: 'var(--color-border-subtle)',
      },
      letterSpacing: { tight: '-0.03em', tighter: '-0.04em' },
      lineHeight: { hero: '1.08', section: '1.12' },
      fontFamily: {
        heading: ['"Sora"', 'sans-serif'],
        sans:    ['"Inter"', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        'card': '16px',
        'btn': '10px',
        'input': '10px',
      },
      animation: {
        'float':         'float 4s ease-in-out infinite',
        'breathe':       'breathe 3s ease-in-out infinite',
        'glow-pulse':    'glow-pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'drift1':        'drift1 20s ease-in-out infinite alternate',
        'drift2':        'drift2 25s ease-in-out infinite alternate',
        'drift3':        'drift3 18s ease-in-out infinite alternate',
        'zombie-shake':  'zombie-shake 0.5s ease-in-out infinite',
        'shimmer':       'shimmer 2s linear infinite',
        'pulse-radar':   'pulse-radar 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'zoom-fade':     'zoom-fade 2s ease-in-out forwards',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        breathe: {
          '0%, 100%': { transform: 'scaleY(1)' },
          '50%': { transform: 'scaleY(1.02)' },
        },
        'glow-pulse': {
          '0%, 100%': { opacity: '1', boxShadow: '0 0 15px rgba(20,184,166,0.3)' },
          '50%': { opacity: '0.8', boxShadow: '0 0 25px rgba(20,184,166,0.6)' },
        },
        drift1: {
          '0%':   { transform: 'translate(0,0) scale(1)' },
          '100%': { transform: 'translate(60px,40px) scale(1.1)' },
        },
        drift2: {
          '0%':   { transform: 'translate(0,0) scale(1.05)' },
          '100%': { transform: 'translate(-50px,30px) scale(0.95)' },
        },
        drift3: {
          '0%':   { transform: 'translate(0,0)' },
          '100%': { transform: 'translate(40px,-60px)' },
        },
        'zombie-shake': {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%':      { transform: 'translateX(-2px)' },
          '75%':      { transform: 'translateX(2px)' },
        },
        shimmer: {
          '0%':   { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        'pulse-radar': {
          '0%': { transform: 'scale(0.8)', opacity: '1' },
          '100%': { transform: 'scale(2.5)', opacity: '0' },
        },
        'zoom-fade': {
          '0%': { transform: 'scale(0.8)', opacity: '0' },
          '20%': { transform: 'scale(1)', opacity: '1' },
          '80%': { transform: 'scale(1.1)', opacity: '1' },
          '100%': { transform: 'scale(4)', opacity: '0' },
        }
      },
    },
  },
  plugins: [],
}