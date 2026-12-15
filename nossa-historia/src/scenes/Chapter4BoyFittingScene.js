import Phaser from 'phaser';
import { SCENES, FONT_FAMILY, GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';
import { PALETTE, COLORS } from '../config/palette.js';
import GameState from '../systems/GameState.js';
import { SUITS } from '../data/chapter4Data.js';

export default class Chapter4BoyFittingScene extends Phaser.Scene {
  constructor() { super(SCENES.CHAPTER4_BOY_FITTING); }

  create() {
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, COLORS.ink).setOrigin(0, 0);
    this.add.rectangle(0, 20, 320, 110, COLORS.plum).setOrigin(0, 0);
    this.add.rectangle(0, 130, 320, 50, COLORS.wood).setOrigin(0, 0);

    this.selecao = GameState.get('fase4_suit', 0);
    this.personagem = this.add.sprite(82, 142, 'char-boy', 'down_idle0').setOrigin(0.5, 1).setScale(1.8).setDepth(150).setVisible(true);
    this.previewRoupa = this.add.image(82, 142, `phase4-suit-${this.selecao + 1}`).setOrigin(0.5, 1).setDepth(151).setVisible(false);

    this.add.text(160, 18, 'Jeferson · Escolha o terno', {
      fontFamily: FONT_FAMILY, fontSize: '12px', color: PALETTE.gold,
    }).setOrigin(0.5).setDepth(200);

    this.desenharOpcoes();
    this.atualizar();
  }

  desenharOpcoes() {
    SUITS.forEach((suit, i) => {
      const x = 178 + (i % 3) * 44;
      const y = 65 + Math.floor(i / 3) * 48;

      const caixa = this.add.rectangle(x, y, 38, 40, COLORS.ink).setStrokeStyle(1, COLORS.cream).setInteractive({ useHandCursor: true }).setDepth(180);
      const imagem = this.add.image(x, y - 5, `phase4-suit-${i + 1}`).setDepth(181);
      imagem.setCrop(0, 0, imagem.width, Math.min(imagem.height, 355));
      imagem.setScale(Math.min(30 / imagem.width, 34 / imagem.height));
      caixa.setData('opcao', i);
      this[`caixaTerno${i}`] = caixa;

      const nome = this.add.text(x, y + 18, String(i + 1), {
        fontFamily: FONT_FAMILY, fontSize: '7px', color: PALETTE.cream,
      }).setOrigin(0.5).setDepth(182);

      caixa.on('pointerdown', () => { this.selecao = i; this.atualizar(); });
      imagem.on('pointerdown', () => { this.selecao = i; this.atualizar(); });
      nome.on('pointerdown', () => { this.selecao = i; this.atualizar(); });
    });

    this.nomeTerno = this.add.text(82, 112, '', { fontFamily: FONT_FAMILY, fontSize: '10px', color: PALETTE.cream }).setOrigin(0.5).setDepth(200);

    const confirmar = this.add.text(GAME_WIDTH - 16, GAME_HEIGHT - 10, 'Confirmar terno', {
      fontFamily: FONT_FAMILY, fontSize: '10px', color: PALETTE.ink, backgroundColor: PALETTE.gold,
      padding: { x: 8, y: 4 },
    }).setOrigin(1, 1).setInteractive({ useHandCursor: true }).setDepth(200);
    confirmar.on('pointerdown', () => {
      GameState.set('fase4_suit', this.selecao);
      this.scene.start(SCENES.CHAPTER4_GIRL_WARDROBE);
    });
  }

  atualizar() {
    const cores = [COLORS.skyPale, COLORS.ink, COLORS.cream, COLORS.teal, COLORS.dusk, COLORS.plum];
    this.personagem.setTint(cores[this.selecao]);
    this.previewRoupa
      .setTexture(`phase4-suit-${this.selecao + 1}`)
      .setCrop(0, 0, this.previewRoupa.width, Math.min(this.previewRoupa.height, 355))
      .setScale(Math.min(32 / this.previewRoupa.width, 68 / this.previewRoupa.height));
    SUITS.forEach((_, i) => {
      this[`caixaTerno${i}`]?.setStrokeStyle(2, i === this.selecao ? COLORS.gold : COLORS.cream);
    });
    this.nomeTerno.setText(SUITS[this.selecao].nome);
  }
}
