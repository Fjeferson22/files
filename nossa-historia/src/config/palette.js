/**
 * Paleta única do jogo — tons quentes de fim de tarde e Natal.
 * Todo desenho e toda interface devem usar APENAS estas cores,
 * para manter a identidade visual consistente.
 */
export const PALETTE = {
  ink: '#2b1d2e', // noite / contornos
  plum: '#4a2f45',
  dusk: '#6b4a6e',
  rose: '#c9707a',
  peach: '#f2a885',
  gold: '#f6c667', // luz quente
  cream: '#fbeccb', // texto e papel
  snow: '#fff6e6',
  skyPale: '#9fc5d6',
  teal: '#36506b',
  leafDark: '#2f4a3a',
  leaf: '#4f7a4a',
  leafLight: '#8fae5a',
  brick: '#a8553f',
  wood: '#7a4a32',
  caramel: '#b9814a', // castanho claro (cabelo do menino)
  red: '#c43c3c', // vermelho de Natal
};

// Versão numérica (0xRRGGBB), usada por formas e gráficos do Phaser.
export const COLORS = Object.fromEntries(
  Object.entries(PALETTE).map(([nome, hex]) => [nome, parseInt(hex.slice(1), 16)]),
);
