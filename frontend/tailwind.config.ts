import type { Config } from 'tailwindcss'
import { fontFamily } from 'tailwindcss/defaultTheme'

const config: Config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: { '2xl': '1400px' },
    },
    extend: {
      colors: {
        // ── All colors driven by CSS variables so theming is trivial ──────────
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',

        // Sidebar surface (slightly darker/more indigo than main bg)
        sidebar: {
          DEFAULT: 'hsl(var(--sidebar))',
          foreground: 'hsl(var(--sidebar-foreground))',
          border: 'hsl(var(--sidebar-border))',
        },

        // Elevated surface for cards, popovers
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },

        // Brand — indigo-500
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },

        // Subtle interactive surfaces
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',

        // ── Semantic status palette ───────────────────────────────────────────
        status: {
          active: { DEFAULT: '#10b981', muted: 'rgba(16,185,129,0.12)' },
          completed: { DEFAULT: '#6366f1', muted: 'rgba(99,102,241,0.12)' },
          archived: { DEFAULT: '#71717a', muted: 'rgba(113,113,122,0.12)' },
        },

        // ── Task priority palette ─────────────────────────────────────────────
        priority: {
          low: '#52525b',
          medium: '#3b82f6',
          high: '#f97316',
          critical: '#ef4444',
        },
      },

      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },

      fontFamily: {
        sans: ['var(--font-inter)', ...fontFamily.sans],
      },

      // ── Micro-interaction keyframes ─────────────────────────────────────────
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-in-from-left': {
          from: { opacity: '0', transform: 'translateX(-6px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        'skeleton': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.35' },
        },
        'spin-slow': {
          to: { transform: 'rotate(360deg)' },
        },
      },

      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'fade-up': 'fade-up 0.2s ease-out',
        'fade-in': 'fade-in 0.15s ease-out',
        'slide-in-from-left': 'slide-in-from-left 0.2s ease-out',
        'skeleton': 'skeleton 1.8s ease-in-out infinite',
        'spin-slow': 'spin-slow 1.4s linear infinite',
      },

      boxShadow: {
        // Cards sit on the background — need enough depth to read without borders
        card: '0 1px 3px hsl(0 0% 0% / 0.5), 0 1px 2px -1px hsl(0 0% 0% / 0.4)',
        'card-hover':
          '0 4px 20px hsl(0 0% 0% / 0.6), 0 2px 6px -2px hsl(0 0% 0% / 0.4)',
        // Floating panels (dropdowns, popovers, modals)
        'panel':
          '0 8px 32px hsl(0 0% 0% / 0.6), 0 2px 8px hsl(0 0% 0% / 0.4), inset 0 1px 0 hsl(255 255% 255% / 0.04)',
        // Focus glow for primary inputs
        'glow-primary':
          '0 0 0 2px hsl(var(--background)), 0 0 0 4px hsl(var(--ring) / 0.5)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}

export default config
