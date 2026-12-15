import Phaser from 'phaser';
import { SCENES, FONT_FAMILY, GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';
import { PALETTE, COLORS } from '../config/palette.js';
import TransitionManager from '../systems/TransitionManager.js';

export default class Chapter3EndScene extends Phaser.Scene {
  constructor() { super(SCENES.CHAPTER3_END); }

  create() {
    this.pronto = false;
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, COLORS.ink).setOrigin(0, 0);

    for (let i = 0; i < 30; i++) {
      const estrela = this.add.circle(Phaser.Math.Between(10, 310), Phaser.Math.Between(18, 150), Phaser.Math.Between(1, 2), i % 3 ? COLORS.cream : COLORS.gold).setAlpha(0.5);
      this.tweens.add({ targets: estrela, alpha: 0.12, duration: Phaser.Math.Between(900, 1800), yoyo: true, repeat: -1 });
    }

    const boy = this.add.image(128, 132, 'dance-boy', 'side_idle0').setOrigin(0.5, 1).setScale(1.8);
    const girl = this.add.image(192, 132, 'dance-girl', 'side_idle0').setOrigin(0.5, 1).setScale(1.8).setFlipX(true);
    this.tweens.add({ targets: [boy, girl], y: 128, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    this.add.text(GAME_WIDTH / 2, 38, 'Fim da Fase 3', {
      fontFamily: FONT_FAMILY, fontSize: '22px', color: PALETTE.gold,
    }).setOrigin(0.5).setAlpha(0).setScale(0.8);

    const titulo = this.children.list[this.children.list.length - 1];
    this.tweens.add({ targets: titulo, alpha: 1, scale: 1, duration: 900, ease: 'Back.easeOut' });

    this.time.delayedCall(1800, () => {
      const convite = this.add.text(GAME_WIDTH / 2, 162, 'Toque para continuar — Fase 4', {
        fontFamily: FONT_FAMILY, fontSize: '9px', color: PALETTE.cream,
      }).setOrigin(0.5).setAlpha(0);
      this.tweens.add({ targets: convite, alpha: 1, duration: 500 });
      this.pronto = true;
    });

    this.input.on('pointerdown', () => this.voltar());
    this.input.keyboard?.on('keydown-SPACE', () => this.voltar());
    TransitionManager.entrar(this, 1200);
  }

  voltar() {
    if (!this.pronto) return;
    this.scene.start(SCENES.CHAPTER4_BOY_WARDROBE);
  }
}
