import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base so the same build works at a domain root (Vercel, Sites)
// and under a GitHub Pages project path (/prabhanshu-portfolio-3d/).
// Heavy 3D code is split with dynamic import(); no manual chunk map needed.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1600,
  },
});
