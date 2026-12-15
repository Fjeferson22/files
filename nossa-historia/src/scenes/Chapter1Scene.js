import Phaser from 'phaser';
import { SCENES, FONT_FAMILY, GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';
import { PALETTE, COLORS } from '../config/palette.js';
import { WORLD, LINHAS, CASAS, ARVORES, CERCAS, POSTES, OBJETOS, MARCADORES, COLISOES, INTERACOES, OBJETO_ESPECIAL } from '../data/chapter1Map.js';
import InputManager from '../systems/InputManager.js';
import InteractionSystem, { escolherRegra } from '../systems/InteractionSystem.js';
import GameState from '../systems/GameState.js';
import TransitionManager from '../systems/TransitionManager.js';
import { HOUSE_VARIANTS } from '../art/sceneryArt.js';
import Player from '../entities/Player.js';
import Npc from '../entities/Npc.js';

const SOMBRA_PLANTA = { tree: 4.5, treeSmall: 3, bush: 2.5 };
const COM_SOMBRA = ['bike', 'ball', 'mailbox'];

/**
 * Capítulo 1 — a rua do bairro.
 * Etapas C–F: cenário, movimentação, conversas e interações com objetos.
 * Transições e o encerramento da fase entram na próxima etapa.
 */
export default class Chapter1Scene extends Phaser.Scene {
  constructor() {
    super(SCENES.CHAPTER1);
  }

  create() {
    const cam = this.cameras.main;
    cam.setBounds(0, 0, WORLD.width, WORLD.height);
    cam.scrollX = 0;
    GameState.limpar(); // cada vez que o capítulo começa, as escolhas recomeçam do zero
    this.travado = true; // o jogo fica parado durante o cartão de abertura
    this.fimIniciado = false;
    this.encontroIniciado = false;

    this.criarFundo();
    this.criarChao();
    this.criarRua();
    this.criarPersonagens();
    this.criarInteracoes();
    this.criarColisoes();
    this.criarIluminacao();
    this.configurarCamera();
    this.criarBotaoVoltar();

    // Interface (joystick) roda em paralelo e é encerrada junto com o capítulo
    this.scene.launch(SCENES.UI);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.scene.stop(SCENES.UI));
    this.entrada = new InputManager(this, () => this.scene.get(SCENES.UI)?.joystick?.vector);

    this.mostrarAbertura();
  }

  // ----- camadas distantes (acompanham a câmera em velocidades diferentes) -----
  criarFundo() {
    this.add.image(0, 0, 'sky').setOrigin(0, 0).setScrollFactor(0).setDepth(-100);

    [[28, 14, 0], [150, 26, 1800], [246, 10, 3600]].forEach(([x, y, atraso]) => {
      const nuvem = this.add.image(x, y, 'cloud').setScrollFactor(0.05).setDepth(-95);
      this.tweens.add({
        targets: nuvem, x: x + 36, duration: 16000, delay: atraso,
        yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
      });
    });

    this.colinas = this.add.tileSprite(0, 34, GAME_WIDTH, 44, 'hills').setOrigin(0, 0).setScrollFactor(0).setDepth(-90);
    this.copas = this.add.tileSprite(0, 56, GAME_WIDTH, 48, 'midTrees').setOrigin(0, 0).setScrollFactor(0).setDepth(-80);
  }

  criarChao() {
    const faixa = (y, h, chave) =>
      this.add.tileSprite(0, y, WORLD.width, h, chave).setOrigin(0, 0).setDepth(-50);
    faixa(LINHAS.gramaTopo, LINHAS.casaBase - LINHAS.gramaTopo, 'grass');
    faixa(LINHAS.casaBase, LINHAS.calcadaBase - LINHAS.casaBase, 'sidewalk');
    faixa(LINHAS.calcadaBase, 3, 'curb');
    faixa(LINHAS.ruaTopo, LINHAS.ruaBase - LINHAS.ruaTopo, 'asphalt');
    faixa(LINHAS.ruaBase, WORLD.height - LINHAS.ruaBase, 'grass');
  }

  // ----- casas, plantas, cercas, postes e enfeites (ordenados pela profundidade = y) -----
  criarRua() {
    const base = LINHAS.casaBase;

    CASAS.forEach(({ x, v }) => {
      this.add.image(x, base, `house${v}`).setOrigin(0, 1).setDepth(base);
      if (HOUSE_VARIANTS[v].lit) [16, 56].forEach((dx) => this.brilho(x + dx, base - 29, 'glowSmall', 0.6));
    });

    ARVORES.forEach(({ x, tipo, y = 106, pipa }) => {
      this.add.image(x, y - 1, 'shadow').setScale(SOMBRA_PLANTA[tipo], 1).setDepth(y - 1);
      this.add.image(x, y, tipo).setOrigin(0.5, 1).setDepth(y);
      if (pipa) this.add.image(x + pipa.dx, y - 64 + pipa.dy, 'kite').setOrigin(0.5, 0).setDepth(y + 1);
    });

    CERCAS.forEach(({ x, w }) => this.add.tileSprite(x, 106, w, 14, 'fence').setOrigin(0, 1).setDepth(106));

    POSTES.forEach((x) => {
      this.add.image(x, 126, 'lamp').setOrigin(0.5, 1).setDepth(126);
      this.brilho(x, 126 - 42 + 5, 'glow', 0.7);
    });

    OBJETOS.forEach(({ tipo, x, y }) => {
      if (tipo === 'hopscotch') {
        this.add.image(x, y, tipo).setOrigin(0, 0).setDepth(2); // desenhada no chão
        return;
      }
      const img = this.add.image(x, y, tipo).setOrigin(0.5, 1).setDepth(y);
      const sombra = COM_SOMBRA.includes(tipo)
        ? this.add.image(x, y - 1, 'shadow').setScale(img.width / 10, 1).setDepth(y - 1)
        : null;
      if (tipo === 'ball') {
        this.bola = img;
        this.bolaSombra = sombra;
        this.bolaPe = { x, y }; // posição no chão (a imagem sobe e desce nos quiques)
      }
    });
    this.criarLembranca();
  }

  criarPersonagens() {
    // Posições provisórias (ver data/chapter1Map.js)
    this.menino = new Player(this, MARCADORES.menino.x, MARCADORES.menino.y).enablePhysics().face('right');
    this.menino.body.setCollideWorldBounds(true);
    this.menina = new Npc(this, MARCADORES.menina.x, MARCADORES.menina.y).enablePhysics().face('left');
    this.menina.body.setImmovable(true);
  }

  // Os pés só andam pela calçada e pela rua, e esbarram em postes, caixas de correio, bicicleta e na menina.
  criarColisoes() {
    const { andavelMin, andavelMax } = LINHAS;
    this.physics.world.setBounds(0, andavelMin - 3, WORLD.width, andavelMax - andavelMin + 3);

    const obstaculos = COLISOES.map(({ x, y, w, h }) => {
      const zona = this.add.zone(x + w / 2, y + h / 2, w, h);
      this.physics.add.existing(zona, true);
      return zona;
    });
    this.physics.add.collider(this.menino, [...obstaculos, this.menina]);

    // Para ver as caixas de colisão: abra o jogo com #debug no endereço
    if (window.location.hash.includes('debug')) this.physics.world.createDebugGraphic();
  }

  // ----- interações -----
  criarInteracoes() {
    const refs = { menina: this.menina, bola: this.bolaPe };
    const alvos = INTERACOES.map((i) => ({ ...i, ativo: true, pos: i.ref ? refs[i.ref] : { x: i.x, y: i.y } }));
    this.interacao = new InteractionSystem(this, alvos, (alvo) => this.interagir(alvo));
  }

  interagir(alvo) {
    const regra = escolherRegra(alvo, GameState);
    if (!regra) return;
    if (regra.acao === 'chutar') {
      this.chutarBola();
      return;
    }
    if (regra.acao === 'abrirPresente') {
      this.abrirPresente(alvo);
      return;
    }
    const dialogo = this.scene.get(SCENES.UI)?.dialogo;
    if (!dialogo || dialogo.ativo || !regra.dialogo) return;
    this.virarPara(alvo.pos);
    if (alvo.ref === 'menina') this.menina.face(alvo.pos.x > this.menino.x ? 'left' : 'right');
    dialogo.iniciar(regra.dialogo, { aoTerminar: () => this.aoTerminarDialogo(regra) });
  }

  aoTerminarDialogo(regra) {
    this.interacao.recargaAte = this.time.now + 500;
    if (regra.fim) this.encerrarFase(); // a cena final com a Janaína fecha a fase
  }

  // Encontro com a Janaína: a cena de apresentação começa sozinha na primeira aproximação
  iniciarEncontro(dialogo) {
    this.encontroIniciado = true;
    this.menino.mover({ x: 0, y: 0 });
    const paraDireita = this.menina.x > this.menino.x;
    this.menino.face(paraDireita ? 'right' : 'left');
    this.menina.face(paraDireita ? 'left' : 'right');
    dialogo.iniciar('encontro', { aoTerminar: () => { this.interacao.recargaAte = this.time.now + 500; } });
  }

  // "Abrir presente": abre a janela especial; ao fechá-la, o jogo continua
  abrirPresente(alvo) {
    const ui = this.scene.get(SCENES.UI);
    if (!ui?.presente || ui.presente.aberto) return;
    this.virarPara(alvo.pos);
    alvo.ativo = false;
    ui.presente.abrir({ aoFechar: () => this.aoFecharPresente(ui) });
  }

  aoFecharPresente(ui) {
    this.interacao.recargaAte = this.time.now + 500;
    GameState.definir({ presenteAberto: true, lembranca1: true });
    this.esconderPresente();
    ui.mostrarAviso('Pulseira de Pedrinhas guardada');
    this.time.delayedCall(900, () => ui.dialogo.iniciar('presenteAberto'));
  }

  virarPara(pos) {
    const dx = pos.x - this.menino.x;
    const dy = pos.y - this.menino.y;
    this.menino.face(Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
  }

  // A bola rola para longe do menino, com dois quiques que vão diminuindo
  chutarBola() {
    if (this.chutando) return;
    this.chutando = true;
    const pe = this.bolaPe;
    const ini = { x: pe.x, y: pe.y };
    const dx = ini.x - this.menino.x;
    const dy = ini.y - this.menino.y;
    const n = Math.hypot(dx, dy) || 1;
    const fim = {
      x: Phaser.Math.Clamp(ini.x + (dx / n) * 46, 10, WORLD.width - 10),
      y: Phaser.Math.Clamp(ini.y + (dy / n) * 22, LINHAS.andavelMin, LINHAS.andavelMax - 2),
    };
    this.virarPara(ini);
    this.tweens.addCounter({
      from: 0, to: 1, duration: 650,
      onUpdate: (tw) => {
        const t = tw.getValue();
        const p = 1 - (1 - t) ** 2; // desacelera ao rolar
        pe.x = ini.x + (fim.x - ini.x) * p;
        pe.y = ini.y + (fim.y - ini.y) * p;
        const salto = 11 * Math.abs(Math.sin(Math.PI * 2 * t)) * (1 - t);
        this.bola.setPosition(pe.x, pe.y - salto).setDepth(pe.y);
        this.bolaSombra.setPosition(pe.x, pe.y - 1).setDepth(pe.y - 1);
      },
      onComplete: () => { this.chutando = false; },
    });
  }

  // ----- objeto especial (marcador provisório) -----
  criarLembranca() {
    const { x, y } = OBJETO_ESPECIAL;
    this.lembrancaSombra = this.add.image(x, y - 1, 'shadow').setScale(1.7, 1).setDepth(y - 1);
    this.lembranca = this.add.image(x, y, 'presente').setOrigin(0.5, 1).setDepth(y);
    this.lembrancaBrilho = this.brilho(x, y - 8, 'glowSmall', 0.5);
    this.pulsar = this.tweens.add({
      targets: this.lembrancaBrilho, alpha: 0.9, scale: 1.25, duration: 900,
      yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    });
  }

  // O presente sai do chão num clarão de faíscas (depois que a janela é fechada)
  esconderPresente() {
    this.pulsar?.stop();
    const { x, y } = OBJETO_ESPECIAL;
    this.tweens.add({ targets: [this.lembranca, this.lembrancaBrilho], y: '-=16', alpha: 0, duration: 800, ease: 'Sine.easeOut' });
    this.tweens.add({ targets: this.lembrancaSombra, alpha: 0, duration: 400 });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const faisca = this.add.rectangle(x, y - 8, 1, 1, i % 2 ? COLORS.gold : COLORS.snow).setDepth(5200);
      this.tweens.add({
        targets: faisca, x: x + Math.cos(a) * 22, y: y - 8 + Math.sin(a) * 16, alpha: 0,
        duration: 700, ease: 'Sine.easeOut', onComplete: () => faisca.destroy(),
      });
    }
  }

  // ----- abertura e encerramento da fase -----
  // Cartão com o nome do capítulo; some devagar revelando a rua
  mostrarAbertura() {
    const cx = GAME_WIDTH / 2;
    const fixo = (obj) => obj.setScrollFactor(0).setDepth(9500).setAlpha(0);
    const veu = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, COLORS.ink).setOrigin(0, 0).setScrollFactor(0).setDepth(9500);
    const sub = fixo(this.add.text(cx, 78, 'Capítulo 1', { fontFamily: FONT_FAMILY, fontSize: '10px', color: PALETTE.peach }).setOrigin(0.5));
    const titulo = fixo(this.add.text(cx, 100, 'O Primeiro Capítulo', { fontFamily: FONT_FAMILY, fontSize: '20px', color: PALETTE.cream }).setOrigin(0.5));

    this.tweens.add({ targets: [sub, titulo], alpha: 1, duration: 500, hold: 1100, yoyo: true, ease: 'Sine.easeInOut' });
    this.tweens.add({
      targets: veu, alpha: 0, duration: 700, delay: 1700, ease: 'Sine.easeInOut',
      onComplete: () => {
        veu.destroy();
        sub.destroy();
        titulo.destroy();
        this.travado = false;
        this.scene.get(SCENES.UI)?.dialogo?.iniciar('inicio');
      },
    });
  }

  // A lembrança foi guardada: a tela escurece devagar e começa o encerramento
  encerrarFase() {
    if (this.fimIniciado) return;
    this.fimIniciado = true;
    this.travado = true;
    this.menino.mover({ x: 0, y: 0 });
    GameState.definir({ capitulo1Concluido: true, iniciarFase2: true });
    TransitionManager.ir(this, SCENES.CHAPTER2, { duracao: 1800 });
  }

  // ----- iluminação suave: tom quente, brilhos, bordas escuras e partículas -----
  criarIluminacao() {
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, COLORS.peach, 0.3)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(6000).setBlendMode(Phaser.BlendModes.MULTIPLY);
    this.add.image(0, 0, 'vignette').setOrigin(0, 0).setScrollFactor(0).setDepth(7000).setAlpha(0.5);

    for (let i = 0; i < 14; i++) {
      const x = Phaser.Math.Between(0, 1100);
      const y = Phaser.Math.Between(20, 150);
      const p = this.add.rectangle(x, y, 1, 1, COLORS.snow).setScrollFactor(0.8).setDepth(5500).setAlpha(0.7);
      this.tweens.add({
        targets: p, x: x + Phaser.Math.Between(-20, 20), y: y + Phaser.Math.Between(-10, 10), alpha: 0.15,
        duration: Phaser.Math.Between(2500, 5000), yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
      });
    }
  }

  brilho(x, y, chave, alfa) {
    return this.add.image(x, y, chave).setBlendMode(Phaser.BlendModes.ADD).setDepth(5000).setAlpha(alfa);
  }

  // ----- câmera: acompanha o menino com suavidade -----
  configurarCamera() {
    const cam = this.cameras.main;
    cam.centerOn(this.menino.x, this.menino.y);
    cam.startFollow(this.menino, true, 0.1, 0.1);
  }

  // Atalho só de desenvolvimento (npm run dev); some na versão publicada
  criarBotaoVoltar() {
    if (!import.meta.env.DEV) return;
    this.add
      .text(6, 2, '< voltar', { fontFamily: FONT_FAMILY, fontSize: '10px', color: PALETTE.cream })
      .setPadding(2).setScrollFactor(0).setDepth(9000)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => TransitionManager.ir(this, SCENES.TITLE));
  }

  update(tempo) {
    const cam = this.cameras.main;
    const ui = this.scene.get(SCENES.UI);
    const ocupado = Boolean(ui?.dialogo?.ativo || ui?.presente?.aberto);

    // Durante conversas e na janela do presente o menino fica parado
    const parado = ocupado || this.travado;
    this.menino.mover(parado ? { x: 0, y: 0 } : this.entrada.vetor());
    this.interacao.atualizar({ x: this.menino.x, y: this.menino.y }, parado, tempo);

    // Primeira aproximação da Janaína: começa a cena de apresentação
    if (!parado && !this.encontroIniciado && ui?.dialogo) {
      const perto = Phaser.Math.Distance.Between(this.menino.x, this.menino.y, this.menina.x, this.menina.y) < 70;
      if (perto) this.iniciarEncontro(ui.dialogo);
    }

    this.colinas.tilePositionX = Math.floor(cam.scrollX * 0.2);
    this.copas.tilePositionX = Math.floor(cam.scrollX * 0.5);
  }
}
