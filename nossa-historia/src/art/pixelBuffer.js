import { PALETTE } from '../config/palette.js';

const rgb = (cor) => {
  const hex = PALETTE[cor] ?? cor;
  if (typeof hex !== 'string' || !/^#[0-9a-f]{6}$/i.test(hex)) throw new Error(`Cor fora da paleta: "${cor}"`);
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
};

/**
 * Tela de pixels simples (RGBA) para desenhar pixel art em código.
 * Só aceita cores da paleta (por nome). Não depende do Phaser,
 * então também pode ser testada fora do navegador.
 */
export class PixelBuffer {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.data = new Uint8ClampedArray(w * h * 4);
  }

  px(x, y, cor, a = 255) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this;
    const [r, g, b] = rgb(cor);
    const i = (y * this.w + x) * 4;
    this.data[i] = r;
    this.data[i + 1] = g;
    this.data[i + 2] = b;
    this.data[i + 3] = a;
    return this;
  }

  rect(x, y, w, h, cor, a = 255) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, cor, a);
    return this;
  }

  clear(x, y, w, h) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const xx = x + i;
        const yy = y + j;
        if (xx >= 0 && yy >= 0 && xx < this.w && yy < this.h) this.data[(yy * this.w + xx) * 4 + 3] = 0;
      }
    }
    return this;
  }

  /** Padrão de xadrez (meio-tom) — usado para degradês em pixel art. */
  checker(x, y, w, h, cor, fase = 0) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if ((i + j + fase) % 2 === 0) this.px(x + i, y + j, cor);
    return this;
  }

  disc(cx, cy, r, cor, a = 255, meioTom = false) {
    for (let dy = -r; dy <= r; dy++) {
      const dx = Math.floor(Math.sqrt((r + 0.5) ** 2 - dy * dy));
      for (let ix = -dx; ix <= dx; ix++) {
        if (meioTom && (ix + dy) % 2 !== 0) continue;
        this.px(cx + ix, cy + dy, cor, a);
      }
    }
    return this;
  }

  ring(cx, cy, r, cor) {
    for (let y = cy - r - 1; y <= cy + r + 1; y++) {
      for (let x = cx - r - 1; x <= cx + r + 1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r + 0.5 && d > r - 0.8) this.px(x, y, cor);
      }
    }
    return this;
  }

  line(x0, y0, x1, y1, cor) {
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.px(x0, y0, cor);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
    return this;
  }

  /** Devolve uma cópia com contorno escuro ('ink') em volta de tudo que foi desenhado. */
  contornar() {
    const c = new PixelBuffer(this.w, this.h);
    c.data.set(this.data);
    const cheio = (x, y) => x >= 0 && y >= 0 && x < this.w && y < this.h && this.data[(y * this.w + x) * 4 + 3] > 0;
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (!cheio(x, y) && (cheio(x - 1, y) || cheio(x + 1, y) || cheio(x, y - 1) || cheio(x, y + 1))) c.px(x, y, 'ink');
      }
    }
    return c;
  }
}
