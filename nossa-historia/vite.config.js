import { defineConfig } from 'vite';

export default defineConfig({
  // Caminhos relativos: o jogo funciona em qualquer hospedagem (Netlify, GitHub Pages...)
  base: './',
  server: {
    // Permite abrir o jogo no celular pela mesma rede Wi‑Fi durante o desenvolvimento
    host: true,
  },
  build: {
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: { manualChunks: { phaser: ['phaser'] } },
    },
  },
});
