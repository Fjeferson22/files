import { FONT_FAMILY } from '../config/constants.js';
import { PALETTE } from '../config/palette.js';
import GameState from './GameState.js';

/** Escolhe o alvo ativo mais próximo que esteja dentro do seu alcance (`raio`). */
export function escolherAlvo(pe, alvos) {
  let melhor = null;
  let menor = Infinity;
  for (const alvo of alvos) {
    if (!alvo.ativo) continue;
    const d = Math.hypot(alvo.pos.x - pe.x, alvo.pos.y - pe.y);
    if (d <= alvo.raio && d < menor) {
      melhor = alvo;
      menor = d;
    }
  }
  return melhor;
}

/**
 * O que acontece ao interagir com o alvo agora. Sem `regras`, vale o próprio alvo ({ dialogo, acao });
 * com `regras`, vale a primeira cuja condição `se` (marcas guardadas nas conversas) for verdadeira.
 */
export function escolherRegra(alvo, estado = GameState) {
  if (!alvo.regras) return { dialogo: alvo.dialogo, acao: alvo.acao, rotulo: alvo.rotulo };
  return alvo.regras.find((r) => !r.se || Object.entries(r.se).every(([k, v]) => estado.get(k) === v)) ?? null;
}

/**
 * Interações com o mundo: mostra uma seta (e um rótulo, se houver) sobre o alvo ao alcance e reage ao botão de ação
 * (Espaço, Enter, E ou o botão da tela). Avisa a interface com o evento 'alvo' (true/false, rótulo).
 */
export default class InteractionSystem {
  constructor(scene, alvos, aoInteragir) {
    this.scene = scene;
    this.alvos = alvos;
    this.aoInteragir = aoInteragir;
    this.alvo = null;
    this.rotulo = undefined;
    this.recargaAte = 0;

    this.marca = scene.add.image(0, 0, 'marcaAcao').setOrigin(0.5, 1).setDepth(8000).setVisible(false);
    this.placa = scene.add
      .text(0, 0, '', {
        fontFamily: FONT_FAMILY, fontSize: '10px', color: PALETTE.cream,
        backgroundColor: PALETTE.plum, padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5, 1)
      .setDepth(8001)
      .setVisible(false);

    const teclado = scene.input.keyboard;
    ['SPACE', 'ENTER', 'E'].forEach((k) => teclado?.on(`keydown-${k}`, (e) => !e.repeat && this.acionar()));
    scene.game.events.on('acao', this.acionar, this);
    scene.events.once('shutdown', () => scene.game.events.off('acao', this.acionar, this));
  }

  /** Chamar a cada quadro. `bloqueado`: não há interação durante conversas. */
  atualizar(pe, bloqueado, tempo) {
    const novo = bloqueado ? null : escolherAlvo(pe, this.alvos);
    const rotulo = novo ? escolherRegra(novo)?.rotulo : undefined;
    if (novo !== this.alvo || rotulo !== this.rotulo) {
      this.alvo = novo;
      this.rotulo = rotulo;
      this.scene.game.events.emit('alvo', Boolean(novo), rotulo);
      this.placa.setText(rotulo ?? '').setVisible(Boolean(rotulo));
    }
    if (novo) {
      const balanco = Math.round(Math.sin(tempo / 160) * 2);
      const x = Math.round(novo.pos.x);
      const y = Math.round(novo.pos.y + novo.dica) + balanco;
      this.marca.setVisible(true).setPosition(x, y);
      if (rotulo) this.placa.setPosition(x, y - this.marca.height - 2);
    } else {
      this.marca.setVisible(false);
    }
  }

  acionar() {
    if (!this.alvo || this.scene.time.now < this.recargaAte) return;
    this.recargaAte = this.scene.time.now + 400;
    this.aoInteragir(this.alvo);
  }
}
