import Phaser from 'phaser';
import { ENEMY_TYPES } from '../data/chapter2Enemies.js';

export default class RPGEnemy {
  constructor(scene, tipo, x, y) {
    this.scene = scene;
    this.tipo = tipo;
    this.stats = ENEMY_TYPES[tipo];
    this.hp = this.stats.hp;
    this.hpMax = this.stats.hp;
    this.dano = this.stats.dano;
    this.defendendo = false;
    this.vivo = true;
    this.spawnX = x;
    this.spawnY = y;
    this.raioAtaque = this.stats.alvo ? this.stats.alvo : this.stats.alcance;

    const tamanho = tipo === 'chefe' ? 18 : tipo === 'guardiao' ? 13 : 10;
    this.sprite = scene.add.rectangle(x, y, tamanho, tamanho * 1.25, this.stats.cor).setOrigin(0.5, 1).setStrokeStyle(1, 0x2b1d2e);
    this.sprite.setDepth(y);
    scene.physics.add.existing(this.sprite);
    this.sprite.body.setSize(tamanho - 2, tamanho * 0.9).setOffset(1, tamanho * 0.35);

    this.shadow = scene.add.ellipse(x, y - 1, tamanho + 4, 5, 0x2b1d2e, 0.35).setDepth(y - 1);
    this.barra = scene.add.graphics().setDepth(y + 20);
  }

  get x() { return this.sprite.x; }
  get y() { return this.sprite.y; }
  get body() { return this.sprite.body; }

  receberDano(dano) {
    if (!this.vivo) return;
    this.hp = Math.max(0, this.hp - dano);
    this.sprite.setAlpha(0.55);
    this.scene.time.delayedCall(90, () => this.sprite?.setAlpha(1));
    if (this.hp <= 0) {
      this.vivo = false;
      this.sprite.setActive(false).setVisible(false);
      this.body.enable = false;
      this.barra.clear();
      if (this.stats.boss) this.scene.game.events.emit('rpg-chefe', { hp: 0, hpMax: this.hpMax, visivel: false });
    }
  }

  atualizar(jogador, tempo) {
    if (!this.vivo) return;
    const dx = jogador.x - this.x;
    const dy = jogador.y - this.y;
    const dist = Math.hypot(dx, dy);
    const alcance = this.stats.alcance;

    if (dist > alcance) {
      const nx = dx / (dist || 1);
      const ny = dy / (dist || 1);
      this.sprite.body.setVelocity(nx * this.stats.velocidade, ny * this.stats.velocidade);
      this.sprite.setX(this.sprite.x + 0);
    } else {
      this.sprite.body.setVelocity(0, 0);
      this.atacarAgora(jogador, tempo);
    }
    this.sprite.setDepth(this.sprite.y);
    this.shadow.setPosition(this.sprite.x, this.sprite.y - 1).setDepth(this.sprite.y - 1);
    this.desenharBarra();
  }

  atacarAgora(jogador, tempo) {
    if (!this.proximoAtaque || tempo >= this.proximoAtaque) {
      this.proximoAtaque = tempo + (this.stats.boss ? 900 : 1300);
      jogador.receberDano(this.dano);
      const linha = this.scene.add.line(0, 0, this.x, this.y, jogador.x, jogador.y, 0xc9707a, 0.8).setOrigin(0, 0).setDepth(500);
      this.scene.tweens.add({ targets: linha, alpha: 0, duration: 180, onComplete: () => linha.destroy() });
    }
  }

  desenharBarra() {
    const g = this.barra;
    g.clear();
    const y = this.sprite.y - 16;
    const w = this.stats.boss ? 38 : 18;
    g.fillStyle(0x2b1d2e, 1).fillRect(this.x - w / 2 - 1, y - 1, w + 2, 4);
    g.fillStyle(0xc43c3c, 1).fillRect(this.x - w / 2, y, w * (this.hp / this.hpMax), 2);
    if (this.stats.boss) this.scene.game.events.emit('rpg-chefe', { hp: this.hp, hpMax: this.hpMax, visivel: this.vivo });
  }

  renascer() {
    if (!this.vivo) {
      this.hp = this.hpMax;
      this.vivo = true;
      this.sprite.setPosition(this.spawnX, this.spawnY).setActive(true).setVisible(true).setAlpha(1);
      this.body.enable = true;
      this.body.setVelocity(0, 0);
    }
  }

  destruir() {
    this.barra.destroy();
    this.shadow.destroy();
    this.sprite.destroy();
  }
}
