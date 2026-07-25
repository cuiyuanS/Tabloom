import { crx, type ManifestV3Export } from '@crxjs/vite-plugin';
import react from '@vitejs/plugin-react';
import { configDefaults, defineConfig } from 'vitest/config';

import manifest from './public/manifest.json';

/** Vite configuration for the Manifest V3 extension and its HTML entry points. */
export default defineConfig({
  plugins: [
    react(),
    crx({ manifest: manifest as unknown as ManifestV3Export }),
  ],
  build: {
    emptyOutDir: true,
    outDir: 'dist',
    sourcemap: false,
  },
  test: {
    exclude: [...configDefaults.exclude, '.worktrees/**'],
  },
});
