import Phaser from 'phaser';
import { SCENES, FONT_FAMILY, GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';
import { PALETTE, COLORS } from '../config/palette.js';
import Chapter3Audio from '../systems/chapter3Audio.js';
import GameState from '../systems/GameState.js';

export default class Chapter4EndScene extends Phaser.Scene {
  constructor() { super(SCENES.CHAPTER4_END); }

  create(data) {
    this.final = data?.final ?? 'feliz';
    this.audio = new Chapter3Audio(this);
    this.audio.iniciar(this.final === 'feliz' ? 'danca' : 'festa');

    if (this.final === 'feliz') this.criarFinalFeliz();
    else this.criarFinalAlternativo();
  }

  criarFinalFeliz() {
    addChurchBackground(this);

    const suit = GameState.get('fase4_suit', 0);
    const dress = GameState.get('fase4_dress', 0);
    const boy = this.add.sprite(128, 138, 'char-boy', 'side_idle0').setOrigin(0.5, 1).setScale(1.7).setDepth(140);
    const girl = this.add.sprite(192, 138, 'char-girl', 'side_idle0').setOrigin(0.5, 1).setScale(1.7).setFlipX(true).setDepth(140);
    this.aplicarTonsCasamento(boy, girl);

    this.tweens.add({ targets: boy, x: 154, duration: 1300, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: girl, x: 166, duration: 1300, ease: 'Sine.easeInOut' });
    this.time.delayedCall(1500, () => {
      this.tweens.add({ targets: [boy, girl], y: 132, duration: 350, yoyo: true, repeat: 2 });
      this.adicionarPetalas();
      const coracao = this.add.text(160, 92, '♥', { fontFamily: FONT_FAMILY, fontSize: '22px', color: PALETTE.rose }).setOrigin(0.5).setDepth(240).setAlpha(0);
      this.tweens.add({ targets: coracao, y: 82, alpha: 1, duration: 650, yoyo: true, hold: 800, onComplete: () => coracao.destroy() });
      this.mostrarLegenda('Agora vocês são oficialmente casados.');
    });

    this.time.delayedCall(4300, () => {
      this.mostrarPassagemDoTempo(() => this.criarFamiliaFeliz());
    });
  }

  criarFamiliaFeliz() {
    this.limparCenaFinal();
    this.adicionarVaranda();

    const jeferson = this.adicionarPersonagemImagem('phase4-old-jeferson', 137, 131, 59, 150);
    const janaina = this.adicionarPersonagemImagem('phase4-old-janaina', 184, 131, 59, 150);

    this.animarFamilia([jeferson, janaina]);
    this.mostrarLegenda('Uma história que começou na infância e durou uma vida inteira.');
    this.time.delayedCall(3200, () => this.mostrarTitulo('FIM — UMA VIDA INTEIRA DE AMOR'));
    this.habilitarSaida();
  }

  criarFinalAlternativo() {
    addChurchBackground(this);

    const suit = GameState.get('fase4_suit', 0);
    const dress = GameState.get('fase4_dress', 0);
    const boy = this.add.sprite(130, 145, 'char-boy', 'side_idle0').setOrigin(0.5, 1).setScale(1.55).setDepth(140);
    const girl = this.add.sprite(190, 145, 'char-girl', 'side_idle0').setOrigin(0.5, 1).setScale(1.55).setFlipX(true).setDepth(140);
    this.aplicarTonsCasamento(boy, girl);

    this.tweens.add({ targets: girl, x: 310, duration: 2300, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: boy, y: 151, angle: 3, duration: 700, yoyo: true, repeat: 3 });
    this.time.delayedCall(2800, () => {
      this.mostrarLegenda('Às vezes, a vida nos leva por caminhos diferentes.');
      this.time.delayedCall(2400, () => this.mostrarPassagemDoTempo(() => this.criarNovaFamilia()));
    });
  }

  criarNovaFamilia() {
    this.limparCenaFinal();
    this.adicionarVaranda();

    const jeferson = this.adicionarPersonagemImagem('phase4-old-jeferson', 105, 131, 59, 150);
    const esposa = this.adicionarPersonagemImagem('phase4-new-wife', 160, 131, 57, 150);
    const filho = this.adicionarPersonagemImagem('phase4-new-child', 215, 131, 47, 151);

    this.animarFamilia([jeferson, esposa, filho]);
    this.mostrarLegenda('Às vezes, a vida nos leva por caminhos diferentes. Mesmo assim, cada história continua.');
    this.time.delayedCall(3600, () => this.mostrarTitulo('FIM — CAMINHOS DIFERENTES'));
    this.habilitarSaida();
  }

  aplicarTonsCasamento(boy, girl) {
    const suit = GameState.get('fase4_suit', 0);
    const dress = GameState.get('fase4_dress', 0);
    const boyCores = [COLORS.skyPale, COLORS.ink, COLORS.cream, COLORS.teal, COLORS.dusk, COLORS.plum];
    const girlCores = [COLORS.rose, COLORS.dusk, COLORS.skyPale, COLORS.teal, COLORS.cream, COLORS.snow];
    boy.setTint(boyCores[suit] ?? COLORS.skyPale);
    girl.setTint(girlCores[dress] ?? COLORS.rose);
  }

  adicionarPetalas() {
    for (let i = 0; i < 12; i++) {
      const petala = this.add.ellipse(
        Phaser.Math.Between(10, GAME_WIDTH - 10),
        Phaser.Math.Between(-GAME_HEIGHT, -8),
        3,
        2,
        COLORS.rose,
        0.9,
      ).setDepth(230);

      this.tweens.add({
        targets: petala,
        x: petala.x + Phaser.Math.Between(-24, 24),
        y: GAME_HEIGHT + 8,
        angle: Phaser.Math.Between(-180, 180),
        alpha: 0,
        duration: Phaser.Math.Between(1800, 3400),
        delay: Phaser.Math.Between(0, 900),
        onComplete: () => petala.destroy(),
      });
    }
  }

  limparCenaFinal() {
    this.children.removeAll(true);
    this.cameras.main.resetFX();
  }

  adicionarPersonagemImagem(textura, x, y, altura, profundidade) {
    const personagem = this.add.image(x, y, textura).setOrigin(0.5, 1).setDepth(profundidade);
    personagem.setScale(altura / personagem.height);
    return personagem;
  }

  adicionarVaranda() {
    const fundo = this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'phase4-future-porch').setOrigin(0.5).setDepth(-100);
    const escala = Math.max(GAME_WIDTH / fundo.width, GAME_HEIGHT / fundo.height);
    fundo.setScale(escala);
  }

  animarFamilia(personagens) {
    this.tweens.add({ targets: personagens, y: '-=1.5', duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    sombrasFamilia(this, personagens);
  }

  mostrarLegenda(texto) {
    const largura = GAME_WIDTH - 24;
    const y = GAME_HEIGHT - 22;
    const painel = this.add.rectangle(GAME_WIDTH / 2, y, largura, 32, COLORS.ink, 0.88).setStrokeStyle(1, COLORS.gold).setDepth(270);
    const label = this.add.text(GAME_WIDTH / 2, y, texto, {
      fontFamily: FONT_FAMILY, fontSize: '9px', color: PALETTE.cream, align: 'center',
      wordWrap: { width: largura - 20 },
    }).setOrigin(0.5).setDepth(271);
    this.tweens.add({ targets: [painel, label], alpha: { from: 0, to: 1 }, duration: 700 });
  }

  mostrarTitulo(texto) {
    const titulo = this.add.text(GAME_WIDTH / 2, 68, texto, {
      fontFamily: FONT_FAMILY, fontSize: '15px', color: PALETTE.gold, align: 'center', wordWrap: { width: 280 },
    }).setOrigin(0.5).setAlpha(0).setDepth(300);
    this.tweens.add({ targets: titulo, alpha: 1, scale: 1.05, duration: 900, ease: 'Sine.easeInOut' });
  }

  mostrarPassagemDoTempo(callback) {
    const overlay = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, COLORS.ink, 0).setOrigin(0, 0).setDepth(400);
    const titulo = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'Os anos passaram...', {
      fontFamily: FONT_FAMILY, fontSize: '15px', color: PALETTE.cream,
    }).setOrigin(0.5).setDepth(401).setAlpha(0);
    this.tweens.add({ targets: overlay, fillAlpha: 0.92, duration: 900 });
    this.tweens.add({ targets: titulo, alpha: 1, duration: 900, delay: 450 });
    this.time.delayedCall(2200, () => {
      this.tweens.add({ targets: [overlay, titulo], alpha: 0, duration: 800, onComplete: () => {
        overlay.destroy();
        titulo.destroy();
        callback();
      }});
    });
  }

  habilitarSaida() {
    this.input.once('pointerdown', () => this.scene.start(SCENES.TITLE));
    this.input.keyboard?.once('keydown-SPACE', () => this.scene.start(SCENES.TITLE));
  }

  shutdown() { this.audio?.destruir(); }
}

function addChurchBackground(scene) {
  const fundo = scene.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'phase4-church').setOrigin(0.5).setDepth(-100);
  const escala = Math.max(GAME_WIDTH / fundo.width, GAME_HEIGHT / fundo.height);
  fundo.setScale(escala);
}

function sombrasFamilia(scene, personagens) {
  personagens.forEach((personagem) => {
    const largura = Math.max(12, personagem.width * 0.48);
    scene.add.ellipse(personagem.x, personagem.y - 2, largura, 4, COLORS.ink, 0.35).setDepth(149);
  });
}
