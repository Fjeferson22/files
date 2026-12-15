import { FONT_FAMILY } from '../config/constants.js';
import { PALETTE, COLORS } from '../config/palette.js';

const CAIXA = { x: 8, y: 20, w: 304 }; // no alto da tela, para não cobrir os personagens
const MARGEM = 10;
const FONTE = 12;
const LINHA_OPCAO = 15;
const RETRATO = 40; // lado do retrato
const VELOCIDADE = 24; // milissegundos por letra
const PAUSAS = { ',': 130, '.': 230, '!': 230, '?': 230, ':': 150, '…': 200 };

/**
 * Caixa de diálogo em pixel art: retrato de quem fala, nome, texto que aparece letra por letra,
 * indicador de "continuar" e opções de resposta dentro da própria caixa.
 */
export default class DialogueBox {
  constructor(scene) {
    this.scene = scene;
    this.aoEscolher = null;
    this.digitando = false;
    this.temOpcoes = false;
    this.temRetrato = false;
    this.indice = 0;
    this.opcoes = [];
    this.timer = null;
    this.saida = null;
    this.textoX = CAIXA.x + MARGEM;

    const estilo = { fontFamily: FONT_FAMILY, fontSize: `${FONTE}px`, color: PALETTE.cream };
    this.raiz = scene.add.container(0, 0).setDepth(20).setVisible(false);
    this.fundo = scene.add.graphics();
    this.retrato = scene.add.image(0, 0, 'retrato-boy-neutro').setOrigin(0, 0).setVisible(false);
    this.nome = scene.add.text(this.textoX, CAIXA.y + 6, '', { ...estilo, fontStyle: '600' });
    this.aviso = scene.add
      .text(CAIXA.x + CAIXA.w - MARGEM, CAIXA.y + 8, 'provisório', { ...estilo, fontSize: '8px', color: PALETTE.peach })
      .setOrigin(1, 0);
    this.corpo = scene.add.text(this.textoX, CAIXA.y + 20, '', {
      ...estilo, lineSpacing: 3, wordWrap: { width: CAIXA.w - 2 * MARGEM },
    });
    this.seta = scene.add.graphics();
    this.marcador = scene.add.graphics();
    this.raiz.add([this.fundo, this.retrato, this.nome, this.aviso, this.corpo, this.seta, this.marcador]);

    scene.tweens.add({ targets: this.seta, alpha: 0.2, duration: 450, yoyo: true, repeat: -1 });
  }

  /** Mostra uma fala: { nome, cor, texto, opcoes: [texto…], provisorio, retrato: chave da textura }. */
  mostrar({ nome, cor, texto, opcoes = [], provisorio, retrato }) {
    if (this.saida) { // uma conversa nova interrompe a saída da anterior
      this.saida.remove();
      this.saida = null;
      this.raiz.setAlpha(1).setY(0);
    }
    this.limparOpcoes();

    const recuo = retrato ? RETRATO + 8 : 0; // espaço do retrato, à esquerda
    this.textoX = CAIXA.x + MARGEM + recuo;
    this.temRetrato = Boolean(retrato);
    if (retrato) this.retrato.setTexture(retrato).setPosition(CAIXA.x + 8, CAIXA.y + 8).setVisible(true);
    else this.retrato.setVisible(false);

    this.nome.setText(nome).setColor(cor ?? PALETTE.gold).setX(this.textoX);
    const cab = nome ? 20 : 8; // narração não tem linha de nome
    this.corpo.setPosition(this.textoX, CAIXA.y + cab).setWordWrapWidth(CAIXA.w - 2 * MARGEM - recuo);
    this.aviso.setVisible(Boolean(provisorio));
    this.seta.setVisible(false);
    this.marcador.clear();

    // Quebra as linhas antes de digitar, para as palavras não "pularem" de linha no meio
    this.quebrado = this.corpo.getWrappedText(texto).join('\n');
    this.corpo.setText(this.quebrado);
    const alturaCorpo = this.corpo.height;
    this.corpo.setText('');

    this.textosOpcoes = opcoes;
    this.yOpcoes = CAIXA.y + cab + alturaCorpo + 4;
    const conteudo = cab + alturaCorpo + (opcoes.length ? 4 + opcoes.length * LINHA_OPCAO : 0) + 8;
    this.alturaCaixa = Math.max(conteudo, retrato ? RETRATO + 16 : 0);
    this.desenharFundo(this.alturaCaixa);

    if (!this.raiz.visible) {
      this.raiz.setVisible(true).setAlpha(0).setY(-8);
      this.scene.tweens.add({ targets: this.raiz, alpha: 1, y: 0, duration: 160, ease: 'Sine.easeOut' });
    }
    this.digitando = true;
    this.indiceLetra = 0;
    this.proximaLetra();
  }

  proximaLetra() {
    this.indiceLetra++;
    this.corpo.setText(this.quebrado.slice(0, this.indiceLetra));
    if (this.indiceLetra >= this.quebrado.length) {
      this.terminouDeDigitar();
      return;
    }
    const letra = this.quebrado[this.indiceLetra - 1];
    this.timer = this.scene.time.delayedCall(VELOCIDADE + (PAUSAS[letra] ?? 0), this.proximaLetra, [], this);
  }

  /** Mostra o texto inteiro de uma vez (toque durante a digitação). */
  completar() {
    this.timer?.remove();
    this.corpo.setText(this.quebrado);
    this.terminouDeDigitar();
  }

  terminouDeDigitar() {
    this.digitando = false;
    if (this.textosOpcoes.length) this.mostrarOpcoes();
    else this.desenharSeta();
  }

  mostrarOpcoes() {
    this.opcoes = this.textosOpcoes.map((texto, i) => {
      const item = this.scene.add
        .text(this.textoX + 10, this.yOpcoes + i * LINHA_OPCAO, texto, {
          fontFamily: FONT_FAMILY, fontSize: `${FONTE}px`, color: PALETTE.cream,
        })
        .setPadding(2, 1)
        .setInteractive({ useHandCursor: true });
      item.on('pointerover', () => this.selecionar(i));
      item.on('pointerdown', () => {
        this.selecionar(i);
        this.aoEscolher?.(i);
      });
      this.raiz.add(item);
      return item;
    });
    this.temOpcoes = true;
    this.selecionar(0);
  }

  selecionar(i) {
    this.indice = i;
    this.opcoes.forEach((item, k) => item.setColor(k === i ? PALETTE.gold : PALETTE.cream));
    const x = this.textoX;
    const y = this.yOpcoes + i * LINHA_OPCAO + 4;
    this.marcador.clear().fillStyle(COLORS.gold, 1);
    [[0, 0, 5], [1, 1, 3], [2, 2, 1]].forEach(([dx, dy, h]) => this.marcador.fillRect(x + dx, y + dy, 1, h));
  }

  moverSelecao(passo) {
    if (!this.temOpcoes) return;
    this.selecionar((this.indice + passo + this.opcoes.length) % this.opcoes.length);
  }

  limparOpcoes() {
    this.opcoes.forEach((item) => item.destroy());
    this.opcoes = [];
    this.temOpcoes = false;
    this.marcador.clear();
  }

  esconder() {
    this.timer?.remove();
    this.limparOpcoes();
    this.digitando = false;
    this.seta.setVisible(false);
    this.saida = this.scene.tweens.add({
      targets: this.raiz, alpha: 0, y: -8, duration: 140,
      onComplete: () => this.raiz.setVisible(false),
    });
  }

  // Moldura em pixel art: contorno escuro, filete creme e miolo ameixa, com cantos cortados
  desenharFundo(h) {
    const { x, y, w } = CAIXA;
    const g = this.fundo.clear();
    g.fillStyle(COLORS.ink, 1).fillRect(x + 1, y, w - 2, h).fillRect(x, y + 1, w, h - 2);
    g.fillStyle(COLORS.cream, 1).fillRect(x + 2, y + 1, w - 4, h - 2).fillRect(x + 1, y + 2, w - 2, h - 4);
    g.fillStyle(COLORS.plum, 1).fillRect(x + 3, y + 2, w - 6, h - 4).fillRect(x + 2, y + 3, w - 4, h - 6);
    if (this.temRetrato) { // moldura do retrato
      g.fillStyle(COLORS.ink, 1).fillRect(x + 7, y + 7, RETRATO + 2, RETRATO + 2);
      g.fillStyle(COLORS.dusk, 1).fillRect(x + 8, y + 8, RETRATO, RETRATO);
    }
  }

  desenharSeta() {
    const cx = CAIXA.x + CAIXA.w - 16;
    const cy = CAIXA.y + this.alturaCaixa - 12;
    this.seta.clear().fillStyle(COLORS.gold, 1);
    for (let i = 0; i < 3; i++) this.seta.fillRect(cx + i, cy + i, 7 - 2 * i, 1);
    this.seta.setVisible(true);
  }
}
