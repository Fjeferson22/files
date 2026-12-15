import { PixelBuffer as B } from './pixelBuffer.js';
import { presenteMundo } from './braceletArt.js';
import { buildPortraitBuffers } from './portraitArt.js';

const TAU = Math.PI * 2;

/** Cores das casas (nomes da paleta). `lit`: janelas acesas, que ganham brilho no jogo. */
export const HOUSE_VARIANTS = [
  { wall: 'cream', wallShade: 'peach', roof: 'brick', roofShade: 'wood', door: 'leafDark', doorShade: 'leaf', glass: 'gold' },
  { wall: 'skyPale', wallShade: 'cream', roof: 'dusk', roofShade: 'plum', door: 'red', doorShade: 'brick', glass: 'gold' },
  { wall: 'peach', wallShade: 'rose', roof: 'teal', roofShade: 'plum', door: 'wood', doorShade: 'plum', glass: 'skyPale' },
  { wall: 'rose', wallShade: 'brick', roof: 'plum', roofShade: 'ink', door: 'cream', doorShade: 'peach', glass: 'gold' },
  { wall: 'gold', wallShade: 'peach', roof: 'brick', roofShade: 'plum', door: 'teal', doorShade: 'dusk', glass: 'cream' },
].map((v) => ({ ...v, lit: v.glass === 'gold' }));

// ---------- céu e fundo ----------
function sky() {
  const b = new B(320, 180);
  [['skyPale', 0], ['cream', 24], ['peach', 44], ['gold', 64]].forEach(([cor, y], i) => {
    if (i > 0) b.checker(0, y - 6, 320, 6, cor); // transição em meio-tom
    b.rect(0, y, 320, 180 - y, cor);
  });
  b.disc(238, 52, 19, 'cream', 255, true); // halo
  b.disc(238, 52, 12, 'cream');
  b.disc(238, 52, 7, 'snow');
  return b;
}

function cloud() {
  const b = new B(44, 14);
  [[10, 9, 5], [19, 6, 6], [28, 8, 6], [36, 10, 4]].forEach(([x, y, r]) => b.disc(x, y, r, 'snow'));
  b.rect(5, 10, 36, 4, 'snow');
  b.rect(5, 12, 36, 1, 'cream');
  b.rect(7, 13, 32, 1, 'peach');
  return b;
}

function hills() {
  const b = new B(256, 44);
  const topo = (x) => Math.round(44 - (20 + 8 * Math.sin((TAU * x) / 256) + 5 * Math.sin((TAU * 3 * x) / 256 + 1)));
  for (let x = 0; x < 256; x++) {
    b.rect(x, topo(x), 1, 44 - topo(x), 'rose');
    b.px(x, topo(x), 'peach');
  }
  [28, 104, 176, 228].forEach((x) => { // casinhas distantes
    const y = topo(x + 4);
    b.rect(x, y - 6, 9, 6, 'dusk');
    for (let r = 0; r < 4; r++) b.rect(x - 1 + r, y - 10 + r, 11 - 2 * r, 1, 'dusk');
    b.px(x + 3, y - 4, 'gold');
  });
  return b;
}

function midTrees() {
  const b = new B(192, 48);
  b.rect(0, 38, 192, 10, 'leafDark');
  [[12, 28, 13], [40, 24, 15], [74, 30, 12], [104, 22, 16], [140, 28, 13], [170, 24, 14]].forEach(([x, y, r]) => {
    [-192, 0, 192].forEach((o) => {
      b.disc(x + o, y, r, 'leafDark');
      b.disc(x + o - 2, y - 3, r - 5, 'leaf');
    });
  });
  return b;
}

// ---------- chão ----------
function sidewalk() {
  const b = new B(32, 20);
  b.rect(0, 0, 32, 20, 'cream');
  b.rect(31, 0, 1, 20, 'peach');
  b.rect(0, 19, 32, 1, 'peach');
  [[5, 4], [19, 11], [26, 5], [9, 14]].forEach(([x, y]) => b.px(x, y, 'snow'));
  [[12, 8], [24, 15], [3, 11]].forEach(([x, y]) => b.px(x, y, 'peach'));
  return b;
}

function curb() {
  const b = new B(32, 3);
  b.rect(0, 0, 32, 1, 'snow');
  b.rect(0, 1, 32, 1, 'peach');
  b.rect(0, 2, 32, 1, 'rose');
  return b;
}

function asphalt() {
  const b = new B(32, 45);
  b.rect(0, 0, 32, 45, 'dusk');
  [[4, 6], [14, 12], [25, 5], [8, 30], [21, 36], [29, 24], [3, 40], [17, 18]].forEach(([x, y]) => b.px(x, y, 'plum'));
  [[10, 9], [27, 17], [6, 25], [19, 41]].forEach(([x, y]) => b.px(x, y, 'rose'));
  b.rect(2, 22, 14, 2, 'gold'); // faixa central
  return b;
}

function grass() {
  const b = new B(32, 8);
  b.rect(0, 0, 32, 8, 'leaf');
  b.rect(0, 0, 32, 1, 'leafDark');
  [[3, 3], [11, 5], [18, 2], [24, 6], [29, 4], [7, 6]].forEach(([x, y]) => b.px(x, y, 'leafLight'));
  return b;
}

// ---------- casas ----------
function house(o) {
  const b = new B(72, 68);
  b.rect(4, 24, 64, 42, o.wall);
  b.rect(4, 24, 64, 3, o.wallShade);
  b.rect(4, 62, 64, 4, 'dusk');
  for (let r = 0; r < 24; r++) { // telhado em triângulo, com fileiras de telhas
    const half = Math.floor(r * 1.5) + 1;
    b.rect(36 - half, r, half * 2, 1, r % 4 === 3 ? o.roofShade : o.roof);
  }
  b.rect(0, 22, 72, 3, o.roofShade); // beiral
  b.rect(32, 11, 8, 7, 'snow'); // janelinha do sótão
  b.rect(33, 12, 6, 5, o.glass);
  b.rect(35, 12, 2, 5, 'snow');
  b.rect(51, 3, 9, 2, 'cream'); // chaminé
  b.rect(52, 5, 7, 11, 'brick');

  [10, 50].forEach((x) => { // janelas com persianas
    b.rect(x - 4, 32, 2, 14, o.door);
    b.rect(x + 14, 32, 2, 14, o.door);
    b.rect(x - 1, 32, 14, 14, 'snow');
    b.rect(x, 33, 12, 12, o.glass);
    b.rect(x + 5, 33, 2, 12, 'snow');
    b.rect(x, 38, 12, 2, 'snow');
    b.rect(x - 2, 46, 16, 2, 'snow');
  });

  b.rect(29, 41, 14, 25, 'snow'); // porta
  b.rect(30, 42, 12, 24, o.door);
  b.rect(33, 44, 6, 7, o.glass);
  b.rect(32, 54, 8, 9, o.doorShade);
  b.px(39, 56, 'gold');
  b.rect(27, 66, 18, 2, 'cream');
  b.rect(27, 67, 18, 1, 'peach');
  return b;
}

// ---------- árvores e plantas ----------
function tree() {
  const b = new B(48, 64);
  b.rect(21, 36, 6, 28, 'wood');
  b.rect(25, 36, 2, 28, 'plum');
  b.rect(19, 61, 10, 3, 'wood');
  b.disc(24, 22, 17, 'leafDark');
  b.disc(11, 28, 9, 'leafDark');
  b.disc(37, 28, 9, 'leafDark');
  b.disc(22, 19, 14, 'leaf');
  b.disc(11, 26, 6, 'leaf');
  b.disc(35, 25, 6, 'leaf');
  b.disc(17, 13, 7, 'leafLight');
  b.disc(31, 17, 4, 'leafLight');
  [[14, 9], [27, 12], [9, 22]].forEach(([x, y]) => b.px(x, y, 'snow'));
  return b;
}

function treeSmall() {
  const b = new B(32, 44);
  b.rect(14, 26, 4, 18, 'wood');
  b.rect(16, 26, 2, 18, 'plum');
  b.disc(16, 16, 12, 'leafDark');
  b.disc(14, 14, 10, 'leaf');
  b.disc(11, 10, 5, 'leafLight');
  b.px(18, 8, 'snow');
  return b;
}

function bush() {
  const b = new B(28, 14);
  [[8, 9, 6], [14, 7, 7], [21, 9, 6]].forEach(([x, y, r]) => b.disc(x, y, r, 'leafDark'));
  [[7, 8, 4], [13, 5, 5], [20, 8, 4]].forEach(([x, y, r]) => b.disc(x, y, r, 'leaf'));
  [[6, 6], [15, 3], [21, 6]].forEach(([x, y]) => b.px(x, y, 'leafLight'));
  [[9, 9], [18, 8], [14, 10]].forEach(([x, y], i) => b.px(x, y, i % 2 ? 'gold' : 'rose'));
  return b;
}

function flowers() {
  const b = new B(24, 10);
  const cores = ['rose', 'gold', 'snow', 'peach', 'rose'];
  [2, 7, 12, 17, 21].forEach((x, i) => {
    const topo = 3 + (i % 3);
    b.rect(x, topo + 1, 1, 9 - topo, 'leaf');
    b.px(x - 1, topo + 3, 'leafLight');
    b.rect(x - 1, topo, 3, 1, cores[i]);
    b.px(x, topo - 1, cores[i]);
    b.px(x, topo, 'gold');
  });
  return b;
}

function kite() {
  const b = new B(11, 15);
  for (let r = 0; r < 11; r++) {
    const half = r <= 5 ? r : 10 - r;
    b.rect(5 - half, r, half * 2 + 1, 1, 'rose');
  }
  b.rect(5, 0, 1, 11, 'cream');
  b.rect(1, 5, 9, 1, 'cream');
  [[5, 11, 'gold'], [6, 12, 'red'], [5, 13, 'gold'], [4, 14, 'red']].forEach(([x, y, c]) => b.px(x, y, c));
  return b;
}

// ---------- ruas e objetos ----------
function lamp() {
  const b = new B(10, 42);
  b.rect(4, 8, 2, 34, 'plum');
  b.rect(2, 38, 6, 4, 'plum');
  b.rect(0, 0, 10, 2, 'plum');
  b.rect(1, 2, 8, 6, 'plum');
  b.rect(2, 3, 6, 4, 'gold');
  b.rect(3, 4, 4, 2, 'snow');
  return b;
}

function mailbox() {
  const b = new B(12, 20);
  b.rect(4, 9, 2, 11, 'wood');
  b.rect(0, 3, 10, 7, 'red');
  b.rect(1, 2, 8, 1, 'red');
  b.rect(0, 8, 10, 2, 'brick');
  b.rect(10, 0, 2, 5, 'gold');
  return b;
}

function fence() {
  const b = new B(16, 14);
  b.rect(0, 4, 16, 2, 'cream');
  b.rect(0, 10, 16, 2, 'cream');
  [1, 9].forEach((x) => {
    b.rect(x, 3, 5, 11, 'snow');
    b.rect(x + 1, 2, 3, 1, 'snow');
    b.px(x + 2, 1, 'snow');
    b.rect(x + 4, 3, 1, 11, 'cream');
  });
  return b;
}

function bike() {
  const b = new B(24, 14);
  b.ring(5, 9, 4, 'ink');
  b.ring(19, 9, 4, 'ink');
  [[5, 9, 11, 9], [11, 9, 8, 4], [8, 4, 5, 9], [8, 4, 16, 4], [11, 9, 16, 4], [16, 4, 19, 9]].forEach(([a, c, d, e]) => b.line(a, c, d, e, 'red'));
  b.rect(6, 2, 5, 1, 'ink');
  b.rect(15, 2, 4, 1, 'ink');
  b.px(16, 3, 'ink');
  b.px(11, 10, 'ink');
  b.px(5, 9, 'cream');
  b.px(19, 9, 'cream');
  return b;
}

function ball() {
  const b = new B(7, 7);
  b.disc(3, 3, 3, 'red');
  b.rect(0, 3, 7, 1, 'snow');
  b.px(2, 1, 'snow');
  b.px(3, 1, 'snow');
  return b;
}

function hopscotch() {
  const b = new B(104, 20);
  const quadrados = [[0, 5], [12, 5], [24, 0], [24, 10], [36, 5], [48, 0], [48, 10], [60, 5], [72, 5]];
  quadrados.forEach(([x, y], i) => {
    const cor = i % 2 ? 'rose' : 'skyPale';
    b.rect(x, y, 12, 1, cor);
    b.rect(x, y + 9, 12, 1, cor);
    b.rect(x, y, 1, 10, cor);
    b.rect(x + 11, y, 1, 10, cor);
  });
  b.ring(92, 10, 9, 'skyPale');
  return b;
}

// ---------- luz ----------
function glow(tamanho, passos) {
  const b = new B(tamanho, tamanho);
  passos.forEach(([r, a]) => b.disc(tamanho / 2, tamanho / 2, r, 'gold', a));
  return b;
}

// ---------- interface ----------
function contorno(b) {
  const c = new B(b.w, b.h);
  c.data.set(b.data);
  const cheio = (x, y) => x >= 0 && y >= 0 && x < b.w && y < b.h && b.data[(y * b.w + x) * 4 + 3] > 0;
  for (let y = 0; y < b.h; y++) {
    for (let x = 0; x < b.w; x++) {
      if (!cheio(x, y) && (cheio(x - 1, y) || cheio(x + 1, y) || cheio(x, y - 1) || cheio(x, y + 1))) c.px(x, y, 'ink');
    }
  }
  return c;
}

function marcaAcao() {
  const b = new B(9, 6);
  [9, 9, 7, 5, 3, 1].forEach((w, y) => b.rect((9 - w) / 2, y, w, 1, 'ink'));
  [7, 5, 3, 1].forEach((w, y) => b.rect((9 - w) / 2, y + 1, w, 1, 'gold'));
  return b;
}

function botaoPilula() {
  const b = new B(100, 26);
  [[2, 0, 96, 26], [1, 1, 98, 24], [0, 2, 100, 22]].forEach(([x, y, w, h]) => b.rect(x, y, w, h, 'ink'));
  [[3, 1, 94, 24], [2, 2, 96, 22], [1, 3, 98, 20]].forEach(([x, y, w, h]) => b.rect(x, y, w, h, 'cream'));
  [[4, 3, 92, 20], [3, 4, 94, 18], [2, 5, 96, 16]].forEach(([x, y, w, h]) => b.rect(x, y, w, h, 'gold'));
  return b;
}

function botaoAcao() {
  const b = new B(32, 32);
  b.disc(16, 16, 15, 'ink', 170);
  b.ring(16, 16, 15, 'cream');
  b.disc(16, 16, 11, 'gold');
  ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'].forEach((linha, y) => {
    [...linha].forEach((c, x) => { if (c === '#') b.px(14 + x, 13 + y, 'ink'); });
  });
  return b;
}

function joyBase() {
  const b = new B(44, 44);
  b.disc(22, 22, 20, 'ink', 70);
  b.ring(22, 22, 20, 'cream');
  return b;
}

function joyKnob() {
  const b = new B(16, 16);
  b.disc(8, 8, 7, 'cream');
  b.disc(8, 8, 4, 'peach');
  return b;
}

function coracao() {
  const b = new B(11, 11);
  ['.##...##.', '####.####', '#########', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'].forEach((linha, y) => {
    [...linha].forEach((c, x) => { if (c === '#') b.px(1 + x, 1 + y, 'red'); });
  });
  [[2, 2], [3, 2], [2, 3]].forEach(([x, y]) => b.px(x, y, 'rose')); // brilho
  [[8, 4], [8, 5], [7, 6], [6, 7]].forEach(([x, y]) => b.px(x, y, 'brick')); // sombra
  return contorno(b);
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function vignette() {
  const b = new B(320, 180);
  for (let y = 0; y < 180; y++) {
    for (let x = 0; x < 320; x++) {
      const d = Math.hypot((x - 160) / 160, (y - 90) / 90) / 1.41;
      const nivel = Math.min(1, Math.max(0, (d - 0.5) / 0.5)) * 16;
      if (BAYER[(y % 4) * 4 + (x % 4)] < nivel) b.px(x, y, 'ink');
    }
  }
  return b;
}

/** Todas as texturas do cenário, por nome. */
export function buildSceneryBuffers() {
  const out = {
    sky: sky(), cloud: cloud(), hills: hills(), midTrees: midTrees(),
    sidewalk: sidewalk(), curb: curb(), asphalt: asphalt(), grass: grass(),
    tree: tree(), treeSmall: treeSmall(), bush: bush(), flowers: flowers(), kite: kite(),
    lamp: lamp(), mailbox: mailbox(), fence: fence(), bike: bike(), ball: ball(), hopscotch: hopscotch(),
    glow: glow(40, [[19, 14], [15, 28], [11, 48], [7, 80], [3, 130]]),
    glowSmall: glow(24, [[11, 16], [8, 34], [5, 70], [2, 120]]),
    vignette: vignette(), joyBase: joyBase(), joyKnob: joyKnob(),
    marcaAcao: marcaAcao(), presente: presenteMundo(), botaoPilula: botaoPilula(), botaoAcao: botaoAcao(), coracao: coracao(),
  };
  HOUSE_VARIANTS.forEach((v, i) => { out[`house${i}`] = house(v); });
  Object.assign(out, buildPortraitBuffers()); // retratos dos personagens
  return out;
}
