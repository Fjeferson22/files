import { PALETTE } from '../config/palette.js';

/**
 * Gerador de sprites dos personagens.
 *
 * Cada quadro (16×22 px) é montado em camadas — pernas, tronco, braços, cabeça,
 * cabelo e rosto — e o contorno escuro é calculado automaticamente. Assim os
 * personagens ficam coerentes entre si, e mudar cor, cabelo ou roupa é só editar
 * src/data/characters.js.
 *
 * Direções: 'down' (frente), 'up' (costas) e 'side' (perfil virado para a direita;
 * a esquerda é o mesmo quadro espelhado).
 */

export const FRAME_W = 16;
export const FRAME_H = 22;
export const DIRECTIONS = ['down', 'up', 'side'];
export const POSES = ['idle0', 'idle1', 'walkA', 'walkB'];
export const frameName = (dir, pose) => `${dir}_${pose}`;

// Silhueta da cabeça: [x inicial, x final] das linhas y = 1…9
const HEAD = [[5, 10], [4, 11], [3, 12], [3, 12], [3, 12], [3, 12], [3, 12], [4, 11], [5, 10]];

// dy: quanto o corpo desce (balanço) · lift: pé esquerdo/direito levantado (frente e costas)
// arms: movimento vertical dos braços · side: posição das pernas no perfil · swing: braço no perfil
const POSE = {
  idle0: { dy: 0, lift: [0, 0], arms: [0, 0], side: 'stand', swing: 0 },
  idle1: { dy: 1, lift: [0, 0], arms: [0, 0], side: 'stand', swing: 0 },
  walkA: { dy: 0, lift: [0, 1], arms: [-1, 1], side: 'A', swing: -2 },
  walkB: { dy: 0, lift: [1, 0], arms: [1, -1], side: 'B', swing: 2 },
};

const createGrid = () => Array.from({ length: FRAME_H }, () => Array(FRAME_W).fill(null));

function put(g, x, y, k) {
  if (x >= 0 && x < FRAME_W && y >= 0 && y < FRAME_H) g[y][x] = k;
}
function rect(g, x, y, w, h, k) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(g, x + i, y + j, k);
}

// ---------- pernas ----------
// o.vestido: saia no lugar do short, com meias brancas · o.chinelo: pé de fora, com tira e sola colorida
function saia(g) {
  rect(g, 4, 16, 8, 1, 't');
  rect(g, 3, 17, 10, 1, 't');
  rect(g, 3, 18, 10, 1, 'T'); // barra
}

function legsFront(g, lift, o) {
  if (o.vestido) saia(g);
  else rect(g, 5, 16, 6, 2, 'p'); // short
  [[5, 4, lift[0]], [9, 9, lift[1]]].forEach(([x, shoeX, l]) => {
    if (!o.vestido) rect(g, x, 18, 2, 1, 'p');
    if (l) {
      rect(g, shoeX, 19, 3, 1, 'b'); // pé levantado
    } else if (o.chinelo) {
      rect(g, shoeX, 19, 3, 1, 's');
      if (o.dir !== 'up') put(g, shoeX + 1, 19, 'B'); // tira do chinelo
      rect(g, shoeX, 20, 3, 1, 'b'); // sola
    } else {
      rect(g, x, 19, 2, 1, o.vestido ? 'w' : 's');
      rect(g, shoeX, 20, 3, 1, 'b');
    }
  });
}

function sideLimb(g, dx, lift, far, o) {
  const p = far ? 'P' : 'p';
  const s = far ? 'S' : 's';
  const b = far ? 'B' : 'b';
  if (!o.vestido) rect(g, 6 + dx, 18, 2, 1, p);
  if (lift) {
    rect(g, 5 + dx, 19, 4, 1, b);
  } else if (o.chinelo) {
    rect(g, 6 + dx, 19, 3, 1, s);
    put(g, 7 + dx, 19, 'B'); // tira
    rect(g, 5 + dx, 20, 4, 1, b);
  } else {
    rect(g, 6 + dx, 19, 2, 1, o.vestido ? 'w' : s);
    rect(g, 5 + dx, 20, 4, 1, b);
  }
}

function legsSide(g, mode, o) {
  if (o.vestido) saia(g);
  else rect(g, 5, 16, 6, 2, 'p');
  if (mode === 'stand') {
    sideLimb(g, -1, 0, true, o);
    sideLimb(g, 1, 0, false, o);
  } else if (mode === 'A') {
    sideLimb(g, -2, 1, true, o);
    sideLimb(g, 2, 0, false, o);
  } else {
    sideLimb(g, 2, 0, true, o);
    sideLimb(g, -2, 1, false, o);
  }
}

// ---------- tronco e braços (sobem/descem com o balanço `up`) ----------
function torso(up, dir, pose, o) {
  up.R(5, 10, 6, 6, 't');
  up.S(5, 10, 15, o.vestido ? 'a' : 'T'); // faixa do vestido ou barra da camisa
  if (dir === 'down') {
    if (o.vestido) {
      up.S(5, 10, 10, 'w'); // gola branca
    } else {
      up.P(7, 10, 'w');
      up.P(8, 10, 'w');
    }
  } else if (dir === 'up') {
    up.S(6, 9, 10, 'T');
  }
  if (dir === 'side') {
    up.R(7 + pose.swing, 11, 2, 3, 'T');
    up.R(7 + pose.swing, 14, 2, 1, 's');
  } else {
    [[4, pose.arms[0]], [11, pose.arms[1]]].forEach(([x, a]) => {
      up.R(x, 11 + a, 1, 3, 'T');
      up.P(x, 14 + a, 's');
    });
  }
}

// ---------- cabeça, cabelo e rosto ----------
function pigtails(up, dir) {
  const xs = dir === 'side' ? [1] : [1, 13];
  xs.forEach((x) => {
    up.R(x, 4, 2, 1, 'a'); // laço
    up.R(x, 5, 2, 3, 'h');
    up.R(x, 8, 2, 1, 'H');
  });
}

function head(up, dir, hairStyle) {
  const pig = hairStyle === 'pigtails';
  HEAD.forEach(([a, b], i) => up.S(a, b, 1 + i, dir === 'up' ? 'h' : 's'));

  if (dir === 'down') {
    up.S(5, 10, 1, 'h');
    up.S(4, 11, 2, 'h');
    up.S(3, 12, 3, 'h');
    up.S(3, 12, 4, 'H');
    [5, 10].forEach((x) => {
      up.P(x, 5, 'o');
      up.P(x, 6, 'o');
    });
    up.P(4, 7, 'S');
    up.P(11, 7, 'S');
    up.S(7, 8, 8, 'S');
    if (pig) {
      for (let y = 5; y <= 7; y++) {
        up.P(3, y, 'h');
        up.P(12, y, 'h');
      }
    } else {
      [3, 12, 7, 8].forEach((x) => up.P(x, 5, 'H'));
    }
  } else if (dir === 'up') {
    up.S(3, 12, 7, 'H');
    up.S(4, 11, 8, 'H');
    up.S(5, 10, 9, 'H');
  } else {
    up.S(5, 10, 1, 'h');
    up.S(4, 11, 2, 'h');
    up.S(3, 12, 3, 'h');
    up.S(3, 12, 4, 'H');
    up.S(3, 6, 5, 'h');
    up.S(3, 6, 6, 'h');
    up.S(3, 6, 7, 'h');
    up.S(4, 6, 8, 'H');
    up.P(7, 6, 'S'); // orelha
    up.P(7, 7, 'S');
    up.P(10, 5, 'o'); // olho
    up.P(10, 6, 'o');
    up.P(10, 7, 'S');
    up.P(13, 6, 's'); // nariz
    up.P(11, 8, 'S');
  }
  if (pig) pigtails(up, dir);
}

// ---------- contorno automático ----------
function outline(g) {
  const out = g.map((r) => r.slice());
  for (let y = 0; y < FRAME_H; y++) {
    for (let x = 0; x < FRAME_W; x++) {
      if (g[y][x]) continue;
      const vizinho =
        (y > 0 && g[y - 1][x]) ||
        (y < FRAME_H - 1 && g[y + 1][x]) ||
        (x > 0 && g[y][x - 1]) ||
        (x < FRAME_W - 1 && g[y][x + 1]);
      if (vizinho) out[y][x] = 'o';
    }
  }
  return out;
}

function colorOf(key, st) {
  const nomes = {
    o: 'ink', w: 'snow',
    s: st.skin, S: st.skinShade,
    h: st.hair, H: st.hairShade,
    t: st.shirt, T: st.shirtShade,
    p: st.pants, P: st.pantsShade,
    b: st.shoes, B: st.shoesShade,
    a: st.accent,
  };
  const hex = PALETTE[nomes[key]];
  if (!hex) throw new Error(`Cor fora da paleta no personagem: "${nomes[key]}" (veja src/data/characters.js)`);
  return hex;
}

/** Monta um quadro e devolve uma matriz FRAME_H × FRAME_W de cores '#rrggbb' (ou null). */
export function buildFrame(style, dir, poseName) {
  const pose = POSE[poseName];
  const g = createGrid();
  const up = {
    R: (x, y, w, h, k) => rect(g, x, y + pose.dy, w, h, k),
    P: (x, y, k) => put(g, x, y + pose.dy, k),
    S: (a, b, y, k) => rect(g, a, y + pose.dy, b - a + 1, 1, k),
  };

  const o = { dir, vestido: style.outfit === 'vestido', chinelo: style.footwear === 'chinelo' };
  if (dir === 'side') legsSide(g, pose.side, o);
  else legsFront(g, pose.lift, o);
  torso(up, dir, pose, o);
  head(up, dir, style.hairStyle);

  return outline(g).map((linha) => linha.map((k) => (k ? colorOf(k, style) : null)));
}
