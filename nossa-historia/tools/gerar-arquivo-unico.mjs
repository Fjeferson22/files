// Gera o jogo inteiro em UM arquivo HTML (JavaScript, estilos e fonte dentro dele).
// Uso: npm run build:arquivo-unico  →  dist-single/nossa-historia.html (offline) e nossa-historia-online.html
import { build } from 'vite';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const saida = 'dist-single';
await build({
  configFile: false,
  base: './',
  logLevel: 'warn',
  build: {
    outDir: saida,
    emptyOutDir: true,
    assetsInlineLimit: 1e9, // fontes viram texto dentro do CSS
    cssCodeSplit: false,
    chunkSizeWarningLimit: 5000,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});

const ler = (rel) => readFileSync(join(saida, rel), 'utf8');
const base = ler('index.html');
const re = {
  css: /<link rel="stylesheet"[^>]*href="\.\/(assets\/[^"]+\.css)"[^>]*>/,
  js: /<script type="module"[^>]*src="\.\/(assets\/[^"]+\.js)"[^>]*><\/script>/,
};
const fontesDaInternet =
  '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' +
  '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@400;600&display=swap">';

function montar(online) {
  let html = base;
  html = html.replace(re.css, (_, rel) => {
    let css = ler(rel);
    if (online) css = css.replace(/@font-face\{[^}]*\}/g, ''); // a fonte vem da internet
    return `<style>${css}</style>`;
  });
  html = html.replace(re.js, (_, rel) => `<script type="module">${ler(rel).replace(/<\/script/gi, '<\\/script')}</script>`);
  if (online) html = html.replace('</head>', () => `${fontesDaInternet}</head>`);
  return html;
}

writeFileSync(join(saida, 'nossa-historia.html'), montar(false));
writeFileSync(join(saida, 'nossa-historia-online.html'), montar(true));
console.log('Pronto: dist-single/nossa-historia.html (offline) e dist-single/nossa-historia-online.html');
