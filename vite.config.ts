import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Relative addresses, so the build works in any folder, such as GitHub Pages.
  base: './',
  plugins: [react()],
});
