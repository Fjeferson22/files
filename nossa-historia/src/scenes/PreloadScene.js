import Phaser from 'phaser';
import { SCENES } from '../config/constants.js';
import { COLORS } from '../config/palette.js';
import { generateAllTextures } from '../art/generateTextures.js';

/**
 * PreloadScene — barra de carregamento e carga de recursos.
 * Por enquanto não há recursos; as próximas etapas vão registrar aqui
 * as texturas geradas e os áudios.
 */
export default class PreloadScene extends Phaser.Scene {
  constructor() {
    super(SCENES.PRELOAD);
  }

  preload() {
    const { width, height } = this.scale;
    const largura = 120;
    const altura = 6;

    this.add
      .rectangle(width / 2, height / 2, largura + 4, altura + 4, COLORS.plum)
      .setStrokeStyle(1, COLORS.cream);
    const barra = this.add
      .rectangle((width - largura) / 2, height / 2, 0, altura, COLORS.gold)
      .setOrigin(0, 0.5);

    this.load.on('progress', (valor) => {
      barra.width = Math.round(largura * valor);
    });

    this.load.image('phase3-room-boy', '/assets/chapter3/quarto-menino.png');
    this.load.image('phase3-room-girl', '/assets/chapter3/quarto-menina.png');
    this.load.image('phase3-party', '/assets/chapter3/salao-festa.png');
    this.load.image('phase4-church', '/assets/chapter4/igreja-casamento.png');
    this.load.image('phase4-priest', '/assets/chapter4/padre.png');
    for (let i = 1; i <= 6; i++) {
      this.load.image(`phase4-suit-${i}`, `/assets/chapter4/terno-${i}.png`);
      this.load.image(`phase4-dress-${i}`, `/assets/chapter4/vestido-${i}.png`);
    }
    this.load.image('phase4-future-porch', '/assets/chapter4/future/varanda.png');
    this.load.image('phase4-old-jeferson', '/assets/chapter4/future/idoso-jeferson-fonte.png');
    this.load.image('phase4-old-janaina', '/assets/chapter4/future/idosa-janaina-fonte.png');
    this.load.image('phase4-new-wife', '/assets/chapter4/future/nova-esposa-fonte.png');
    this.load.image('phase4-new-child', '/assets/chapter4/future/filho-nova-familia-fonte.png');
  }

  create() {
    generateAllTextures(this); // sprites desenhados em código, com a paleta única
    this.scene.start(SCENES.TITLE);
  }
}
