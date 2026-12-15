import Phaser from 'phaser';
import { FONT_FAMILY, GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';
import { PALETTE, COLORS } from '../config/palette.js';
import { PRESENTE } from '../data/gift.js';
import { PixelBuffer } from '../art/pixelBuffer.js';
import { PULSEIRA_W, PULSEIRA_H, desenharPulseira } from '../art/braceletArt.js';

const PAINEL = { x: 8, y: 8, w: 304, h: 164 };
const CENTRO = { x: 84, y: 94 }; // onde a pulseira fica na vitrine
const VITRINE = { x: 12, y: 38, w: 144, h: 112 }; // área onde dá para arrastar para girar
const PAUSAS = { ',': 130, '.': 230, '!': 230, '?': 230, ':': 150 };

/**
 * Janela especial do presente: o embrulho se abre com um brilho, a pulseira surge ampliada,
 * gira ao arrastar o dedo (ou com as setas), e aparecem o nome e a descrição.
 * Eventos: 'abrir' e 'fechar'. `aberto` fica verdadeiro até a janela sumir.
 */
export default class GiftWindow extends Phaser.Events.EventEmitter {
  constructor(scene) {
    super();
    this.scene = scene;
    this.aberto = false;
    this.pronto = false; // revelação terminada: já dá para girar e fechar
    this.digitando = false;
    this.flutua = false;
    this.arrastando = null;
    this.yaw = 0;
    this.tilt = 0.6;
    this.brilho = 0;
    this.buf = new PixelBuffer(PULSEIRA_W, PULSEIRA_H);
    this.tex = scene.textures.exists('pulseiraGrande')
      ? scene.textures.get('pulseiraGrande')
      : scene.textures.createCanvas('pulseiraGrande', PULSEIRA_W, PULSEIRA_H);
    this.tex.setFilter(Phaser.Textures.FilterMode.NEAREST);

    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    const estilo = { fontFamily: FONT_FAMILY, fontSize: '10px', color: PALETTE.cream };
    this.veu = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, COLORS.ink).setOrigin(0, 0);
    this.painel = scene.add.graphics();
    this.desenharPainel();
    this.luz = scene.add.image(cx, cy, 'glow').setBlendMode(Phaser.BlendModes.ADD);
    this.caixa = scene.add.image(cx, cy + 8, 'presente');
    this.pulseira = scene.add.image(cx, cy, 'pulseiraGrande');
    this.titulo = scene.add.text(cx, 24, PRESENTE.nome, { ...estilo, fontSize: '20px', color: PALETTE.gold }).setOrigin(0.5);
    this.descricao = scene.add.text(160, 46, '', { ...estilo, lineSpacing: 2, wordWrap: { width: 142 } });
    this.dica = scene.add.text(CENTRO.x, 144, 'Arraste para girar', { ...estilo, fontSize: '8px', color: PALETTE.peach }).setOrigin(0.5);
    this.botao = scene.add
      .text(CENTRO.x, 160, 'Fechar', { ...estilo, color: PALETTE.ink, backgroundColor: PALETTE.gold, padding: { x: 14, y: 3 } })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    this.botao.on('pointerdown', () => this.fechar());
    this.raiz = scene.add
      .container(0, 0, [this.veu, this.painel, this.luz, this.caixa, this.pulseira, this.titulo, this.descricao, this.dica, this.botao])
      .setDepth(40)
      .setVisible(false);
    this.sparks = [];

    scene.input.on('pointerdown', this.aoTocar, this);
    scene.input.on('pointermove', this.aoMover, this);
    scene.input.on('pointerup', (p) => { if (this.arrastando === p) this.arrastando = null; });
    ['SPACE', 'ENTER', 'ESC'].forEach((k) => scene.input.keyboard?.on(`keydown-${k}`, (e) => !e.repeat && this.fechar()));
    this.teclas = scene.input.keyboard?.createCursorKeys();
    scene.events.on('update', this.atualizar, this);
    scene.events.once('shutdown', () => scene.events.off('update', this.atualizar, this));
  }

  // Moldura em pixel art e a "vitrine" onde a pulseira fica
  desenharPainel() {
    const { x, y, w, h } = PAINEL;
    const g = this.painel.clear();
    g.fillStyle(COLORS.ink, 1).fillRect(x + 1, y, w - 2, h).fillRect(x, y + 1, w, h - 2);
    g.fillStyle(COLORS.cream, 1).fillRect(x + 2, y + 1, w - 4, h - 2).fillRect(x + 1, y + 2, w - 2, h - 4);
    g.fillStyle(COLORS.plum, 1).fillRect(x + 3, y + 2, w - 6, h - 4).fillRect(x + 2, y + 3, w - 4, h - 6);
    g.fillStyle(COLORS.ink, 1).fillRect(VITRINE.x - 1, VITRINE.y - 1, VITRINE.w + 2, VITRINE.h + 2);
    g.fillStyle(COLORS.teal, 1).fillRect(VITRINE.x, VITRINE.y, VITRINE.w, VITRINE.h);
  }

  abrir({ aoFechar } = {}) {
    if (this.aberto) return;
    this.aberto = true;
    this.pronto = false;
    this.flutua = false;
    this.aoFechar = aoFechar;
    this.yaw = 0;
    this.tilt = 0.6;
    this.emit('abrir');

    const t = this.scene.tweens;
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    this.raiz.setVisible(true).setAlpha(1);
    this.veu.setAlpha(0);
    this.painel.setAlpha(0);
    this.luz.setAlpha(0).setScale(1);
    this.caixa.setVisible(true).setAlpha(0).setScale(3).setAngle(0).setPosition(cx, cy + 8);
    this.pulseira.setVisible(false).setAlpha(0).setScale(0.4).setPosition(cx, cy);
    [this.titulo, this.descricao, this.dica, this.botao].forEach((o) => o.setAlpha(0));
    this.descricao.setText('');

    // 1) escurece e o embrulho aparece, balançando de ansiedade
    t.add({ targets: this.veu, alpha: 0.75, duration: 300 });
    t.add({ targets: this.caixa, alpha: 1, scale: 6, duration: 450, ease: 'Back.easeOut' });
    t.add({ targets: this.caixa, angle: { from: -4, to: 4 }, duration: 80, yoyo: true, repeat: 3, delay: 650 });
    this.scene.time.delayedCall(1150, () => this.revelar());
  }

  // 2) estoura em brilho e a pulseira surge
  revelar() {
    const t = this.scene.tweens;
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;
    this.scene.cameras.main.flash(300, 255, 246, 230);
    this.faiscas(cx, cy);
    this.caixa.setAngle(0);
    t.add({ targets: this.luz, alpha: { from: 0.9, to: 0 }, scale: { from: 1, to: 9 }, duration: 700, ease: 'Sine.easeOut' });
    t.add({ targets: this.caixa, alpha: 0, scale: 8, duration: 300, onComplete: () => this.caixa.setVisible(false) });
    this.pulseira.setVisible(true);
    this.renderizar();
    t.add({
      targets: this.pulseira, alpha: 1, scale: { from: 0.4, to: 2.4 }, duration: 520, ease: 'Back.easeOut',
      onComplete: () => this.arrumar(),
    });
  }

  // 3) a pulseira vai para a vitrine e a janela se completa
  arrumar() {
    const t = this.scene.tweens;
    t.add({
      targets: this.pulseira, x: CENTRO.x, y: CENTRO.y, scale: 2, duration: 650, ease: 'Sine.easeInOut',
      onComplete: () => { this.flutua = true; },
    });
    t.add({ targets: this.painel, alpha: 1, duration: 500 });
    t.add({ targets: this.titulo, alpha: 1, duration: 500, delay: 250 });
    this.scene.time.delayedCall(800, () => this.escrever());
  }

  escrever() {
    this.descricao.setAlpha(1);
    this.quebrado = this.descricao.getWrappedText(PRESENTE.descricao).join('\n');
    this.digitando = true;
    this.indiceLetra = 0;
    this.proximaLetra();
  }

  proximaLetra() {
    this.indiceLetra++;
    this.descricao.setText(this.quebrado.slice(0, this.indiceLetra));
    if (this.indiceLetra >= this.quebrado.length) {
      this.terminouDeEscrever();
      return;
    }
    const letra = this.quebrado[this.indiceLetra - 1];
    this.timer = this.scene.time.delayedCall(16 + (PAUSAS[letra] ?? 0), this.proximaLetra, [], this);
  }

  completarTexto() {
    this.timer?.remove();
    this.descricao.setText(this.quebrado);
    this.terminouDeEscrever();
  }

  terminouDeEscrever() {
    this.digitando = false;
    this.scene.tweens.add({ targets: [this.dica, this.botao], alpha: 1, duration: 400 });
    this.pronto = true;
  }

  faiscas(cx, cy) {
    const cores = [COLORS.gold, COLORS.snow, COLORS.rose, COLORS.skyPale];
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const d = 34 + (i % 3) * 16;
      const f = this.scene.add.rectangle(cx, cy, 2, 2, cores[i % 4]).setDepth(41);
      this.scene.tweens.add({
        targets: f, x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d * 0.8, alpha: 0, duration: 800, ease: 'Sine.easeOut',
        onComplete: () => f.destroy(),
      });
    }
  }

  renderizar() {
    desenharPulseira(this.buf, { yaw: this.yaw, tilt: this.tilt, brilho: this.brilho });
    this.tex.getContext().putImageData(new ImageData(this.buf.data, PULSEIRA_W, PULSEIRA_H), 0, 0);
    this.tex.refresh();
  }

  atualizar(tempo, delta) {
    if (!this.aberto || !this.pulseira.visible) return;
    const dt = delta / 1000;
    if (!this.arrastando) this.yaw += dt * 0.5; // gira devagar sozinha
    const k = this.teclas;
    if (this.pronto && k) {
      if (k.left.isDown) this.yaw -= dt * 2.5;
      if (k.right.isDown) this.yaw += dt * 2.5;
      if (k.up.isDown) this.tilt = Math.max(0, this.tilt - dt);
      if (k.down.isDown) this.tilt = Math.min(1, this.tilt + dt);
    }
    this.brilho = Math.floor(tempo / 140) % PRESENTE.quantidade;
    if (this.flutua) this.pulseira.y = CENTRO.y + Math.round(Math.sin(tempo / 500) * 2);
    this.renderizar();
  }

  aoTocar(p) {
    if (!this.aberto || !this.pronto) return;
    if (p.x >= VITRINE.x && p.x <= VITRINE.x + VITRINE.w && p.y >= VITRINE.y && p.y <= VITRINE.y + VITRINE.h) {
      this.arrastando = p;
      this.ultimo = { x: p.x, y: p.y };
    }
  }

  aoMover(p) {
    if (this.arrastando !== p) return;
    this.yaw += (p.x - this.ultimo.x) * 0.04;
    this.tilt = Phaser.Math.Clamp(this.tilt + (p.y - this.ultimo.y) * 0.01, 0, 1);
    this.ultimo = { x: p.x, y: p.y };
  }

  fechar() {
    if (!this.aberto) return;
    if (this.digitando) { // um toque durante a digitação mostra o texto todo
      this.completarTexto();
      return;
    }
    if (!this.pronto) return;
    this.pronto = false;
    this.flutua = false;
    this.arrastando = null;
    this.scene.tweens.add({
      targets: this.raiz, alpha: 0, duration: 260,
      onComplete: () => {
        this.raiz.setVisible(false);
        this.aberto = false;
        this.emit('fechar');
        this.aoFechar?.();
      },
    });
  }
}
