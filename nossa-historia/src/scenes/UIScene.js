import Phaser from 'phaser';
import { SCENES, FONT_FAMILY, GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';
import { PALETTE, COLORS } from '../config/palette.js';
import VirtualJoystick from '../ui/VirtualJoystick.js';
import DialogueSystem from '../systems/DialogueSystem.js';
import ActionButton from '../ui/ActionButton.js';
import ProfileCard from '../ui/ProfileCard.js';
import GiftWindow from '../ui/GiftWindow.js';

/**
 * Interface sobreposta ao jogo (roda em paralelo ao capítulo).
 * Joystick virtual, botão de ação, dica de controles, caixa de diálogo e avisos.
 */
export default class UIScene extends Phaser.Scene {
  constructor() {
    super(SCENES.UI);
  }

  create() {
    this.joystick = new VirtualJoystick(this);

    // Conversas: o joystick fica desligado enquanto a caixa de diálogo está aberta
    this.fichaCard = new ProfileCard(this);
    this.dialogo = new DialogueSystem(this, { ficha: this.fichaCard });
    this.dialogo.on('inicio', () => {
      this.joystick.parar();
      this.joystick.habilitado = false;
    });
    this.dialogo.on('fim', () => {
      this.joystick.habilitado = true;
    });

    // Janela do presente (pulseira): também desliga o joystick enquanto está aberta
    this.presente = new GiftWindow(this);
    this.presente.on('abrir', () => {
      this.joystick.parar();
      this.joystick.habilitado = false;
    });
    this.presente.on('fechar', () => {
      this.joystick.habilitado = true;
    });

    // Botão "A": aparece só quando há algo para interagir (o jogo avisa com o evento 'alvo')
    this.botaoAcao = new ActionButton(this, GAME_WIDTH - 34, GAME_HEIGHT - 32);
    const aoMudarAlvo = (temAlvo, rotulo) => this.botaoAcao.definirVisivel(temAlvo, rotulo);
    this.game.events.on('alvo', aoMudarAlvo);
    this.events.once('shutdown', () => this.game.events.off('alvo', aoMudarAlvo));

    const toque = this.sys.game.device.input.touch;
    const dica = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT - 8, toque ? 'Arraste na tela para andar' : 'Use as setas ou WASD para andar', {
        fontFamily: FONT_FAMILY, fontSize: '8px', color: PALETTE.cream,
      })
      .setOrigin(0.5, 1)
      .setShadow(1, 1, PALETTE.ink, 0, false, true)
      .setAlpha(0);
    // Só aparece depois do cartão de abertura do capítulo
    this.tweens.add({ targets: dica, alpha: 1, delay: 2400, duration: 400 });
    this.tweens.add({ targets: dica, alpha: 0, delay: 7800, duration: 800 });

    this.criarInterfaceRPG();
    this.criarControlesRPG();
  }

  /** Plaquinha rápida no alto da tela, por exemplo "Lembrança guardada". */
  mostrarAviso(texto) {
    const t = this.add.text(0, 0, texto, { fontFamily: FONT_FAMILY, fontSize: '10px', color: PALETTE.cream }).setOrigin(0.5);
    const w = Math.ceil(t.width) + 24;
    const h = 18;
    const x = Math.round((GAME_WIDTH - w) / 2);
    const y = 4;
    t.setPosition(GAME_WIDTH / 2, y + h / 2);
    const g = this.add.graphics();
    g.fillStyle(COLORS.ink, 1).fillRect(x + 1, y, w - 2, h).fillRect(x, y + 1, w, h - 2);
    g.fillStyle(COLORS.cream, 1).fillRect(x + 2, y + 1, w - 4, h - 2).fillRect(x + 1, y + 2, w - 2, h - 4);
    g.fillStyle(COLORS.plum, 1).fillRect(x + 3, y + 2, w - 6, h - 4).fillRect(x + 2, y + 3, w - 4, h - 6);
    const caixa = this.add.container(0, -24, [g, t]).setDepth(30);
    this.tweens.add({
      targets: caixa, y: 0, duration: 220, ease: 'Back.easeOut', hold: 2200, yoyo: true,
      onComplete: () => caixa.destroy(),
    });
  }

  criarInterfaceRPG() {
    this.rpg = this.add.container(0, 0).setDepth(20);
    const fundo = this.add.graphics();
    fundo.fillStyle(COLORS.ink, 0.92).fillRect(4, 4, 92, 26).fillRect(GAME_WIDTH - 96, 4, 92, 14);
    this.rpg.add(fundo);

    this.rpgHp = this.add.graphics();
    this.rpgMp = this.add.graphics();
    this.rpgEquip = this.add.text(9, 24, '', { fontFamily: FONT_FAMILY, fontSize: '7px', color: PALETTE.cream });
    this.rpgMissao = this.add.text(GAME_WIDTH - 91, 7, '', { fontFamily: FONT_FAMILY, fontSize: '7px', color: PALETTE.cream, wordWrap: { width: 82 } });
    this.rpgChefe = this.add.graphics().setVisible(false);
    this.rpgChefeNome = this.add.text(GAME_WIDTH / 2, 38, 'GUARDIÃO DAS SOMBRAS', { fontFamily: FONT_FAMILY, fontSize: '8px', color: PALETTE.rose }).setOrigin(0.5).setVisible(false);
    this.rpg.add([this.rpgHp, this.rpgMp, this.rpgEquip, this.rpgMissao, this.rpgChefe, this.rpgChefeNome]);

    this.rpgAviso = null;
    this.game.events.on('rpg-state', this.desenharRPG, this);
    this.game.events.on('rpg-missao', (t) => this.rpgMissao.setText(t), this);
    this.game.events.on('rpg-aviso', (t) => this.mostrarAviso(t), this);
    this.game.events.on('rpg-pausa', (ativo) => this.mostrarPausa(ativo), this);
    this.game.events.on('rpg-inventario', () => this.mostrarInventario(), this);
    this.game.events.on('rpg-derrota', () => this.mostrarDerrota(), this);
    this.game.events.on('rpg-renasceu', () => { this.telaDerrota?.destroy(); this.telaDerrota = null; }, this);
    this.game.events.on('rpg-chefe', this.desenharChefe, this);
    this.events.once('shutdown', () => {
      ['rpg-state', 'rpg-missao', 'rpg-aviso', 'rpg-pausa', 'rpg-inventario', 'rpg-derrota', 'rpg-renasceu', 'rpg-chefe'].forEach((e) => this.game.events.off(e));
    });
  }

  criarControlesRPG() {
    this.toqueAtivo = this.sys.game.device.input.touch;
    this.controlesRPG = this.add.container(0, 0).setDepth(40).setVisible(false);
    this.alvosToqueRPG = [];

    const criarBotao = (x, y, texto, evento, { segurar = false, pequeno = false } = {}) => {
      const raio = pequeno ? 15 : 17;
      const fundo = this.add.circle(x, y, raio, COLORS.plum, 0.88).setStrokeStyle(2, COLORS.gold).setDepth(40);
      const rotulo = this.add.text(x, y, texto, {
        fontFamily: FONT_FAMILY,
        fontSize: pequeno ? '6px' : '7px',
        color: PALETTE.cream,
        align: 'center',
      }).setOrigin(0.5).setDepth(41);
      const alvo = this.add.zone(x, y, pequeno ? 40 : 42, pequeno ? 40 : 42).setDepth(42);
      const soltar = () => {
        fundo.setFillStyle(COLORS.plum, 0.88);
        if (segurar) this.game.events.emit(evento, false);
      };
      alvo.on('pointerdown', () => {
        fundo.setFillStyle(COLORS.gold, 1);
        this.game.events.emit(evento, segurar ? true : undefined);
      });
      alvo.on('pointerup', soltar);
      alvo.on('pointerout', soltar);
      alvo.on('pointerupoutside', soltar);
      this.controlesRPG.add([fundo, rotulo, alvo]);
      this.alvosToqueRPG.push(alvo);
    };

    criarBotao(209, 147, 'ATQ', 'acao');
    criarBotao(254, 147, 'ESP', 'rpg-touch-special');
    criarBotao(299, 147, 'DEF', 'rpg-touch-defense', { segurar: true });
    criarBotao(246, 99, 'II', 'rpg-touch-pause', { pequeno: true });
    criarBotao(292, 99, 'INV', 'rpg-touch-inventory', { pequeno: true });

    this.game.events.on('rpg-state', this.mostrarControlesRPG, this);
    this.events.once('shutdown', () => this.game.events.off('rpg-state', this.mostrarControlesRPG, this));
  }

  mostrarControlesRPG() {
    if (!this.toqueAtivo || this.controlesRPG.visible) return;
    this.controlesRPG.setVisible(true);
    this.alvosToqueRPG.forEach((alvo) => alvo.setInteractive());
  }

  desenharRPG(v) {
    this.mostrarControlesRPG();
    this.rpgHp.clear().fillStyle(COLORS.rose, 1).fillRect(9, 8, 82 * (v.hp / v.hpMax), 5);
    this.rpgHp.fillStyle(COLORS.cream, 1).fillRect(9, 8, 82, 1);
    this.rpgMp.clear().fillStyle(COLORS.skyPale, 1).fillRect(9, 16, 82 * (v.mp / v.mpMax), 5);
    this.rpgEquip.setText(`HP ${Math.ceil(v.hp)}/${v.hpMax}  MP ${Math.ceil(v.mp)}  ${v.espada ? 'ESPADA ' : ''}${v.armadura ? 'ARMADURA' : ''}`);
  }

  desenharChefe(v) {
    if (!v.visivel) {
      this.rpgChefe.setVisible(false);
      this.rpgChefeNome.setVisible(false);
      return;
    }
    this.rpgChefe.setVisible(true).clear();
    this.rpgChefeNome.setVisible(true);
    const x = GAME_WIDTH / 2 - 60;
    this.rpgChefe.fillStyle(COLORS.ink, 0.95).fillRect(x - 2, 48, 124, 8);
    this.rpgChefe.fillStyle(COLORS.rose, 1).fillRect(x, 50, 120 * (v.hp / v.hpMax), 4);
  }

  mostrarPausa(ativo) {
    if (!ativo) { this.telaPausa?.destroy(); this.telaPausa = null; return; }
    if (this.telaPausa) return;
    this.telaPausa = this.add.container(GAME_WIDTH / 2, GAME_HEIGHT / 2).setDepth(100);
    const fundo = this.add.rectangle(0, 0, 154, this.toqueAtivo ? 70 : 56, COLORS.ink, 0.96).setStrokeStyle(2, COLORS.gold);
    const texto = this.add.text(0, -18, 'PAUSADO', { fontFamily: FONT_FAMILY, fontSize: '16px', color: PALETTE.cream }).setOrigin(0.5);
    const dica = this.add.text(0, 2, this.toqueAtivo ? 'Toque para continuar' : 'Pressione P para continuar', { fontFamily: FONT_FAMILY, fontSize: '8px', color: PALETTE.peach }).setOrigin(0.5);
    const itens = [fundo, texto, dica];
    if (this.toqueAtivo) {
      const botao = this.add.text(0, 23, 'CONTINUAR', {
        fontFamily: FONT_FAMILY, fontSize: '9px', color: PALETTE.ink, backgroundColor: PALETTE.gold,
        padding: { x: 10, y: 3 },
      }).setOrigin(0.5).setInteractive({ useHandCursor: true });
      botao.on('pointerdown', () => this.game.events.emit('rpg-touch-pause'));
      itens.push(botao);
    }
    this.telaPausa.add(itens);
  }

  mostrarInventario() {
    if (this.telaInventario) { this.telaInventario.destroy(); this.telaInventario = null; return; }
    this.telaInventario = this.add.container(GAME_WIDTH / 2, GAME_HEIGHT / 2).setDepth(100);
    const fundo = this.add.rectangle(0, 0, 174, this.toqueAtivo ? 76 : 70, COLORS.ink, 0.96).setStrokeStyle(2, COLORS.skyPale);
    const texto = this.add.text(0, -20, 'INVENTÁRIO', { fontFamily: FONT_FAMILY, fontSize: '12px', color: PALETTE.gold }).setOrigin(0.5);
    const dica = this.add.text(0, 0, 'Espada · Armadura · Pulseira', { fontFamily: FONT_FAMILY, fontSize: '8px', color: PALETTE.cream }).setOrigin(0.5);
    const itens = [fundo, texto, dica];
    if (this.toqueAtivo) {
      const botao = this.add.text(0, 25, 'FECHAR', {
        fontFamily: FONT_FAMILY, fontSize: '9px', color: PALETTE.ink, backgroundColor: PALETTE.skyPale,
        padding: { x: 12, y: 3 },
      }).setOrigin(0.5).setInteractive({ useHandCursor: true });
      botao.on('pointerdown', () => this.game.events.emit('rpg-touch-inventory'));
      itens.push(botao);
    }
    this.telaInventario.add(itens);
  }

  mostrarDerrota() {
    if (this.telaDerrota) return;
    this.telaDerrota = this.add.container(GAME_WIDTH / 2, GAME_HEIGHT / 2).setDepth(100);
    const fundo = this.add.rectangle(0, 0, 170, 56, COLORS.ink, 0.96).setStrokeStyle(2, COLORS.rose);
    const texto = this.add.text(0, -8, 'DERROTA', { fontFamily: FONT_FAMILY, fontSize: '16px', color: PALETTE.rose }).setOrigin(0.5);
    const dica = this.add.text(0, 8, 'Seu caminho termina aqui...', { fontFamily: FONT_FAMILY, fontSize: '7px', color: PALETTE.cream }).setOrigin(0.5);
    const botao = this.add.text(0, 20, 'RENASCER', { fontFamily: FONT_FAMILY, fontSize: '10px', color: PALETTE.ink, backgroundColor: PALETTE.gold, padding: { x: 10, y: 3 } })
      .setOrigin(0.5)
      .setInteractive(new Phaser.Geom.Rectangle(-10, -8, 80, 28), Phaser.Geom.Rectangle.Contains);
    botao.on('pointerdown', () => this.game.events.emit('rpg-renascer'));
    this.telaDerrota.add([fundo, texto, dica, botao]);
  }
}
