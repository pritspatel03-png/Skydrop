import { createRequire } from 'node:module';

// Read the SAME design tokens as the apps, so one change updates everywhere.
const require = createRequire(import.meta.url);
const tokens = require('../../packages/shared/src/theme/tokens.json');

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { ...tokens.colors, d: tokens.dashboard },
      borderRadius: {
        card: `${tokens.radius.card}px`,
        button: `${tokens.radius.button}px`,
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        head: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
