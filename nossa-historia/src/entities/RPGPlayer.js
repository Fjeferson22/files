import Phaser from 'phaser';
import Character from './Character.js';

export default class RPGPlayer extends Character {
  constructor(scene, x, y) {
    super(scene, x, y, 'boy');
    this.hp = 100;
    this.hpMax = 100;
    this.mp = 60;
    this.mpMax = 60;
    this.dano = 16;
    this.defendendo = false;
    this.invencivelAte = 0;
    this.velocidade = 58;
    this.armadura = false;
    this.espada = false;
    this.vivo = true;
    this.armaVisual = scene.add.rectangle(x + 8, y - 10, 10, 3, 0xf6c667).setDepth(y).setVisible(false);
    this.escudoVisual = scene.add.rectangle(x - 7, y - 8, 5, 10, 0x36506b).setDepth(y + 1).setVisible(false);
  }

  enablePhysics() {
    super.enablePhysics();
    this.body.setCollideWorldBounds(true);
    return this;
  }

  mover(vetor) {
    if (!this.vivo) return;
    this.body.setVelocity(vetor.x * this.velocidade, vetor.y * this.velocidade);
    if (!vetor.x && !vetor.y) this.setMoving(false);
    else {
      const ax = Math.abs(vetor.x), ay = Math.abs(vetor.y);
      this.face(ax > ay ? (vetor.x > 0 ? 'right' : 'left') : (vetor.y > 0 ? 'down' : 'up'));
      this.setMoving(true);
    }
  }

  receberDano(dano) {
    if (!this.vivo || this.invencivelAte > this.scene.time.now) return false;
    this.hp = Math.max(0, this.hp - dano);
    this.invencivelAte = this.scene.time.now + 450;
    this.setTint(0xff8fa3).setScale(1.08);
    this.scene.time.delayedCall(120, () => this.clearTint().setScale(1));
    if (this.hp <= 0) this.vivo = false;
    return true;
  }

  usarMP(custo) {
    if (this.mp < custo) return false;
    this.mp -= custo;
    return true;
  }

  recuperarMP(valor = 2) {
    this.mp = Math.min(this.mpMax, this.mp + valor);
  }

  curar(valor) {
    this.hp = Math.min(this.hpMax, this.hp + valor);
  }

  equipar(tipo) {
    if (tipo === 'armadura') {
      this.armadura = true;
      this.hpMax += 35;
      this.hp = this.hpMax;
      this.escudoVisual?.setVisible(true);
      this.setTint(0x36506b);
      this.scene.time.delayedCall(500, () => this.clearTint());
    }
    if (tipo === 'espada') {
      this.espada = true;
      this.dano += 12;
      this.armaVisual?.setVisible(true);
    }
  }

  preUpdate(tempo, delta) {
    super.preUpdate(tempo, delta);
    const esquerda = this.facing === 'left';
    this.armaVisual?.setPosition(this.x + (esquerda ? -8 : 8), this.y - 10).setDepth(this.y + 2);
    this.escudoVisual?.setPosition(this.x - 7, this.y - 8).setDepth(this.y + 3);
  }

  destroy(fromScene) {
    this.armaVisual?.destroy();
    this.escudoVisual?.destroy();
    super.destroy(fromScene);
  }
}
