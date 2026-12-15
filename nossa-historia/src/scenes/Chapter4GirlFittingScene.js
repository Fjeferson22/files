import Phaser from 'phaser';
import { SCENES, FONT_FAMILY, GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';
import { PALETTE, COLORS } from '../config/palette.js';
import GameState from '../systems/GameState.js';
import { DRESSES, WEDDING_ACCESSORIES } from '../data/chapter4Data.js';

export default class Chapter4GirlFittingScene extends Phaser.Scene {
  constructor() { super(SCENES.CHAPTER4_GIRL_FITTING); }

  create() {
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, COLORS.ink).setOrigin(0, 0);
    this.add.rectangle(0, 20, 320, 110, 0x7a5a74).setOrigin(0, 0);
    this.add.rectangle(0, 130, 320, 50, COLORS.wood).setOrigin(0, 0);

    this.dress = GameState.get('fase4_dress', 0);
    this.hair = GameState.get('fase4_hair', 0);
    this.buque = GameState.get('fase4_buque', 0);

    this.personagem = this.add.sprite(82, 142, 'char-girl', 'down_idle0').setOrigin(0.5, 1).setScale(1.8).setDepth(150).setVisible(true);
    this.previewRoupa = this.add.image(82, 142, `phase4-dress-${this.dress + 1}`).setOrigin(0.5, 1).setDepth(151).setVisible(false);

    this.add.text(160, 18, 'Janaína · Vestido e acessórios', {
      fontFamily: FONT_FAMILY, fontSize: '12px', color: PALETTE.gold,
    }).setOrigin(0.5).setDepth(200);

    this.desenharOpcoes();
    this.atualizar();
  }

  desenharOpcoes() {
    DRESSES.forEach((dress, i) => {
      const x = 178 + (i % 3) * 44;
      const y = 60 + Math.floor(i / 3) * 42;
      const caixa = this.add.rectangle(x, y, 38, 36, COLORS.ink).setStrokeStyle(1, COLORS.cream).setInteractive({ useHandCursor: true }).setDepth(180);
      const imagem = this.add.image(x, y - 4, `phase4-dress-${i + 1}`).setDepth(181);
      imagem.setScale(Math.min(30 / imagem.width, 32 / imagem.height));
      this[`caixaVestido${i}`] = caixa;
      const numero = this.add.text(x, y + 15, String(i + 1), { fontFamily: FONT_FAMILY, fontSize: '7px', color: PALETTE.cream }).setOrigin(0.5).setDepth(182);
      caixa.on('pointerdown', () => { this.dress = i; this.atualizar(); });
      imagem.on('pointerdown', () => { this.dress = i; this.atualizar(); });
      numero.on('pointerdown', () => { this.dress = i; this.atualizar(); });
    });

    this.nomeVestido = this.add.text(82, 112, '', { fontFamily: FONT_FAMILY, fontSize: '9px', color: PALETTE.cream }).setOrigin(0.5).setDepth(200);

    this.hairText = this.add.text(118, 138, '', { fontFamily: FONT_FAMILY, fontSize: '8px', color: PALETTE.cream }).setDepth(200);
    const hairTarget = this.add.zone(182, 138, 142, 14).setInteractive({ useHandCursor: true }).setDepth(201);
    hairTarget.on('pointerdown', () => { this.hair = (this.hair + 1) % WEDDING_ACCESSORIES.cabelo.length; this.atualizar(); });

    this.buqueText = this.add.text(118, 150, '', { fontFamily: FONT_FAMILY, fontSize: '8px', color: PALETTE.cream }).setDepth(200);
    const bouquetTarget = this.add.zone(182, 153, 142, 14).setInteractive({ useHandCursor: true }).setDepth(201);
    bouquetTarget.on('pointerdown', () => { this.buque = (this.buque + 1) % WEDDING_ACCESSORIES.buque.length; this.atualizar(); });

    const confirmar = this.add.text(GAME_WIDTH - 16, GAME_HEIGHT - 10, 'Confirmar vestido', {
      fontFamily: FONT_FAMILY, fontSize: '10px', color: PALETTE.ink, backgroundColor: PALETTE.rose,
      padding: { x: 8, y: 4 },
    }).setOrigin(1, 1).setInteractive({ useHandCursor: true }).setDepth(200);
    confirmar.on('pointerdown', () => {
      GameState.set('fase4_dress', this.dress);
      GameState.set('fase4_hair', this.hair);
      GameState.set('fase4_buque', this.buque);
      this.scene.start(SCENES.CHAPTER4_CHURCH);
    });
  }

  atualizar() {
    const cores = [COLORS.rose, COLORS.dusk, COLORS.skyPale, COLORS.teal, COLORS.cream, COLORS.snow];
    this.personagem.setTint(cores[this.dress]);
    this.previewRoupa
      .setTexture(`phase4-dress-${this.dress + 1}`)
      .setScale(Math.min(32 / this.previewRoupa.width, 68 / this.previewRoupa.height));
    DRESSES.forEach((_, i) => {
      this[`caixaVestido${i}`]?.setStrokeStyle(2, i === this.dress ? COLORS.gold : COLORS.cream);
    });
    this.nomeVestido.setText(DRESSES[this.dress].nome);
    this.hairText.setText(`Acessório: ${WEDDING_ACCESSORIES.cabelo[this.hair]}`);
    this.buqueText.setText(`Buquê: ${WEDDING_ACCESSORIES.buque[this.buque]}`);
  }
}
