import Phaser from 'phaser';
import { SCENES, FONT_FAMILY, GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';
import { PALETTE, COLORS } from '../config/palette.js';
import { CHAPTER3_DIALOGUES } from '../data/chapter3Data.js';
import DialogueBox from '../ui/DialogueBox.js';
import Chapter3Audio from '../systems/chapter3Audio.js';
import TransitionManager from '../systems/TransitionManager.js';
import { generateTeenTexture } from '../art/generateTextures.js';
import { addChapter3Background } from '../utils/chapter3Background.js';

export default class Chapter3PartyScene extends Phaser.Scene {
  constructor() { super(SCENES.CHAPTER3_PARTY); }

  create(data) {
    this.resultadoBoy = data?.resultadoBoy;
    this.resultadoGirl = data?.resultadoGirl;
    this.indiceDialogo = 0;
    this.audio = new Chapter3Audio(this);
    this.criarFesta();

    const fallbackBoy = { hairStyle: 'short', footwear: 'chinelo', skin: 'peach', skinShade: 'rose', hair: 'caramel', hairShade: 'wood', shirt: 'skyPale', shirtShade: 'teal', pants: 'leaf', pantsShade: 'leafDark', shoes: 'gold', shoesShade: 'brick', accent: 'red' };
    const fallbackGirl = { hairStyle: 'pigtails', outfit: 'vestido', footwear: 'sapato', skin: 'peach', skinShade: 'rose', hair: 'ink', hairShade: 'plum', shirt: 'rose', shirtShade: 'brick', pants: 'dusk', pantsShade: 'plum', shoes: 'cream', shoesShade: 'brick', accent: 'rose' };
    generateTeenTexture(this, 'party-boy', this.resultadoBoy?.style ?? fallbackBoy);
    generateTeenTexture(this, 'party-girl', this.resultadoGirl?.style ?? fallbackGirl);

    this.boy = this.add.sprite(-20, 132, 'char-boy', 'side_idle0').setOrigin(0.5, 1).setScale(1.5).setDepth(132);
    this.girl = this.add.sprite(GAME_WIDTH + 20, 132, 'char-girl', 'side_idle0').setOrigin(0.5, 1).setScale(1.5).setDepth(132).setVisible(false);

    this.tweens.add({ targets: this.boy, x: 92, duration: 1800, ease: 'Sine.easeInOut', onComplete: () => {
      this.time.delayedCall(900, () => this.chegarGarota());
    }});

    this.caixa = new DialogueBox(this);
    this.input.on('pointerdown', () => this.confirmar());
    this.input.keyboard?.on('keydown-SPACE', () => this.confirmar());
    this.input.keyboard?.on('keydown-ENTER', () => this.confirmar());
    this.input.once('pointerdown', () => this.audio.iniciar('festa'));

    if (this.resultadoBoy?.style?.shirt) this.boy.setTint(Phaser.Display.Color.HexStringToColor(PALETTE[this.resultadoBoy.style.shirt]).color);
    if (this.resultadoGirl?.style?.shirt) this.girl.setTint(Phaser.Display.Color.HexStringToColor(PALETTE[this.resultadoGirl.style.shirt]).color);
  }

  criarFesta() {
    if (this.textures.exists('phase3-party')) {
      addChapter3Background(this, 'phase3-party');
      return;
    }
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, COLORS.ink).setOrigin(0, 0);

    // fundo noturno com lua cheia
    this.add.rectangle(0, 0, GAME_WIDTH, 82, 0x36506b).setOrigin(0, 0);
    this.add.circle(272, 32, 17, COLORS.cream);
    this.add.circle(278, 28, 17, 0x36506b);
    for (let i = 0; i < 18; i++) {
      const estrela = this.add.rectangle(Phaser.Math.Between(8, 308), Phaser.Math.Between(8, 76), 1, 1, COLORS.cream).setAlpha(0.5);
      this.tweens.add({ targets: estrela, alpha: 0.1, duration: Phaser.Math.Between(800, 1800), yoyo: true, repeat: -1 });
    }

    // salão medieval: parede, colunas e galeria
    this.add.rectangle(0, 82, GAME_WIDTH, 98, 0x4a2f45).setOrigin(0, 0);
    this.add.rectangle(0, 78, GAME_WIDTH, 8, COLORS.wood).setStrokeStyle(2, COLORS.ink);
    [22, 298].forEach((x) => {
      this.add.rectangle(x - 7, 82, 14, 98, COLORS.wood).setStrokeStyle(2, COLORS.ink);
      this.add.rectangle(x - 10, 78, 20, 5, COLORS.gold).setStrokeStyle(1, COLORS.ink);
      this.add.rectangle(x - 10, 176, 20, 5, COLORS.gold).setStrokeStyle(1, COLORS.ink);
    });

    // janela central de vidro
    this.add.rectangle(124, 38, 72, 44, COLORS.ink).setStrokeStyle(3, COLORS.gold);
    this.add.rectangle(128, 42, 64, 36, 0x36506b);
    this.add.line(160, 42, 0, 0, 0, 36, COLORS.gold).setLineWidth(1);
    this.add.line(128, 60, 0, 0, 64, 0, COLORS.gold).setLineWidth(1);

    // lustres com luzes
    [70, 160, 250].forEach((x, coluna) => {
      this.add.rectangle(x, 22, 2, 16, COLORS.gold);
      this.add.rectangle(x - 10, 38, 22, 4, COLORS.wood).setStrokeStyle(1, COLORS.ink);
      [-7, 0, 7].forEach((dx, i) => {
        const vela = this.add.rectangle(x + dx, 42, 3, 7, i === 1 ? COLORS.cream : COLORS.gold).setStrokeStyle(1, COLORS.ink);
        const brilho = this.add.circle(x + dx, 39, 5, COLORS.gold).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.25);
        this.tweens.add({ targets: brilho, alpha: 0.7, duration: 800 + coluna * 100 + i * 120, yoyo: true, repeat: -1 });
      });
    });

    // mesa central decorada
    [[56, 104], [264, 104], [160, 118]].forEach(([x, y], i) => {
      this.add.rectangle(x, y, 44, 8, COLORS.wood).setStrokeStyle(2, COLORS.ink).setDepth(y);
      this.add.rectangle(x - 3, y - 8, 50, 5, COLORS.cream).setStrokeStyle(1, COLORS.gold).setDepth(y);
      this.add.rectangle(x - 12, y - 13, 4, 8, COLORS.rose).setDepth(y + 1);
      this.add.rectangle(x + 8, y - 13, 4, 8, COLORS.skyPale).setDepth(y + 1);
      this.add.circle(x + 18, y - 15, 3, i % 2 ? COLORS.gold : COLORS.rose).setDepth(y + 1);
    });

    // convidados vestidos para a festa
    const convidados = [
      [32, 124, COLORS.skyPale], [48, 132, COLORS.rose], [92, 128, COLORS.cream],
      [230, 130, COLORS.leaf], [278, 126, COLORS.gold], [306, 134, COLORS.rose],
    ];
    convidados.forEach(([x, y, cor], i) => {
      const pessoa = this.add.rectangle(x, y, 7, 18, cor).setOrigin(0.5, 1).setStrokeStyle(1, COLORS.ink).setDepth(y);
      this.add.circle(x, y - 20, 4, COLORS.peach).setStrokeStyle(1, COLORS.ink).setDepth(y);
      this.tweens.add({ targets: pessoa, y: y - 3, duration: 500 + i * 70, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });

    // pista de dança quadriculada
    this.add.rectangle(112, 146, 96, 30, COLORS.ink).setStrokeStyle(3, COLORS.gold);
    for (let y = 152; y < 174; y += 8) {
      for (let x = 118; x < 202; x += 12) {
        const alternado = ((x + y) / 12) % 2 < 1;
        this.add.rectangle(x, y, 10, 6, alternado ? COLORS.rose : COLORS.skyPale).setAlpha(0.42);
      }
    }

    // luzes mágicas ao redor da pista
    for (let i = 0; i < 14; i++) {
      const luz = this.add.circle(Phaser.Math.Between(100, 220), Phaser.Math.Between(92, 142), 1, i % 2 ? COLORS.gold : COLORS.cream).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.7);
      this.tweens.add({ targets: luz, y: luz.y - Phaser.Math.Between(8, 16), alpha: 0.08, duration: Phaser.Math.Between(1200, 2200), yoyo: true, repeat: -1 });
    }

    this.add.text(GAME_WIDTH / 2, 12, 'Uma Noite Inesquecível', { fontFamily: FONT_FAMILY, fontSize: '10px', color: PALETTE.cream }).setOrigin(0.5);
  }

  chegarGarota() {
    this.girl.setVisible(true);
    this.tweens.add({ targets: this.girl, x: 228, duration: 1700, ease: 'Sine.easeInOut', onComplete: () => {
      this.boy.setFlipX(false);
      this.girl.setFlipX(true);
      this.cameras.main.pan(160, 90, 900, 'Sine.easeInOut');
      this.time.delayedCall(950, () => this.mostrarDialogo());
    }});
  }

  mostrarDialogo() {
    if (this.indiceDialogo >= CHAPTER3_DIALOGUES.length) {
      this.caixa.esconder();
      this.audio.iniciar('danca');
      this.time.delayedCall(500, () => this.scene.start(SCENES.CHAPTER3_DANCE, {
        resultadoBoy: this.resultadoBoy,
        resultadoGirl: this.resultadoGirl,
      }));
      return;
    }
    const fala = CHAPTER3_DIALOGUES[this.indiceDialogo];
    const cor = fala.quem === 'Jeferson' ? PALETTE.skyPale : PALETTE.rose;
    this.caixa.mostrar({ nome: fala.quem, cor, texto: fala.texto });
  }

  confirmar() {
    if (!this.caixa.raiz.visible) return;
    if (this.caixa.digitando) this.caixa.completar();
    else {
      this.indiceDialogo++;
      this.mostrarDialogo();
    }
  }

  shutdown() {
    this.audio?.destruir();
  }
}
