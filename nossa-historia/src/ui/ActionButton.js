import Phaser from 'phaser';
import { FONT_FAMILY } from '../config/constants.js';
import { PALETTE } from '../config/palette.js';

/**
 * Botão do canto direito (celular). Só aparece quando há algo para interagir.
 * Normalmente é o botão redondo "A"; quando a interação tem rótulo (ex.: "Abrir presente"), vira uma pílula com o texto.
 */
export default class ActionButton {
  constructor(scene, x, y) {
    this.scene = scene;
    this.redondo = this.criar(scene.add.image(x, y, 'botaoAcao'), new Phaser.Geom.Circle(16, 16, 21), Phaser.Geom.Circle.Contains);
    const px = x - 26; // a pílula termina no mesmo canto
    this.pilula = this.criar(scene.add.image(px, y, 'botaoPilula'), new Phaser.Geom.Rectangle(-4, -4, 108, 34), Phaser.Geom.Rectangle.Contains);
    this.texto = scene.add
      .text(px, y, '', { fontFamily: FONT_FAMILY, fontSize: '10px', color: PALETTE.ink })
      .setOrigin(0.5)
      .setDepth(11)
      .setAlpha(0)
      .setVisible(false);
  }

  criar(img, forma, contem) {
    img.setDepth(10).setAlpha(0).setVisible(false);
    img.setInteractive(forma, contem);
    img.on('pointerdown', () => {
      img.setScale(0.93);
      this.scene.game.events.emit('acao');
    });
    ['pointerup', 'pointerout'].forEach((e) => img.on(e, () => img.setScale(1)));
    return img;
  }

  definirVisivel(visivel, rotulo) {
    this.aparecer(rotulo ? this.redondo : this.pilula, false);
    this.aparecer(rotulo ? this.pilula : this.redondo, visivel);
    if (rotulo) this.texto.setText(rotulo);
    this.aparecer(this.texto, visivel && Boolean(rotulo));
  }

  aparecer(obj, visivel) {
    this.scene.tweens.killTweensOf(obj);
    if (visivel) obj.setVisible(true);
    this.scene.tweens.add({
      targets: obj, alpha: visivel ? 1 : 0, duration: 120,
      onComplete: () => { if (!visivel) obj.setVisible(false); },
    });
  }
}
