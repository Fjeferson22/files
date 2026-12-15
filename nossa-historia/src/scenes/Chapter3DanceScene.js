import Phaser from 'phaser';
import { SCENES, FONT_FAMILY, GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';
import { PALETTE, COLORS } from '../config/palette.js';
import { CHAPTER3_FINAL_DIALOGUE } from '../data/chapter3Data.js';
import { generateTeenTexture } from '../art/generateTextures.js';
import DialogueBox from '../ui/DialogueBox.js';
import Chapter3Audio from '../systems/chapter3Audio.js';
import TransitionManager from '../systems/TransitionManager.js';
import { addChapter3Background } from '../utils/chapter3Background.js';

export default class Chapter3DanceScene extends Phaser.Scene {
  constructor() { super(SCENES.CHAPTER3_DANCE); }

  create(data) {
    this.resultadoBoy = data?.resultadoBoy;
    this.resultadoGirl = data?.resultadoGirl;
    this.indice = 0;
    this.audio = new Chapter3Audio(this);
    this.audio.iniciar('danca');

    addChapter3Background(this);

    this.criarPista();
    const fallbackBoy = { hairStyle: 'short', footwear: 'chinelo', skin: 'peach', skinShade: 'rose', hair: 'caramel', hairShade: 'wood', shirt: 'skyPale', shirtShade: 'teal', pants: 'leaf', pantsShade: 'leafDark', shoes: 'gold', shoesShade: 'brick', accent: 'red' };
    const fallbackGirl = { hairStyle: 'pigtails', outfit: 'vestido', footwear: 'sapato', skin: 'peach', skinShade: 'rose', hair: 'ink', hairShade: 'plum', shirt: 'rose', shirtShade: 'brick', pants: 'dusk', pantsShade: 'plum', shoes: 'cream', shoesShade: 'brick', accent: 'rose' };
    generateTeenTexture(this, 'dance-boy', this.resultadoBoy?.style ?? fallbackBoy);
    generateTeenTexture(this, 'dance-girl', this.resultadoGirl?.style ?? fallbackGirl);

    this.boy = this.add.sprite(86, 132, 'char-boy', 'side_idle0').setOrigin(0.5, 1).setScale(1.7).setDepth(132);
    this.girl = this.add.sprite(234, 132, 'char-girl', 'side_idle0').setOrigin(0.5, 1).setScale(1.7).setDepth(132).setFlipX(true);

    this.maoBoy = this.add.rectangle(112, 116, 5, 5, COLORS.peach).setOrigin(0.5).setDepth(140).setAlpha(0);
    this.maoGirl = this.add.rectangle(208, 116, 5, 5, COLORS.peach).setOrigin(0.5).setDepth(140).setAlpha(0);

    this.tweens.add({ targets: [this.boy, this.girl], x: { value: 0, ease: 'Linear', duration: 1 } });
    this.tweens.add({ targets: this.boy, x: 148, duration: 1500, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: this.girl, x: 172, duration: 1500, ease: 'Sine.easeInOut', onComplete: () => this.oferecerMao() });

    this.time.delayedCall(1700, () => {
      this.cameras.main.zoomTo(1.35, 2400, 'Sine.easeInOut', true);
    });

    this.time.delayedCall(4200, () => this.iniciarDanca());

    if (this.resultadoBoy?.style?.shirt) this.boy.setTint(Phaser.Display.Color.HexStringToColor(PALETTE[this.resultadoBoy.style.shirt]).color);
    if (this.resultadoGirl?.style?.shirt) this.girl.setTint(Phaser.Display.Color.HexStringToColor(PALETTE[this.resultadoGirl.style.shirt]).color);
  }

  criarPista() {
    if (this.textures.exists('phase3-party')) {
      addChapter3Background(this, 'phase3-party');
      return;
    }
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, COLORS.ink).setOrigin(0, 0);

    // céu noturno e lua cheia
    this.add.rectangle(0, 0, GAME_WIDTH, 66, 0x36506b).setOrigin(0, 0);
    this.add.circle(160, 38, 24, COLORS.cream).setAlpha(0.95);
    this.add.circle(164, 34, 24, 0x36506b);
    this.add.circle(160, 38, 20, COLORS.gold).setAlpha(0.18);

    for (let i = 0; i < 22; i++) {
      const estrela = this.add.rectangle(Phaser.Math.Between(8, 312), Phaser.Math.Between(8, 62), 1, 1, COLORS.cream).setAlpha(0.7);
      this.tweens.add({ targets: estrela, alpha: 0.12, duration: Phaser.Math.Between(800, 1800), yoyo: true, repeat: -1 });
    }

    // cortinas laterais e palco
    this.add.rectangle(0, 52, 38, 128, COLORS.ink).setOrigin(0, 0);
    this.add.rectangle(282, 52, 38, 128, COLORS.ink).setOrigin(0, 0);
    [0, 14, 28].forEach((x) => this.add.rectangle(x, 52, 12, 128, COLORS.rose).setOrigin(0, 0).setAlpha(0.62));
    [292, 306].forEach((x) => this.add.rectangle(x, 52, 12, 128, COLORS.rose).setOrigin(0, 0).setAlpha(0.62));

    this.add.rectangle(38, 64, 244, 116, COLORS.plum).setOrigin(0, 0);
    this.add.rectangle(38, 58, 244, 8, COLORS.wood).setStrokeStyle(2, COLORS.ink);

    // lustres dourados
    [82, 160, 238].forEach((x) => {
      this.add.rectangle(x, 66, 2, 12, COLORS.gold);
      this.add.rectangle(x - 8, 78, 18, 3, COLORS.wood).setStrokeStyle(1, COLORS.ink);
      [-5, 0, 5].forEach((dx) => {
        const brilho = this.add.circle(x + dx, 75, 4, COLORS.gold).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.45);
        this.tweens.add({ targets: brilho, alpha: 0.9, duration: 700, yoyo: true, repeat: -1 });
      });
    });

    // piso do baile
    this.add.rectangle(38, 136, 244, 44, COLORS.ink).setOrigin(0, 0);
    for (let y = 140; y < 180; y += 8) {
      for (let x = 42, col = 0; x < 278; x += 18, col++) {
        const alternado = col % 2 === 0;
        this.add.rectangle(x, y, 16, 6, alternado ? COLORS.rose : COLORS.skyPale).setAlpha(0.48);
      }
    }

    // lanternas e pétalas ao redor
    [46, 274].forEach((x) => {
      this.add.rectangle(x, 116, 8, 18, COLORS.wood).setStrokeStyle(1, COLORS.ink);
      const chama = this.add.circle(x + 4, 114, 5, COLORS.gold).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.7);
      this.tweens.add({ targets: chama, alpha: 0.25, duration: 900, yoyo: true, repeat: -1 });
    });
    for (let i = 0; i < 28; i++) {
      const petala = this.add.circle(Phaser.Math.Between(48, 272), Phaser.Math.Between(82, 150), 1, i % 2 ? COLORS.rose : COLORS.cream).setAlpha(0.65);
      this.tweens.add({
        targets: petala, y: petala.y + Phaser.Math.Between(12, 28), x: petala.x + Phaser.Math.Between(-8, 8), alpha: 0.05,
        duration: Phaser.Math.Between(1800, 3500), yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
      });
    }

    this.add.text(GAME_WIDTH / 2, 14, 'Nossa dança', { fontFamily: FONT_FAMILY, fontSize: '10px', color: PALETTE.cream }).setOrigin(0.5).setAlpha(0);
  }

  oferecerMao() {
    this.tweens.add({ targets: [this.maoBoy, this.maoGirl], alpha: 1, duration: 500 });
  }

  iniciarDanca() {
    // aproximação inicial: os dois giram suavemente e encontram o ritmo
    this.tweens.add({ targets: this.boy, y: 128, duration: 480, yoyo: true, repeat: 7, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: this.girl, y: 128, duration: 480, delay: 240, yoyo: true, repeat: 7, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: [this.boy, this.girl], angle: { from: -3, to: 3 }, duration: 380, yoyo: true, repeat: 8, ease: 'Sine.easeInOut' });

    // passo lateral sincronizado
    this.tweens.add({ targets: this.boy, x: 154, duration: 900, yoyo: true, repeat: 3, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: this.girl, x: 166, duration: 900, yoyo: true, repeat: 3, ease: 'Sine.easeInOut' });

    // leve aproximamento das mãos e do corpo
    this.tweens.add({ targets: [this.maoBoy, this.maoGirl], x: 160, y: 118, duration: 1800, ease: 'Sine.easeInOut' });

    // enquadramento próximo após o primeiro giro
    this.time.delayedCall(2600, () => {
      this.cameras.main.centerOn(160, 116);
      this.cameras.main.zoomTo(1.55, 1400, 'Sine.easeInOut', true);
    });

    // enquadramento final dos personagens olhando um para o outro
    this.time.delayedCall(4700, () => {
      this.boy.setFlipX(false);
      this.girl.setFlipX(true);
      this.cameras.main.zoomTo(1.2, 1500, 'Sine.easeInOut', true);
      this.cameras.main.pan(160, 108, 1500, 'Sine.easeInOut');
    });

    this.time.delayedCall(6500, () => {
      this.caixa = new DialogueBox(this);
      this.input.on('pointerdown', () => this.confirmar());
      this.input.keyboard?.on('keydown-SPACE', () => this.confirmar());
      this.input.keyboard?.on('keydown-ENTER', () => this.confirmar());
      this.mostrarFinal();
    });
  }

  mostrarFinal() {
    if (this.indice >= CHAPTER3_FINAL_DIALOGUE.length) {
      this.caixa.esconder();
      this.time.delayedCall(500, () => this.scene.start(SCENES.CHAPTER3_END));
      return;
    }
    const fala = CHAPTER3_FINAL_DIALOGUE[this.indice];
    this.caixa.mostrar({
      nome: fala.quem,
      cor: fala.quem === 'Jeferson' ? PALETTE.skyPale : PALETTE.rose,
      texto: fala.texto,
    });
  }

  confirmar() {
    if (!this.caixa?.raiz.visible) return;
    if (this.caixa.digitando) this.caixa.completar();
    else { this.indice++; this.mostrarFinal(); }
  }

  shutdown() { this.audio?.destruir(); }
}
