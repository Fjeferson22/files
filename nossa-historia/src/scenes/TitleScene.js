import Phaser from 'phaser';
import { SCENES, FONT_FAMILY } from '../config/constants.js';
import { PALETTE, COLORS } from '../config/palette.js';
import TransitionManager from '../systems/TransitionManager.js';

// Faixas do céu de fim de tarde: [cor, altura em pixels]. Somam 180.
const FAIXAS = [
  [COLORS.ink, 40],
  [COLORS.plum, 35],
  [COLORS.dusk, 30],
  [COLORS.rose, 25],
  [COLORS.peach, 20],
  [COLORS.gold, 4],
  [COLORS.leafDark, 26],
];

/**
 * TitleScene — tela inicial provisória da Etapa A.
 * Serve para confirmar escala, paleta, fonte e entrada (toque/teclado).
 */
export default class TitleScene extends Phaser.Scene {
  constructor() {
    super(SCENES.TITLE);
  }

  create() {
    const { width } = this.scale;
    this.ocupado = false;

    this.desenharCeu(width);
    this.desenharEstrelas(width);

    this.add
      .text(width / 2, 62, 'Nossa História', {
        fontFamily: FONT_FAMILY,
        fontStyle: '600',
        fontSize: '26px',
        color: PALETTE.cream,
      })
      .setOrigin(0.5)
      .setShadow(2, 2, PALETTE.ink, 0, false, true);

    this.add
      .text(width / 2, 90, 'Um presente de Natal', {
        fontFamily: FONT_FAMILY,
        fontSize: '12px',
        color: PALETTE.gold,
      })
      .setOrigin(0.5);

    const toque = this.sys.game.device.input.touch;
    const convite = this.add
      .text(width / 2, 166, toque ? 'Toque para começar' : 'Clique ou pressione ESPAÇO', {
        fontFamily: FONT_FAMILY,
        fontSize: '10px',
        color: PALETTE.cream,
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: convite,
      alpha: 0.25,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Atalhos só para quem desenvolve (npm run dev): galeria de personagens e tela final
    if (import.meta.env.DEV) {
      [['galeria', SCENES.PREVIEW, 6], ['fase 2', SCENES.CHAPTER2, 46], ['fase 3', SCENES.CHAPTER3_BOY_ROOM, 82], ['fase 4', SCENES.CHAPTER4_BOY_WARDROBE, 118], ['final', SCENES.END, 154]].forEach(([rotulo, cena, recuo]) => {
        this.add
          .text(width - recuo, 176, rotulo, { fontFamily: FONT_FAMILY, fontSize: '8px', color: PALETTE.peach })
          .setOrigin(1, 1)
          .setPadding(3)
          .setInteractive({ useHandCursor: true })
          .on('pointerdown', (ponteiro) => {
            ponteiro.event?.stopPropagation();
            this.ocupado = true;
            if (cena === SCENES.CHAPTER2 || cena === SCENES.CHAPTER3_BOY_ROOM || cena === SCENES.CHAPTER4_BOY_WARDROBE) this.scene.start(cena);
            else this.ir(cena);
          });
      });
    }

    TransitionManager.entrar(this, 900);

    this.input.on('pointerdown', this.comecar, this);
    this.input.keyboard?.on('keydown-SPACE', this.comecar, this);
    this.input.keyboard?.on('keydown-ENTER', this.comecar, this);
  }

  desenharCeu(largura) {
    let y = 0;
    for (const [cor, altura] of FAIXAS) {
      this.add.rectangle(0, y, largura, altura, cor).setOrigin(0, 0);
      y += altura;
    }
  }

  desenharEstrelas(largura) {
    for (let i = 0; i < 18; i++) {
      const x = Phaser.Math.Between(4, largura - 4);
      const y = Phaser.Math.Between(4, 70);
      const estrela = this.add.rectangle(x, y, 1, 1, COLORS.snow);
      this.tweens.add({
        targets: estrela,
        alpha: 0.2,
        duration: Phaser.Math.Between(900, 2200),
        delay: Phaser.Math.Between(0, 1500),
        yoyo: true,
        repeat: -1,
      });
    }
  }

  ir(cena) {
    if (this.ocupado) return;
    this.ocupado = true;
    TransitionManager.ir(this, cena);
  }

  // Toque em qualquer lugar (exceto no atalho da galeria) ou ESPAÇO/ENTER
  comecar(ponteiro, sobre) {
    if (sobre?.length) return;
    this.ir(SCENES.CHAPTER1);
  }
}
