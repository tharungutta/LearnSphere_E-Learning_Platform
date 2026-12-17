const c = (v) => `rgb(var(--${v}) / <alpha-value>)`;
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: c('bg'),
        raised: c('raised'),
        sunken: c('sunken'),
        ink: c('ink'),
        muted: c('muted'),
        line: c('line'),
        accent: c('accent'),
        'accent-ink': c('accent-ink'),
        teal: c('teal'),
        signal: c('signal'),
        lime: c('lime'),
        emerald: c('emerald'),
      },
      fontFamily: {
        display: ['"Bricolage Grotesque Variable"', 'system-ui', 'sans-serif'],
        sans: ['"Geist Variable"', 'system-ui', 'sans-serif'],
      },
      borderRadius: { sm: '6px', DEFAULT: '12px', lg: '16px', xl: '20px' },
      boxShadow: {
        card: '0 1px 3px rgb(15 23 42 / 0.06), 0 8px 24px -12px rgb(15 23 42 / 0.12)',
        lift: '0 12px 32px -12px rgb(15 23 42 / 0.18)',
      },
      animation: {
        shimmer: 'shimmer 3s linear infinite',
        float: 'float 5s ease-in-out infinite',
      },
      keyframes: {
        shimmer: { '0%': { backgroundPosition: '200% 0' }, '100%': { backgroundPosition: '-200% 0' } },
        float: { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-6px)' } },
      },
    },
  },
  plugins: [],
};
