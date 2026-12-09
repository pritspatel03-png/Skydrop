import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // cast: vitest bundles its own vite copy, so the plugin's type comes from a
  // different vite than this config's. Harmless; drop when versions dedupe.
  plugins: [react() as never],
  server: { port: 5173 },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['src/test/setup.ts'],
  },
});
