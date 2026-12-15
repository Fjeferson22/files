import Phaser from 'phaser';
import { SCENES, FONT_FAMILY, GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';
import { PALETTE, COLORS } from '../config/palette.js';
import TransitionManager from '../systems/TransitionManager.js';

export default class Chapter2EndScene extends Phaser.Scene {
  constructor() { super(SCENES.CHAPTER2_END); }

  create() {
    this.pronto = false;
    this.saindo = false;
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, COLORS.ink).setOrigin(0, 0);

    this.add.text(GAME_WIDTH / 2, 28, 'Capítulo 2 · Concluído', {
      fontFamily: FONT_FAMILY, fontSize: '12px', color: PALETTE.gold,
    }).setOrigin(0.5);

    const menino = this.add.image(112, 118, 'char-boy', 'side_idle0').setOrigin(0.5, 1).setScale(1.4);
    const menina = this.add.image(208, 118, 'char-girl', 'side_idle0').setOrigin(0.5, 1).setScale(1.4).setFlipX(true);

    this.add.image(160, 118, 'glowSmall').setScale(5).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0);
    this.tweens.add({ targets: menina, y: 115, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    const texto = this.add.text(GAME_WIDTH / 2, 72,
      'Janaína foi libertada.\n“Agora nenhuma sombra poderá nos separar.”', {
        fontFamily: FONT_FAMILY, fontSize: '10px', color: PALETTE.cream, align: 'center', wordWrap: { width: 260 },
      }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({ targets: texto, alpha: 1, duration: 900, delay: 700 });
    this.time.delayedCall(1800, () => {
      const convite = this.add.text(GAME_WIDTH / 2, 165, 'Toque para continuar — Fase 3', {
        fontFamily: FONT_FAMILY, fontSize: '9px', color: PALETTE.peach,
      }).setOrigin(0.5).setAlpha(0);
      this.tweens.add({ targets: convite, alpha: 1, duration: 500 });
      this.pronto = true;
    });

    this.input.on('pointerdown', () => this.voltar());
    this.input.keyboard?.on('keydown-SPACE', () => this.voltar());
    TransitionManager.entrar(this, 1000);
  }

  voltar() {
    if (!this.pronto || this.saindo) return;
    this.saindo = true;
    TransitionManager.ir(this, SCENES.CHAPTER3_BOY_ROOM, { duracao: 900 });
  }
}
