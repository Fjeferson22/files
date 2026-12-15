import Phaser from 'phaser';

// direção do jogo → [direção do sprite, espelhar?]
const DIRECOES = {
  down: ['down', false],
  up: ['up', false],
  left: ['side', true],
  right: ['side', false],
};

/**
 * Personagem com sombra, quatro direções e animações de parado/andando.
 * Base de Player e Npc. O ponto de ancoragem fica nos pés (origem 0.5, 1).
 */
export default class Character extends Phaser.GameObjects.Sprite {
  constructor(scene, x, y, charId) {
    super(scene, x, y, `char-${charId}`, 'down_idle0');
    this.charId = charId;
    this.facing = 'down';
    this.moving = false;

    this.setOrigin(0.5, 1);
    scene.add.existing(this);
    this.shadow = scene.add.image(x, y, 'shadow').setOrigin(0.5, 0.5);

    this.atualizarAnimacao();
    this.sincronizar();
  }

  /** Liga a colisão: uma caixa pequena nos pés (8×3), para poder passar "atrás" e "na frente" de objetos. */
  enablePhysics() {
    this.scene.physics.add.existing(this);
    this.body.setSize(8, 3);
    this.body.setOffset(4, 19);
    return this;
  }

  /** Vira o personagem: 'up' | 'down' | 'left' | 'right'. */
  face(direcao) {
    if (!DIRECOES[direcao]) return this;
    this.facing = direcao;
    this.atualizarAnimacao();
    return this;
  }

  /** Liga/desliga a animação de caminhada. */
  setMoving(andando) {
    this.moving = andando;
    this.atualizarAnimacao();
    return this;
  }

  atualizarAnimacao() {
    const [dir, espelhar] = DIRECOES[this.facing];
    this.setFlipX(espelhar);
    this.play(`${this.charId}_${this.moving ? 'walk' : 'idle'}_${dir}`, true);
  }

  // Quem está mais abaixo na tela aparece na frente; a sombra acompanha os pés.
  sincronizar() {
    this.setDepth(this.y);
    this.shadow
      .setPosition(this.x, this.y - 1)
      .setScale(this.scaleX)
      .setDepth(this.y - 0.5);
  }

  preUpdate(tempo, delta) {
    super.preUpdate(tempo, delta);
    this.sincronizar();
  }

  destroy(fromScene) {
    this.shadow?.destroy();
    super.destroy(fromScene);
  }
}
