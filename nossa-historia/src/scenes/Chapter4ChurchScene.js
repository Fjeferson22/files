import Phaser from 'phaser';
import { SCENES, FONT_FAMILY, GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';
import { PALETTE, COLORS } from '../config/palette.js';
import GameState from '../systems/GameState.js';
import DialogueBox from '../ui/DialogueBox.js';
import { CEREMONY_DIALOGUES } from '../data/chapter4Data.js';
import { addChapter3Background } from '../utils/chapter3Background.js';

export default class Chapter4ChurchScene extends Phaser.Scene {
  constructor() { super(SCENES.CHAPTER4_CHURCH); }

  create() {
    addChapter3Background(this, 'phase4-church');
    this.indice = 0;
    this.etapa = 'dialogos';

    this.personagemBoy = this.add.sprite(130, 145, 'char-boy', 'side_idle0').setOrigin(0.5, 1).setScale(1.55).setDepth(145).setVisible(true);
    this.personagemGirl = this.add.sprite(190, 145, 'char-girl', 'side_idle0').setOrigin(0.5, 1).setScale(1.55).setFlipX(true).setDepth(145).setVisible(true);

    const suit = GameState.get('fase4_suit', 0);
    const dress = GameState.get('fase4_dress', 0);
    const boyCores = [COLORS.skyPale, COLORS.ink, COLORS.cream, COLORS.teal, COLORS.dusk, COLORS.plum];
    const girlCores = [COLORS.rose, COLORS.dusk, COLORS.skyPale, COLORS.teal, COLORS.cream, COLORS.snow];
    this.personagemBoy.setTint(boyCores[suit]);
    this.personagemGirl.setTint(girlCores[dress]);

    this.padre = this.add.image(160, 145, 'phase4-priest').setOrigin(0.5, 1).setScale(0.021).setDepth(150);
    this.tweens.add({ targets: this.padre, y: 143, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    this.roupaBoyVisual = this.add.image(130, 145, `phase4-suit-${suit + 1}`).setOrigin(0.5, 1).setDepth(145).setVisible(false);
    this.roupaGirlVisual = this.add.image(190, 145, `phase4-dress-${dress + 1}`).setOrigin(0.5, 1).setFlipX(true).setDepth(145).setVisible(false);

    this.criarConvidados();
    this.criarCaixa();
  }

  criarConvidados() {
    [[28, 126, COLORS.cream], [42, 126, COLORS.skyPale], [278, 126, COLORS.rose], [292, 126, COLORS.cream],
     [18, 145, COLORS.dusk], [302, 145, COLORS.teal], [58, 150, COLORS.rose], [262, 150, COLORS.skyPale]].forEach(([x, y, cor], i) => {
      const pessoa = this.add.rectangle(x, y, 7, 14, cor).setOrigin(0.5, 1).setStrokeStyle(1, COLORS.ink).setDepth(100);
      this.add.circle(x, y - 16, 3, COLORS.peach).setStrokeStyle(1, COLORS.ink).setDepth(101);
      this.tweens.add({ targets: pessoa, alpha: i % 2 ? 0.75 : 1, duration: 700, yoyo: true, repeat: -1 });
    });
  }

  criarCaixa() {
    this.caixa = new DialogueBox(this);
    this.input.on('pointerdown', () => this.confirmar());
    this.input.keyboard?.on('keydown-SPACE', () => this.confirmar());
    this.input.keyboard?.on('keydown-ENTER', () => this.confirmar());
    this.mostrarDialogo();
  }

  mostrarDialogo() {
    if (this.indice >= CEREMONY_DIALOGUES.length) {
      this.perguntaMenino();
      return;
    }

    const fala = CEREMONY_DIALOGUES[this.indice];
    this.caixa.mostrar({ nome: fala.quem, cor: PALETTE.gold, texto: fala.texto });
  }

  confirmar() {
    if (!this.caixa?.raiz.visible) return;
    if (this.caixa.digitando) {
      this.caixa.completar();
      return;
    }

    if (this.etapa === 'dialogos') {
      this.indice++;
      this.mostrarDialogo();
    } else if (this.etapa === 'menino') {
      this.perguntaMenina();
    } else if (this.etapa === 'menina') {
      // opções são processadas pelos itens da própria DialogueBox
    }
  }

  perguntaMenino() {
    this.etapa = 'menino';
    this.personagemBoy.setFlipX(false);
    this.tweens.add({ targets: this.personagemBoy, y: 138, duration: 220, yoyo: true, repeat: 3, ease: 'Sine.easeInOut' });
    this.caixa.mostrar({ nome: 'Jeferson', cor: PALETTE.skyPale, texto: 'SIM, EU ACEITO!' });
  }

  perguntaMenina() {
    this.etapa = 'menina';
    this.caixa.mostrar({
      nome: 'Padre',
      cor: PALETTE.gold,
      texto: 'Janaína, você aceita se casar com Jeferson?',
      opcoes: ['SIM, EU ACEITO!', 'NÃO, EU NÃO ACEITO.'],
    });
    this.caixa.aoEscolher = (i) => this.escolherFinal(i);
  }

  escolherFinal(i) {
    if (this.respondeu) return;
    this.respondeu = true;

    if (i === 0) {
      this.caixa.mostrar({ nome: 'Janaína', cor: PALETTE.rose, texto: 'SIM, EU ACEITO!' });
      this.time.delayedCall(1100, () => this.scene.start(SCENES.CHAPTER4_END, { final: 'feliz' }));
    } else {
      this.caixa.mostrar({ nome: 'Janaína', cor: PALETTE.rose, texto: 'Desculpe... eu não posso aceitar.' });
      this.time.delayedCall(1400, () => this.scene.start(SCENES.CHAPTER4_END, { final: 'alternativo' }));
    }
  }
}
