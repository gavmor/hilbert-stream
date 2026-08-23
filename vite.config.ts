import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: '/hilbert-stream/',
  plugins: [tailwindcss()],
});
