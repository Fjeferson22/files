import Phaser from 'phaser';
import { SCENES, FONT_FAMILY, GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';
import { PALETTE, COLORS } from '../config/palette.js';
import GameState from '../systems/GameState.js';
import { SUITS } from '../data/chapter4Data.js';
import { addChapter3Background } from '../utils/chapter3Background.js';

export default class Chapter4BoyWardrobeScene extends Phaser.Scene {
  constructor() { super(SCENES.CHAPTER4_BOY_WARDROBE); }

  create() {
    addChapter3Background(this, 'phase3-room-boy');
    this.personagem = this.add.sprite(82, 142, 'char-boy', 'down_idle0').setOrigin(0.5, 1).setScale(1.6).setDepth(140);

    this.add.text(GAME_WIDTH / 2, 16, 'Preparação do Jeferson', {
      fontFamily: FONT_FAMILY, fontSize: '11px', color: PALETTE.gold,
    }).setOrigin(0.5).setDepth(200);

    const botao = this.add.text(GAME_WIDTH - 16, GAME_HEIGHT - 12, 'Escolher terno', {
      fontFamily: FONT_FAMILY, fontSize: '10px', color: PALETTE.ink, backgroundColor: PALETTE.gold,
      padding: { x: 9, y: 5 },
    }).setOrigin(1, 1).setInteractive({ useHandCursor: true }).setDepth(200);
    botao.on('pointerdown', () => this.scene.start(SCENES.CHAPTER4_BOY_FITTING));
  }
}
