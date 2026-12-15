import { PixelBuffer as B } from './pixelBuffer.js';
import { PRESENTE } from '../data/gift.js';

export const PULSEIRA_W = 64;
export const PULSEIRA_H = 58;

// tom mais escuro de cada pedrinha (sombra e pedrinhas de trás)
const SOMBRA = {
  rose: 'brick', gold: 'peach', skyPale: 'teal', leafLight: 'leaf', peach: 'rose', red: 'brick', cream: 'peach',
  teal: 'ink', leaf: 'leafDark', snow: 'cream', brick: 'wood', wood: 'plum', dusk: 'plum',
};
export const sombraDe = (cor) => SOMBRA[cor] ?? 'plum';

/**
 * Desenha a pulseira num buffer, vista de cima inclinada.
 * yaw: giro (radianos) · tilt: 0 (de lado) a 1 (de cima) · brilho: índice da pedrinha que reluz.
 */
export function desenharPulseira(b, { yaw = 0, tilt = 0.6, brilho = -1 } = {}) {
  const cores = PRESENTE.pedrinhas;
  const n = PRESENTE.quantidade;
  b.clear(0, 0, b.w, b.h);
  const cx = b.w / 2;
  const cy = b.h / 2;
  const rx = 24;
  const ry = 5 + 16 * tilt;

  for (let g = 0; g < 360; g += 2) { // cordão, atrás das pedrinhas
    const r = (g * Math.PI) / 180;
    b.px(cx + rx * Math.cos(r), cy + ry * Math.sin(r), 'wood');
    b.px(cx + rx * Math.cos(r), cy + ry * Math.sin(r) + 1, 'plum');
  }

  const contas = Array.from({ length: n }, (_, i) => {
    const a = yaw + (i / n) * Math.PI * 2;
    return { i, x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a), prof: Math.sin(a) };
  }).sort((p, q) => p.prof - q.prof); // as de trás primeiro

  for (const { i, x, y, prof } of contas) {
    const cor = cores[i % cores.length];
    const frente = prof >= 0;
    const r = frente ? 5 : 4;
    b.disc(x, y, r + 1, 'ink');
    b.disc(x, y, r, sombraDe(cor));
    if (frente) {
      b.disc(x - 1, y - 1, r - 1, cor);
      b.px(x - 2, y - 2, 'snow');
      if (i === brilho) { // reluz
        b.px(x - 2, y - 3, 'snow');
        b.px(x - 3, y - 2, 'snow');
        b.px(x - 1, y - 3, 'snow');
      }
    }
  }
  return b;
}

/** O presente no chão da rua: uma caixinha embrulhada com fita de pedrinhas coloridas. */
export function presenteMundo() {
  const b = new B(22, 19);
  const o = 1; // margem para o contorno
  const cores = PRESENTE.pedrinhas;
  b.rect(o + 1, o + 8, 18, 9, 'cream'); // caixa
  b.rect(o + 1, o + 15, 18, 2, 'peach');
  b.rect(o, o + 5, 20, 4, 'rose'); // tampa
  b.rect(o, o + 8, 20, 1, 'brick');
  for (let i = 0; i < 4; i++) b.rect(o + 9, o + 5 + i * 3, 2, 2, cores[i % cores.length]); // fita de pedrinhas
  [2, 5, 14, 17].forEach((x, i) => b.rect(o + x, o + 6, 2, 2, cores[(i + 4) % cores.length]));
  b.disc(o + 7, o + 3, 2, 'gold'); // laço
  b.disc(o + 13, o + 3, 2, 'gold');
  b.px(o + 10, o + 4, 'red');
  return b.contornar();
}
