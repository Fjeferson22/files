import Phaser from 'phaser';
import { SCENES, FONT_FAMILY, GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';
import { PALETTE, COLORS } from '../config/palette.js';
import GameState from '../systems/GameState.js';
import TransitionManager from '../systems/TransitionManager.js';
import Chapter3Customizer from '../ui/Chapter3Customizer.js';
import { addChapter3Background } from '../utils/chapter3Background.js';

export default class Chapter3BoyRoomScene extends Phaser.Scene {
  constructor() { super(SCENES.CHAPTER3_BOY_ROOM); }

  create() {
    this.confirmado = false;
    this.criarQuarto();

    const escolha = GameState.get('fase3_boy', null);
    const vals = escolha ? escolha.valores : null;
    this.custom = new Chapter3Customizer(this, 'boy', vals, (resultado) => {
      this.confirmado = true;
      GameState.set('fase3_boy', resultado);
      this.sairDeCasa(resultado);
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
    const key = 'char-boy';
    this.personagem = this.add.sprite(82, 138, key, 'down_idle0').setOrigin(0.5, 1).setScale(1.35).setDepth(138);
    if (style?.shirt) this.personagem.setTint(Phaser.Display.Color.HexStringToColor(PALETTE[style.shirt]).color);
    this.criarEspelhoPreview();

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
    addChapter3Background(this, 'phase3-room-boy');
  }

  criarEspelhoPreview() {
    this.espelho = this.add.sprite(207, 78, 'char-boy', 'down_idle0')
      .setOrigin(0.5, 1).setScale(0.72).setFlipX(true).setAlpha(0.92).setDepth(79);
    this.add.text(207, 82, 'Espelho', { fontFamily: FONT_FAMILY, fontSize: '5px', color: PALETTE.cream }).setOrigin(0.5).setDepth(80);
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

  sairDeCasa(resultado) {
    this.custom.destruir();
    this.tweens.add({ targets: this.personagem, x: 298, duration: 1100, ease: 'Sine.easeInOut' });
    this.time.delayedCall(1250, () => {
      this.scene.start(SCENES.CHAPTER3_GIRL_ROOM, { resultado });
    });
  }
}
