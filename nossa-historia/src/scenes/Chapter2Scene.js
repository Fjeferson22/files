import Phaser from 'phaser';
import { SCENES, FONT_FAMILY, GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';
import { PALETTE, COLORS } from '../config/palette.js';
import { RPG_WORLD, ZONAS, RPG_OBSTACULOS, TESOUROS } from '../data/chapter2Map.js';
import { SPAWN_INIMIGOS } from '../data/chapter2Enemies.js';
import InputManager from '../systems/InputManager.js';
import CombatSystem from '../systems/CombatSystem.js';
import TransitionManager from '../systems/TransitionManager.js';
import RPGPlayer from '../entities/RPGPlayer.js';
import RPGEnemy from '../entities/RPGEnemy.js';

export default class Chapter2Scene extends Phaser.Scene {
  constructor() { super(SCENES.CHAPTER2); }

  create() {
    this.travado = true;
    this.pausado = false;
    this.defesaPorToque = false;
    this.combate = new CombatSystem();
    this.ataqueAte = 0;
    this.defesaAte = 0;
    this.chefeDerrotado = false;
    this.derrotaNotificada = false;
    this.criarMundo();

    this.jogador = new RPGPlayer(this, 42, 132).enablePhysics();
    this.jogador.vivo = true;
    this.jogador.face('right');

    this.criarObstaculos();
    this.enemies = SPAWN_INIMIGOS.map((e) => new RPGEnemy(this, e.tipo, e.x, e.y));
    this.criarTesouros();

    this.scene.launch(SCENES.UI);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scene.stop(SCENES.UI));
    this.entrada = new InputManager(this, () => this.scene.get(SCENES.UI)?.joystick?.vector);

    this.teclas = this.input.keyboard?.addKeys({ ataque: 'J', ataqueAlt: 'X', defesa: 'K', especial: 'U', pausa: 'P', inventario: 'I', defesaAlt: 'Z', renascer: 'R' });
    this.game.events.on('acao', this.ataqueBasico, this);
    this.game.events.on('rpg-touch-special', this.especial, this);
    this.game.events.on('rpg-touch-defense', this.definirDefesaPorToque, this);
    this.game.events.on('rpg-touch-pause', this.alternarPausa, this);
    this.game.events.on('rpg-touch-inventory', this.alternarInventario, this);
    this.game.events.on('rpg-renascer', this.renascer, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.game.events.off('acao', this.ataqueBasico, this);
      this.game.events.off('rpg-touch-special', this.especial, this);
      this.game.events.off('rpg-touch-defense', this.definirDefesaPorToque, this);
      this.game.events.off('rpg-touch-pause', this.alternarPausa, this);
      this.game.events.off('rpg-touch-inventory', this.alternarInventario, this);
      this.game.events.off('rpg-renascer', this.renascer, this);
    });

    this.cameras.main.setBounds(0, 0, RPG_WORLD.width, RPG_WORLD.height);
    this.cameras.main.startFollow(this.jogador, true, 0.12, 0.12);
    this.cameras.main.resetFX();
    this.cameras.main.fadeIn(700, 43, 29, 46);
    this.atualizarMissao('Atravesse o reino encantado');
    this.mostrarAbertura();
  }

  criarMundo() {
    this.physics.world.setBounds(0, RPG_WORLD.andavelMin - 4, RPG_WORLD.width, RPG_WORLD.andavelMax - RPG_WORLD.andavelMin + 8);

    // Faixa de floresta
    this.add.rectangle(430, 90, 430, 180, COLORS.leafDark).setOrigin(0, 0).setDepth(-100);
    for (let x = 12; x < 430; x += 38) {
      const arvore = this.add.circle(x, 78 + (x % 3) * 8, 10, COLORS.leaf, 1).setStrokeStyle(2, COLORS.ink).setDepth(70);
      this.add.rectangle(x - 2, 78 + (x % 3) * 8, 4, 45, COLORS.wood).setDepth(arvore.depth - 1);
    }
    // Ruínas
    this.add.rectangle(430, 90, 390, 180, COLORS.dusk).setOrigin(0, 0).setDepth(-100);
    for (let x = 460; x < 820; x += 52) {
      this.add.rectangle(x, 82, 30, 64, COLORS.plum).setStrokeStyle(2, COLORS.ink).setDepth(82);
      this.add.rectangle(x, 82, 26, 5, COLORS.wood).setDepth(83);
    }
    // Castelo
    this.add.rectangle(820, 90, 380, 180, COLORS.ink).setOrigin(0, 0).setDepth(-100);
    for (let x = 830; x < 1200; x += 64) {
      this.add.rectangle(x, 74, 42, 74, COLORS.plum).setStrokeStyle(2, COLORS.ink).setDepth(74);
      this.add.triangle(x + 21, 66, 0, 12, 21, -5, 42, 12, COLORS.rose).setDepth(75);
    }
    this.add.rectangle(1150, 58, 76, 98, COLORS.ink).setStrokeStyle(2, COLORS.gold).setDepth(90);

    for (let i = 0; i < 45; i++) {
      const x = Phaser.Math.Between(0, RPG_WORLD.width);
      const y = Phaser.Math.Between(96, 160);
      const cor = x < 430 ? COLORS.leafLight : x < 820 ? COLORS.peach : COLORS.skyPale;
      const fada = this.add.circle(x, y, 1, cor).setDepth(400).setAlpha(0.65);
      this.tweens.add({ targets: fada, y: y - 16, alpha: 0.15, duration: Phaser.Math.Between(1800, 3400), yoyo: true, repeat: -1 });
    }
  }

  criarObstaculos() {
    this.obstaculos = [];
    RPG_OBSTACULOS.forEach((o) => {
      const z = this.add.zone(o.x + o.w / 2, o.y + o.h / 2, o.w, o.h);
      this.physics.add.existing(z, true);
      this.obstaculos.push(z);
    });
    this.physics.add.collider(this.jogador, this.obstaculos);
  }

  criarTesouros() {
    this.tesouros = TESOUROS.map((t) => {
      const caixote = this.add.rectangle(t.x, t.y, 16, 12, COLORS.wood).setStrokeStyle(2, COLORS.gold).setDepth(t.y);
      caixote.setData('dados', t);
      caixote.setInteractive();
      this.physics.add.existing(caixote, true);
      // Baús estáticos criados com physics.add.existing(..., true); não precisam setImmovable.
      this.physics.add.collider(this.jogador, caixote);
      caixote.on('pointerdown', () => this.abrirTesouro(t, caixote));
      return caixote;
    });
  }

  abrirTesouro(dados, caixote) {
    if (dados.aberto) return;
    if (Math.hypot(this.jogador.x - dados.x, this.jogador.y - dados.y) > 34) return;
    dados.aberto = true;
    caixote.setFillStyle(COLORS.gold);
    this.jogador.equipar(dados.tipo);
    this.mostrarAviso(dados.tipo === 'armadura' ? 'Armadura de guerreiro encontrada' : 'Espada poderosa encontrada');
    this.atualizarEstado();
  }

  mostrarAbertura() {
    const cx = GAME_WIDTH / 2;
    const veil = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, COLORS.ink).setOrigin(0, 0).setScrollFactor(0).setDepth(9000);
    const sub = this.add.text(cx, 62, 'Capítulo 2', { fontFamily: FONT_FAMILY, fontSize: '10px', color: PALETTE.peach }).setOrigin(0.5).setScrollFactor(0).setDepth(9010);
    const titulo = this.add.text(cx, 82, 'O Reino Encantado', { fontFamily: FONT_FAMILY, fontSize: '18px', color: PALETTE.cream }).setOrigin(0.5).setScrollFactor(0).setDepth(9010);
    this.tweens.add({ targets: [sub, titulo], alpha: 0, duration: 500, delay: 1400, onComplete: () => [sub, titulo].forEach((o) => o.destroy()) });
    this.tweens.add({ targets: veil, alpha: 0, duration: 1100, delay: 500, onComplete: () => { veil.destroy(); this.travado = false; this.mostrarAviso('Janaína foi capturada. Resgate-a no castelo!'); } });
  }

  mostrarAviso(texto) { this.game.events.emit('rpg-aviso', texto); }
  atualizarMissao(texto) { this.game.events.emit('rpg-missao', texto); }

  definirDefesaPorToque(ativo) {
    this.defesaPorToque = Boolean(ativo);
    this.jogador.defendendo = this.defesaPorToque;
  }

  atualizarEstado() {
    this.game.events.emit('rpg-state', {
      hp: this.jogador.hp, hpMax: this.jogador.hpMax, mp: this.jogador.mp, mpMax: this.jogador.mpMax,
      armadura: this.jogador.armadura, espada: this.jogador.espada,
    });
  }

  ataqueBasico() {
    if (this.travado || this.pausado || !this.jogador.vivo || this.time.now < this.ataqueAte) return;
    this.ataqueAte = this.time.now + 280;
    this.jogador.recover?.();
    const alvo = this.encontrarAlvo(30);
    if (alvo) {
      const dano = this.combate.atacar(this.jogador, alvo);
      this.efeitoAtaque(alvo.x, alvo.y, dano);
      if (!alvo.vivo) this.aoDerrotar(alvo);
    } else this.efeitoAtaque(this.jogador.x + (this.jogador.facing === 'left' ? -18 : 18), this.jogador.y - 8, null);
    this.atualizarEstado();
  }

  especial() {
    if (this.travado || this.pausado || !this.jogador.vivo) return;
    const alvo = this.encontrarAlvo(45);
    if (!alvo) { this.mostrarAviso('Nenhum inimigo ao alcance'); return; }
    const dano = this.combate.especial(this.jogador, alvo);
    if (dano !== null) {
      this.efeitoAtaque(alvo.x, alvo.y, dano, true);
      if (!alvo.vivo) this.aoDerrotar(alvo);
      this.atualizarEstado();
    } else this.mostrarAviso('Mana insuficiente');
  }

  encontrarAlvo(alcance) {
    let vencedor = null;
    let menor = alcance;
    this.enemies.forEach((e) => {
      if (!e.vivo) return;
      const d = Phaser.Math.Distance.Between(this.jogador.x, this.jogador.y, e.x, e.y);
      if (d < menor) { menor = d; vencedor = e; }
    });
    return vencedor;
  }

  efeitoAtaque(x, y, dano, especial = false) {
    const cor = especial ? COLORS.skyPale : COLORS.gold;
    const efeito = this.add.rectangle(x, y - 8, especial ? 22 : 14, especial ? 22 : 14, cor).setRotation(0.785).setDepth(600);
    this.tweens.add({ targets: efeito, alpha: 0, scale: 1.8, duration: 220, onComplete: () => efeito.destroy() });
    if (dano) {
      const texto = this.add.text(x, y - 24, String(dano), { fontFamily: FONT_FAMILY, fontSize: '8px', color: PALETTE.cream }).setOrigin(0.5).setDepth(700);
      this.tweens.add({ targets: texto, y: y - 34, alpha: 0, duration: 500, onComplete: () => texto.destroy() });
    }
  }

  aoDerrotar(alvo) {
    this.jogador.curar(alvo.stats.boss ? 40 : 4);
    this.jogador.recuperarMP(alvo.stats.boss ? 20 : 5);
    if (alvo.stats.boss) {
      this.chefeDerrotado = true;
      this.travado = true;
      this.jogador.mover({ x: 0, y: 0 });
      this.atualizarMissao('A prisão está aberta — encontre Janaína');
      this.tempoFinalizar = this.time.now + 2200;
    }
  }

  renascer() {
    if (this.jogador.vivo) return;

    this.jogador.vivo = true;
    this.jogador.hp = this.jogador.hpMax;
    this.jogador.mp = this.jogador.mpMax;
    this.jogador.invencivelAte = this.time.now + 1200;
    this.jogador.setPosition(42, 132).clearTint().setScale(1);
    this.jogador.body.reset(42, 132);
    this.jogador.mover({ x: 0, y: 0 });

    // Inimigos já derrotados permanecem derrotados após o renascimento.
    this.enemies.forEach((enemy) => enemy.renascer());
    this.travado = false;
    this.derrotaNotificada = false;
    this.mostrarAviso('Renasceu! HP e MP restaurados');
    this.atualizarEstado();
    this.game.events.emit('rpg-renasceu');
  }

  update(tempo) {
    if (this.chefeDerrotado && tempo >= this.tempoFinalizar) {
      this.chefeDerrotado = false;
      TransitionManager.ir(this, SCENES.CHAPTER2_END, { duracao: 1400 });
      return;
    }
    if (this.pausado) return;
    const ocupado = this.travado || !this.jogador.vivo;
    this.jogador.mover(ocupado ? { x: 0, y: 0 } : this.entrada.vetor());

    this.jogador.defendendo = this.defesaPorToque || Boolean(this.teclas?.defesa?.isDown || this.teclas?.defesaAlt?.isDown);
    const justDown = (tecla) => tecla ? Phaser.Input.Keyboard.JustDown(tecla) : false;
    if (justDown(this.teclas?.ataque) || justDown(this.teclas?.ataqueAlt)) this.ataqueBasico();
    if (justDown(this.teclas?.especial)) this.especial();
    if (justDown(this.teclas?.pausa)) this.alternarPausa();
    if (justDown(this.teclas?.inventario)) this.alternarInventario();
    if (!this.jogador.vivo && justDown(this.teclas?.renascer)) this.renascer();

    this.enemies.forEach((e) => e.atualizar(this.jogador, tempo));
    this.jogador.recuperarMP(0.08);
    this.atualizarEstado();

    const zona = this.jogador.x < ZONAS.floresta.fim ? ZONAS.floresta : this.jogador.x < ZONAS.ruinas.fim ? ZONAS.ruinas : ZONAS.castelo;
    this.atualizarMissao(`${zona.nome} — Atravesse o reino encantado`);

    if (!this.jogador.vivo) {
      this.travado = true;
      if (!this.derrotaNotificada) {
        this.derrotaNotificada = true;
        this.game.events.emit('rpg-derrota');
      }
    }
  }

  alternarPausa() {
    this.pausado = !this.pausado;
    this.defesaPorToque = false;
    this.jogador.defendendo = Boolean(this.teclas?.defesa?.isDown || this.teclas?.defesaAlt?.isDown);
    this.physics.world.isPaused = this.pausado;
    this.game.events.emit('rpg-pausa', this.pausado);
  }

  alternarInventario() { this.game.events.emit('rpg-inventario'); }
}

// Caxote já existe como objeto; esta função só evita uma colisão vazia em navegadores sem body.
function caxoteSegura(objeto) { return objeto; }
