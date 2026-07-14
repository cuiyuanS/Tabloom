import type { Config } from 'tailwindcss';

/** Tailwind theme shared by extension pages. */
export default {
  content: [
    './popup.html',
    './newtab.html',
    './options.html',
    './src/**/*.{ts,tsx}',
  ],
  darkMode: 'media',
  safelist: ['hidden'],
  theme: {
    extend: {
      boxShadow: {
        popup: '0 18px 48px rgb(15 23 42 / 0.18)',
      },
    },
  },
  plugins: [],
} satisfies Config;
