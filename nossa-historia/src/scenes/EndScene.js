import Phaser from 'phaser';
import { SCENES, FONT_FAMILY } from '../config/constants.js';
import { PALETTE, COLORS } from '../config/palette.js';
import GameState from '../systems/GameState.js';
import TransitionManager from '../systems/TransitionManager.js';

const FRASE = 'E foi assim que uma linda história começou...';
const ATRASO_PALAVRA = 330; // milissegundos entre uma palavra e a próxima

/** Encerramento do capítulo: a frase final aparece palavra por palavra. */
export default class EndScene extends Phaser.Scene {
  constructor() {
    super(SCENES.END);
  }

  create() {
    const { width, height } = this.scale;
    this.pronto = false;
    this.saindo = false;
    GameState.set('capitulo1Concluido', true);

    this.add.rectangle(0, 0, width, height, COLORS.ink).setOrigin(0, 0);
    this.add.image(width / 2, 84, 'glow').setScale(7).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.2);
    this.criarEstrelas(width, height);

    const fim = this.escreverFrase(width);
    this.time.delayedCall(fim + 400, () => this.mostrarCoracao(width));
    this.time.delayedCall(fim + 2000, () => this.mostrarConvite(width));

    this.input.on('pointerdown', this.voltar, this);
    ['SPACE', 'ENTER'].forEach((k) => this.input.keyboard?.on(`keydown-${k}`, this.voltar, this));
    TransitionManager.entrar(this, 1400);
  }

  criarEstrelas(largura, altura) {
    for (let i = 0; i < 36; i++) {
      const estrela = this.add.rectangle(
        Phaser.Math.Between(4, largura - 4), Phaser.Math.Between(4, altura - 4), 1, 1, COLORS.snow,
      );
      this.tweens.add({
        targets: estrela, alpha: 0.15, duration: Phaser.Math.Between(900, 2400),
        delay: Phaser.Math.Between(0, 1500), yoyo: true, repeat: -1,
      });
    }
  }

  // Cada palavra surge no seu lugar (o texto fica centralizado desde o começo); a última, em dourado
  escreverFrase(largura) {
    const estilo = { fontFamily: FONT_FAMILY, fontSize: '20px', color: PALETTE.cream };

    const medidor = this.add.text(0, 0, '', { ...estilo, wordWrap: { width: 270 } }).setVisible(false);
    const linhas = medidor.getWrappedText(FRASE);
    medidor.setText(linhas.join('\n'));
    const altura = medidor.height;
    const alturaLinha = altura / linhas.length;
    medidor.destroy();

    const a = this.add.text(0, 0, 'aa', estilo).setVisible(false);
    const b = this.add.text(0, 0, 'a a', estilo).setVisible(false);
    const espaco = b.width - a.width; // largura de um espaço
    a.destroy();
    b.destroy();

    const topo = Math.round(80 - altura / 2);
    let n = 0;
    linhas.forEach((linha, l) => {
      const textos = linha.split(' ').map((p) => this.add.text(0, 0, p, estilo).setAlpha(0));
      const total = textos.reduce((soma, t) => soma + t.width, 0) + espaco * (textos.length - 1);
      let x = Math.round((largura - total) / 2);
      textos.forEach((t, i) => {
        const y = Math.round(topo + l * alturaLinha);
        t.setPosition(x, y + 4);
        x += t.width + espaco;
        if (l === linhas.length - 1 && i === textos.length - 1) t.setColor(PALETTE.gold);
        this.tweens.add({ targets: t, alpha: 1, y, duration: 500, delay: 800 + n * ATRASO_PALAVRA, ease: 'Sine.easeOut' });
        n++;
      });
    });
    return 800 + n * ATRASO_PALAVRA + 500;
  }

  mostrarCoracao(largura) {
    const y = 132;
    const brilho = this.add.image(largura / 2, y, 'glowSmall').setScale(2).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0);
    const coracao = this.add.image(largura / 2, y + 6, 'coracao').setScale(2).setAlpha(0);
    this.tweens.add({ targets: coracao, alpha: 1, y, duration: 600, ease: 'Sine.easeOut' });
    this.tweens.add({ targets: brilho, alpha: 0.35, duration: 600 });
    this.tweens.add({ targets: brilho, alpha: 0.85, duration: 800, delay: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: coracao, y: y - 1, duration: 800, delay: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  mostrarConvite(largura) {
    const toque = this.sys.game.device.input.touch;
    const convite = this.add
      .text(largura / 2, 166, toque ? 'Toque para voltar ao início' : 'Pressione ESPAÇO para voltar ao início', {
        fontFamily: FONT_FAMILY, fontSize: '10px', color: PALETTE.peach,
      })
      .setOrigin(0.5)
      .setAlpha(0);
    this.tweens.add({
      targets: convite, alpha: 1, duration: 600,
      onComplete: () => this.tweens.add({ targets: convite, alpha: 0.35, duration: 900, yoyo: true, repeat: -1 }),
    });
    this.pronto = true;
  }

  voltar() {
    if (!this.pronto || this.saindo) return;
    this.saindo = true;
    TransitionManager.ir(this, SCENES.TITLE, { duracao: 900 });
  }
}
