import Phaser from 'phaser';
import { SCENES } from '../config/constants.js';

/**
 * BootScene — garante que a fonte pixel esteja pronta antes de qualquer texto.
 * (O Phaser desenha texto em canvas; sem isso, usaria uma fonte comum por um instante.)
 */
export default class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENES.BOOT);
  }

  create() {
    const amostra = 'Nossa História ãçéíóú';
    const fontes = document.fonts
      ? Promise.all([
          document.fonts.load('400 16px "Pixelify Sans"', amostra),
          document.fonts.load('600 16px "Pixelify Sans"', amostra),
        ])
      : Promise.resolve();

    fontes.catch(() => {}).then(() => this.scene.start(SCENES.PRELOAD));
  }
}
