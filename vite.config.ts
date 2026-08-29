import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // three.js is code-split via the lazy import in Hero.tsx, so it lands in its
    // own chunk automatically. No manualChunks needed, and listing drei here was
    // stale once the dependency was removed.
    chunkSizeWarningLimit: 1000,
  },
});
