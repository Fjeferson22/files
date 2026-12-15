import { PixelBuffer as B } from './pixelBuffer.js';
import { CHARACTERS } from '../data/characters.js';

export const EXPRESSOES = ['neutro', 'feliz', 'timido'];
export const RETRATO = 40; // lado do retrato, em pixels

/** Retrato (busto) de um personagem, desenhado a partir da aparência em data/characters.js. */
function retrato(c, expressao) {
  const st = c.style;
  const vestido = st.outfit === 'vestido';
  const b = new B(RETRATO, RETRATO);

  // ombros e roupa
  b.disc(20, 46, 17, st.shirt);
  if (vestido) b.disc(20, 33, 7, 'snow'); // gola redonda
  b.rect(17, 27, 6, vestido ? 5 : 7, st.skin); // pescoço
  if (!vestido) {
    b.line(16, 31, 20, 36, 'snow'); // gola da camisa
    b.line(24, 31, 20, 36, 'snow');
  } else {
    b.disc(17, 37, 2, st.accent); // laço
    b.disc(23, 37, 2, st.accent);
    b.px(20, 37, 'ink');
  }

  // orelhas, cabelo e rosto
  b.disc(9, 19, 2, st.skin);
  b.disc(31, 19, 2, st.skin);
  if (st.hairStyle === 'pigtails') {
    b.disc(7, 27, 4, st.hair);
    b.disc(33, 27, 4, st.hair);
    b.rect(5, 19, 4, 3, st.accent);
    b.rect(31, 19, 4, 3, st.accent);
  }
  b.disc(20, 15, 12, st.hair);
  b.disc(20, 19, 10, st.skin);
  b.rect(11, 9, 19, 4, st.hair); // franja
  b.rect(11, 12, 19, 1, st.hairShade);
  [12, 13, 14, 26, 27, 28].forEach((x) => b.px(x, 13, st.hair));
  if (st.hairStyle === 'pigtails') b.rect(20, 9, 1, 4, st.skin); // risca

  // sobrancelhas e olhos
  if (expressao === 'timido') {
    b.rect(13, 16, 3, 1, st.hairShade); b.rect(16, 15, 2, 1, st.hairShade);
    b.rect(25, 16, 3, 1, st.hairShade); b.rect(23, 15, 2, 1, st.hairShade);
  } else {
    b.rect(13, 15, 5, 1, st.hairShade);
    b.rect(23, 15, 5, 1, st.hairShade);
  }
  if (expressao === 'feliz') {
    [[14, 20], [15, 19], [16, 19], [17, 20], [23, 20], [24, 19], [25, 19], [26, 20]].forEach(([x, y]) => b.px(x, y, 'ink'));
  } else {
    const y = expressao === 'timido' ? 19 : 18;
    const h = expressao === 'timido' ? 3 : 4;
    b.rect(14, y, 3, h, 'ink');
    b.rect(24, y, 3, h, 'ink');
    b.px(14, y, 'snow');
    b.px(24, y, 'snow');
  }
  b.px(20, 22, st.skinShade); // nariz

  // bochechas e boca
  const raio = expressao === 'neutro' ? 2 : 3;
  b.disc(13, 23, raio, st.skinShade, 255, expressao !== 'timido');
  b.disc(28, 23, raio, st.skinShade, 255, expressao !== 'timido');
  if (expressao === 'feliz') {
    [[16, 24], [17, 25], [18, 26], [19, 26], [20, 26], [21, 26], [22, 26], [23, 25], [24, 24]].forEach(([x, y]) => b.px(x, y, 'brick'));
  } else if (expressao === 'timido') {
    b.rect(19, 26, 3, 1, 'brick');
    b.px(18, 25, 'brick');
  } else {
    b.rect(18, 25, 4, 1, 'brick');
  }
  return b.contornar();
}

export function buildPortraitBuffers() {
  const out = {};
  for (const c of Object.values(CHARACTERS)) for (const e of EXPRESSOES) out[`retrato-${c.id}-${e}`] = retrato(c, e);
  return out;
}
