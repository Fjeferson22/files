# Teste automático (opcional)

> Os scripts usam o atalho `#teste` (o jogo fica em `window.__game`) para ler o estado do jogo.

Abre o jogo num navegador sem janela, joga a fase inteira com comandos simulados (computador e celular)
e avisa se aparecer qualquer erro no console. Serve para conferir se uma mudança quebrou algo.

```bash
npm install --no-save puppeteer-core @sparticuz/chromium
npm run build
npx vite preview --port 4173        # deixe rodando em outro terminal
node tools/teste-automatico/jogar.mjs   # computador: apresentação, fichas, presente, cena final
node tools/teste-automatico/movel.mjs   # celular: toque, joystick, "Abrir presente" e janela da pulseira
```

As capturas de tela ficam em `/tmp/e2e_*.png`. O roteiro de `jogar.mjs` depende das posições do mapa
(`src/data/chapter1Map.js`): se você mexer nelas, ajuste os pontos de parada do roteiro.
