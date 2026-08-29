/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#08080A',
        raise: '#121215',
        bone: '#F4F1EA',
        ash: '#8A8681',
        amber: '#E8A33D',
        // `line` must exist as a colour or `border-line` silently emits nothing
        // and Tailwind's preflight #e5e7eb default takes over. That was a real bug.
        line: {
          DEFAULT: 'rgb(244 241 234 / 0.08)',
          strong: 'rgb(244 241 234 / 0.16)',
        },
      },
      fontFamily: {
        sans: ['Geist', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['Geist Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      fontSize: {
        // 11vw put the hero headline at ~150px on a 1366px laptop, filling the
        // viewport on its own and pushing the lead and both CTAs below the fold.
        'display-xl': ['clamp(2.75rem, 7.4vw, 7.5rem)', { lineHeight: '0.94', letterSpacing: '-0.035em' }],
        'display-l': ['clamp(2.5rem, 6vw, 5rem)', { lineHeight: '1', letterSpacing: '-0.03em' }],
        'display-m': ['clamp(1.75rem, 3vw, 2.75rem)', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        'body-l': ['1.125rem', { lineHeight: '1.6' }],
        label: ['0.75rem', { lineHeight: '1', letterSpacing: '0.12em' }],
      },
      maxWidth: {
        measure: '62ch',
        'measure-wide': '68ch',
        shell: '84rem',
      },
      spacing: {
        section: 'clamp(6rem, 12vh, 12rem)',
        gutter: 'clamp(1.25rem, 4vw, 4rem)',
      },
      boxShadow: {
        lift: '0 24px 48px -24px rgb(0 0 0 / 0.6)',
        hairline: 'inset 0 1px 0 0 rgb(244 241 234 / 0.06)',
      },
      transitionTimingFunction: {
        'expo-out': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'quart-io': 'cubic-bezier(0.76, 0, 0.24, 1)',
        'quad-out': 'cubic-bezier(0.25, 1, 0.5, 1)',
      },
      transitionDuration: {
        micro: '180ms',
        element: '420ms',
        section: '720ms',
        signature: '1200ms',
      },
      keyframes: {
        'marquee-x': {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
        'reveal-up': {
          from: { opacity: '0', transform: 'translateY(1.25rem)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'marquee-x': 'marquee-x 40s linear infinite',
        'reveal-up': 'reveal-up 720ms cubic-bezier(0.16, 1, 0.3, 1) both',
      },
    },
  },
  plugins: [],
};
