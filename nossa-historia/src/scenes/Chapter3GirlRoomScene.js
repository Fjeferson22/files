import Phaser from 'phaser';
import { SCENES, FONT_FAMILY, GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';
import { PALETTE, COLORS } from '../config/palette.js';
import GameState from '../systems/GameState.js';
import TransitionManager from '../systems/TransitionManager.js';
import Chapter3Customizer from '../ui/Chapter3Customizer.js';
import { addChapter3Background } from '../utils/chapter3Background.js';

export default class Chapter3GirlRoomScene extends Phaser.Scene {
  constructor() { super(SCENES.CHAPTER3_GIRL_ROOM); }

  create(data) {
    this.confirmado = false;
    this.criarQuarto();

    const escolha = GameState.get('fase3_girl', null);
    const vals = escolha ? escolha.valores : null;
    this.custom = new Chapter3Customizer(this, 'girl', vals, (resultado) => {
      this.confirmado = true;
      GameState.set('fase3_girl', resultado);
      this.sairDeCasa(resultado, data?.resultado);
    }, (key, style) => {
      if (this.personagem) {
        this.personagem.clearTint();
        if (style?.shirt) this.personagem.setTint(Phaser.Display.Color.HexStringToColor(PALETTE[style.shirt]).color);
      }
      if (this.espelho) {
        this.espelho.clearTint();
        if (style?.shirt) this.espelho.setTint(Phaser.Display.Color.HexStringToColor(PALETTE[style.shirt]).color);
      }
    });

    const style = this.custom.criarStyle();
    const key = 'char-girl';
    this.personagem = this.add.sprite(238, 138, key, 'down_idle0').setOrigin(0.5, 1).setScale(1.35).setDepth(138);
    this.espelho = this.add.sprite(239, 78, key, 'down_idle0').setOrigin(0.5, 1).setScale(0.72).setFlipX(true).setAlpha(0.92).setDepth(79);
    if (style?.shirt) {
      this.personagem.setTint(Phaser.Display.Color.HexStringToColor(PALETTE[style.shirt]).color);
      this.espelho.setTint(Phaser.Display.Color.HexStringToColor(PALETTE[style.shirt]).color);
    }
    this.entrada = this.input.keyboard?.addKeys({ up: 'UP', down: 'DOWN', left: 'LEFT', right: 'RIGHT', w: 'W', a: 'A', s: 'S', d: 'D' });
    this.destinoToque = null;
    this.input.on('pointerdown', (pointer) => {
      if (this.confirmado || pointer.y >= 92) return;
      this.destinoToque = {
        x: Phaser.Math.Clamp(pointer.x, 28, 292),
        y: Phaser.Math.Clamp(pointer.y, 132, 158),
      };
    });
  }

  criarQuarto() {
    if (this.textures.exists('phase3-room-girl')) {
      addChapter3Background(this, 'phase3-room-girl');
      return;
    }

    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, COLORS.ink).setOrigin(0, 0);

    this.add.rectangle(0, 20, GAME_WIDTH, 116, 0x7a5a74).setOrigin(0, 0);
    for (let x = 8; x < GAME_WIDTH; x += 18) {
      this.add.rectangle(x, 24, 1, 108, COLORS.dusk).setAlpha(0.32);
    }

    this.add.rectangle(0, 136, GAME_WIDTH, 44, 0x7a4a32).setOrigin(0, 0);
    for (let y = 140; y < GAME_HEIGHT; y += 10) this.add.rectangle(0, y, GAME_WIDTH, 1, COLORS.ink).setAlpha(0.45);

    // janela com cortinas e lua
    this.add.rectangle(18, 30, 78, 58, COLORS.ink).setStrokeStyle(3, COLORS.cream);
    this.add.rectangle(22, 34, 70, 50, 0x36506b);
    this.add.circle(68, 52, 10, COLORS.cream).setAlpha(0.95);
    this.add.circle(72, 49, 10, 0x36506b);
    for (let i = 0; i < 12; i++) {
      const x = 26 + Phaser.Math.Between(0, 36);
      const y = 38 + Phaser.Math.Between(0, 38);
      this.add.rectangle(x, y, 1, 1, COLORS.cream).setAlpha(0.75);
    }
    this.add.line(57, 34, 0, 0, 0, 50, COLORS.cream).setLineWidth(2);
    this.add.line(22, 59, 0, 0, 70, 0, COLORS.cream).setLineWidth(2);
    this.add.rectangle(12, 34, 8, 52, COLORS.rose).setStrokeStyle(1, COLORS.ink);
    this.add.rectangle(96, 34, 8, 52, COLORS.rose).setStrokeStyle(1, COLORS.ink);

    // cama ampla com almofadas
    this.add.rectangle(42, 106, 64, 34, COLORS.cream).setStrokeStyle(3, COLORS.ink);
    this.add.rectangle(34, 98, 78, 18, COLORS.rose).setStrokeStyle(3, COLORS.ink);
    this.add.ellipse(48, 105, 18, 10, COLORS.cream).setStrokeStyle(1, COLORS.ink);
    this.add.ellipse(76, 105, 18, 10, COLORS.cream).setStrokeStyle(1, COLORS.ink);
    this.add.rectangle(38, 132, 84, 8, COLORS.wood).setStrokeStyle(2, COLORS.ink);

    // guarda-roupa aberto
    this.add.rectangle(154, 42, 50, 82, COLORS.wood).setStrokeStyle(3, COLORS.ink);
    this.add.line(179, 44, 0, 0, 0, 78, COLORS.ink).setLineWidth(2);
    this.add.rectangle(158, 48, 17, 58, COLORS.rose).setStrokeStyle(1, COLORS.ink);
    this.add.rectangle(183, 48, 17, 58, COLORS.skyPale).setStrokeStyle(1, COLORS.ink);
    this.add.circle(174, 84, 2, COLORS.gold);
    this.add.circle(184, 84, 2, COLORS.gold);

    // escrivaninha com acessórios
    this.add.rectangle(112, 106, 64, 8, COLORS.wood).setStrokeStyle(2, COLORS.ink);
    this.add.rectangle(118, 114, 7, 21, COLORS.wood);
    this.add.rectangle(163, 114, 7, 21, COLORS.wood);
    this.add.rectangle(128, 88, 34, 20, COLORS.ink).setStrokeStyle(2, COLORS.cream);
    this.add.rectangle(132, 92, 26, 12, COLORS.rose);
    this.add.rectangle(143, 108, 5, 5, COLORS.cream);
    this.add.rectangle(170, 94, 3, 12, COLORS.wood);
    this.add.circle(172, 91, 6, COLORS.gold).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.8);

    // espelho emoldurado
    this.add.rectangle(220, 38, 38, 50, COLORS.ink).setStrokeStyle(3, COLORS.gold);
    this.add.rectangle(224, 42, 30, 42, 0x36506b).setStrokeStyle(1, COLORS.cream);
    this.add.rectangle(226, 44, 26, 38, COLORS.rose, 0.38);

    // porta e tapete floral
    this.add.rectangle(294, 48, 20, 88, 0x4a2f45).setStrokeStyle(3, COLORS.ink);
    this.add.circle(298, 94, 2, COLORS.gold);
    this.add.ellipse(112, 160, 72, 12, COLORS.rose).setStrokeStyle(2, COLORS.ink);
    [[98,158],[112,156],[126,159],[118,162]].forEach(([x,y]) => this.add.circle(x, y, 3, COLORS.gold));

    // plantas e porta-retratos
    this.add.rectangle(18, 118, 14, 18, COLORS.rose).setStrokeStyle(2, COLORS.ink);
    [[20,112],[24,108],[16,110],[27,114]].forEach(([x,y]) => this.add.circle(x, y, 4, COLORS.leaf));
    this.add.rectangle(82, 74, 22, 18, COLORS.cream).setStrokeStyle(2, COLORS.ink);
    this.add.rectangle(86, 78, 14, 10, COLORS.rose);

    this.add.text(160, 14, 'Meu quarto · Preparação', { fontFamily: FONT_FAMILY, fontSize: '9px', color: PALETTE.gold }).setOrigin(0.5);
  }

  update() {
    if (this.confirmado) return;
    let x = 0, y = 0;
    if (this.entrada) {
      x = (this.entrada.right.isDown || this.entrada.d.isDown ? 1 : 0) - (this.entrada.left.isDown || this.entrada.a.isDown ? 1 : 0);
      y = (this.entrada.down.isDown || this.entrada.s.isDown ? 1 : 0) - (this.entrada.up.isDown || this.entrada.w.isDown ? 1 : 0);
    }
    if (x || y) this.destinoToque = null;
    else if (this.destinoToque) {
      const dx = this.destinoToque.x - this.personagem.x;
      const dy = this.destinoToque.y - this.personagem.y;
      const distancia = Math.hypot(dx, dy);
      if (distancia < 1) this.destinoToque = null;
      else { x = dx / distancia; y = dy / distancia; }
    }
    const modulo = Math.hypot(x, y);
    if (modulo) { x /= Math.max(modulo, 1); y /= Math.max(modulo, 1); }
    this.personagem.x = Phaser.Math.Clamp(this.personagem.x + x * 0.8, 28, 292);
    this.personagem.y = Phaser.Math.Clamp(this.personagem.y + y * 0.8, 132, 158);
  }

  sairDeCasa(resultado, resultadoBoy) {
    this.custom.destruir();
    this.tweens.add({ targets: this.personagem, x: 298, duration: 1100, ease: 'Sine.easeInOut' });
    this.time.delayedCall(1250, () => {
      this.scene.start(SCENES.CHAPTER3_PARTY, { resultadoBoy, resultadoGirl: resultado });
    });
  }
}
