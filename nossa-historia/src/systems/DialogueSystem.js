import Phaser from 'phaser';
import { PALETTE } from '../config/palette.js';
import { CHARACTERS } from '../data/characters.js';
import { DIALOGOS } from '../data/dialogues.js';
import { FICHAS } from '../data/profiles.js';
import DialogueBox from '../ui/DialogueBox.js';
import DialogueRunner from './DialogueRunner.js';
import GameState from './GameState.js';

/**
 * Conduz as conversas: toque, Espaço ou Enter avançam; setas escolhem respostas.
 * Uma fala pode ser uma "ficha" ({ ficha: 'girl' }), mostrada pelo ProfileCard.
 * Eventos: 'inicio' e 'fim' (o jogo trava a movimentação enquanto `ativo`).
 */
export default class DialogueSystem extends Phaser.Events.EventEmitter {
  constructor(scene, { ficha } = {}) {
    super();
    this.scene = scene;
    this.ficha = ficha;
    this.ativo = false;
    this.modo = 'fala'; // 'fala' ou 'ficha'
    this.liberadoEm = 0;
    this.runner = new DialogueRunner(DIALOGOS, GameState);
    this.caixa = new DialogueBox(scene);
    this.caixa.aoEscolher = (i) => this.escolher(i);

    if (import.meta.env.DEV) {
      DialogueRunner.validar(DIALOGOS, CHARACTERS, FICHAS).forEach((p) => console.warn('[diálogos]', p));
    }

    scene.input.on('pointerdown', () => {
      if (this.ativo && !this.caixa.temOpcoes) this.confirmar();
    });
    const teclado = scene.input.keyboard;
    ['SPACE', 'ENTER'].forEach((k) => teclado?.on(`keydown-${k}`, (e) => this.tecla(e, () => this.confirmar())));
    ['UP', 'W'].forEach((k) => teclado?.on(`keydown-${k}`, (e) => this.tecla(e, () => this.caixa.moverSelecao(-1))));
    ['DOWN', 'S'].forEach((k) => teclado?.on(`keydown-${k}`, (e) => this.tecla(e, () => this.caixa.moverSelecao(1))));
  }

  iniciar(id, { aoTerminar } = {}) {
    this.aoTerminar = aoTerminar;
    this.ativo = true;
    this.liberadoEm = this.scene.time.now + 300; // evita pular a primeira fala sem querer
    this.emit('inicio');
    this.mostrar(this.runner.iniciar(id));
  }

  tecla(evento, acao) {
    if (this.ativo && !evento.repeat) acao();
  }

  confirmar() {
    if (this.scene.time.now < this.liberadoEm) return;
    this.liberadoEm = this.scene.time.now + 120;
    if (this.modo === 'ficha') {
      if (this.ficha.revelando) this.ficha.completar();
      else this.ficha.fechar(() => this.mostrar(this.runner.avancar()));
      return;
    }
    if (this.caixa.digitando) this.caixa.completar();
    else if (this.caixa.temOpcoes) this.escolher(this.caixa.indice);
    else this.mostrar(this.runner.avancar());
  }

  escolher(indice) {
    this.liberadoEm = this.scene.time.now + 120;
    this.mostrar(this.runner.escolher(indice));
  }

  mostrar(no) {
    if (!no) {
      this.terminar();
      return;
    }
    if (no.ficha) { // a caixa sai e a ficha do personagem aparece
      this.modo = 'ficha';
      this.caixa.esconder();
      this.ficha.mostrar(no.ficha);
      return;
    }
    this.modo = 'fala';
    const personagem = CHARACTERS[no.quem];
    this.caixa.mostrar({
      nome: personagem?.nome ?? '',
      cor: personagem ? PALETTE[personagem.corFala] : undefined,
      texto: this.preencher(no.texto),
      opcoes: no.opcoes?.map((o) => this.preencher(o.texto)),
      provisorio: this.runner.provisorio,
      retrato: personagem ? `retrato-${no.quem}-${no.expressao ?? 'neutro'}` : undefined,
    });
  }

  terminar() {
    this.caixa.esconder();
    this.ativo = false;
    this.emit('fim');
    this.aoTerminar?.();
  }

  // {boy} e {girl} viram os nomes dos personagens
  preencher(texto = '') {
    return texto.replace(/\{(\w+)\}/g, (m, id) => CHARACTERS[id]?.nome ?? m);
  }
}
