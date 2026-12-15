import Phaser from 'phaser';
import { SCENES, FONT_FAMILY } from '../config/constants.js';
import { PALETTE, COLORS } from '../config/palette.js';
import { CHARACTERS } from '../data/characters.js';
import Player from '../entities/Player.js';
import Npc from '../entities/Npc.js';
import TransitionManager from '../systems/TransitionManager.js';

const ROTULOS = ['parado', 'frente', 'costas', 'direita', 'esquerda'];
// [direção, andando?]
const ACOES = [['down', false], ['down', true], ['up', true], ['right', true], ['left', true]];
const PAINEIS = [
  { id: 'boy', topo: 16, nomeY: 21, chaoY: 72, rotuloY: 80 },
  { id: 'girl', topo: 94, nomeY: 99, chaoY: 150, rotuloY: 158 },
];

/** Galeria de desenvolvimento: mostra todas as poses e animações dos personagens. */
export default class CharacterPreviewScene extends Phaser.Scene {
  constructor() {
    super(SCENES.PREVIEW);
  }

  create() {
    const { width, height } = this.scale;
    this.saindo = false;

    this.add.rectangle(0, 0, width, height, COLORS.dusk).setOrigin(0, 0);
    PAINEIS.forEach((painel) => this.desenharPainel(painel, width));

    const voltar = this.add
      .text(6, 2, '< voltar', { fontFamily: FONT_FAMILY, fontSize: '10px', color: PALETTE.cream })
      .setPadding(2)
      .setInteractive({ useHandCursor: true });
    voltar.on('pointerdown', this.voltar, this);
    this.input.keyboard?.on('keydown-ESC', this.voltar, this);

    TransitionManager.entrar(this, 350);
  }

  desenharPainel({ id, topo, nomeY, chaoY, rotuloY }, largura) {
    this.add.rectangle(6, topo, largura - 12, 74, COLORS.teal).setOrigin(0, 0);
    this.add
      .text(largura / 2, nomeY, CHARACTERS[id].nome, {
        fontFamily: FONT_FAMILY,
        fontStyle: '600',
        fontSize: '10px',
        color: PALETTE.gold,
      })
      .setOrigin(0.5);

    ACOES.forEach(([direcao, andando], i) => {
      const x = 44 + i * 58;
      const personagem = id === 'boy' ? new Player(this, x, chaoY) : new Npc(this, x, chaoY, id);
      personagem.setScale(2).face(direcao).setMoving(andando);

      this.add
        .text(x, rotuloY, ROTULOS[i], { fontFamily: FONT_FAMILY, fontSize: '8px', color: PALETTE.cream })
        .setOrigin(0.5);
    });
  }

  voltar() {
    if (this.saindo) return;
    this.saindo = true;
    TransitionManager.ir(this, SCENES.TITLE, { duracao: 300 });
  }
}
