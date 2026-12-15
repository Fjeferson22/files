import { FONT_FAMILY } from '../config/constants.js';
import { PALETTE, COLORS } from '../config/palette.js';
import { CHARACTERS } from '../data/characters.js';
import { FICHAS, ROTULOS_FICHA, A_DEFINIR } from '../data/profiles.js';

const PAINEL = { x: 12, y: 24, w: 296, h: 132 };
const COLUNA = { x: 124, w: 174 };

/** Ficha visual do personagem (retrato, nome e idade), com revelação suave. Os campos vêm de data/profiles.js. */
export default class ProfileCard {
  constructor(scene) {
    this.scene = scene;
    this.ativo = false;
    this.revelando = false;
    this.revelacao = [];
    this.raiz = scene.add.container(0, 0).setDepth(35).setVisible(false);
  }

  mostrar(id) {
    const s = this.scene;
    const personagem = CHARACTERS[id];
    const dados = FICHAS[id] ?? {};
    this.raiz.removeAll(true);
    this.ativo = true;
    this.revelando = true;

    const estilo = { fontFamily: FONT_FAMILY, fontSize: '10px', color: PALETTE.cream };
    const veu = s.add.rectangle(0, 0, 320, 180, COLORS.ink).setOrigin(0, 0).setAlpha(0.6);
    const g = s.add.graphics();
    const { x, y, w, h } = PAINEL;
    g.fillStyle(COLORS.ink, 1).fillRect(x + 1, y, w - 2, h).fillRect(x, y + 1, w, h - 2);
    g.fillStyle(COLORS.cream, 1).fillRect(x + 2, y + 1, w - 4, h - 2).fillRect(x + 1, y + 2, w - 2, h - 4);
    g.fillStyle(COLORS.plum, 1).fillRect(x + 3, y + 2, w - 6, h - 4).fillRect(x + 2, y + 3, w - 4, h - 6);
    g.fillStyle(COLORS.ink, 1).fillRect(23, 39, 90, 90); // moldura do retrato
    g.fillStyle(COLORS.dusk, 1).fillRect(24, 40, 88, 88);
    this.raiz.add([veu, g]);

    const itens = [];
    const novo = (obj, alvo = 1) => {
      obj.setAlpha(0).setData('alvo', alvo);
      this.raiz.add(obj);
      itens.push(obj);
      return obj;
    };

    novo(s.add.text(24, y + 7, 'FICHA DO PERSONAGEM', { ...estilo, fontSize: '8px', color: PALETTE.peach }));
    novo(s.add.image(68, 84, `retrato-${id}-feliz`).setScale(2));
    novo(s.add.text(COLUNA.x, 44, personagem?.nome ?? id, { ...estilo, fontSize: '20px' }));

    let ty = 82;
    Object.keys(ROTULOS_FICHA).forEach((campo) => {
      const valor = dados[campo] || A_DEFINIR;
      novo(s.add.text(COLUNA.x, ty, ROTULOS_FICHA[campo], { ...estilo, fontSize: '8px', color: PALETTE.peach }));
      const curto = valor.length <= 14; // valores curtos (como a idade) aparecem em destaque
      const texto = novo(
        s.add.text(COLUNA.x, ty + 11, valor, curto
          ? { ...estilo, fontSize: '20px', color: PALETTE.gold }
          : { ...estilo, lineSpacing: 2, wordWrap: { width: COLUNA.w } }),
        dados[campo] ? 1 : 0.55,
      );
      ty += 11 + texto.height + 8;
    });

    const toque = s.sys.game.device.input.touch;
    this.dica = novo(
      s.add.text(160, y + h - 12, toque ? 'Toque para continuar' : 'Espaço para continuar', { ...estilo, fontSize: '8px', color: PALETTE.peach }).setOrigin(0.5),
    );
    this.revelacao = itens;

    this.raiz.setVisible(true).setAlpha(0).setY(-10);
    s.tweens.add({ targets: this.raiz, alpha: 1, y: 0, duration: 240, ease: 'Sine.easeOut' });
    itens.forEach((obj, i) => {
      s.tweens.add({ targets: obj, alpha: obj.getData('alvo'), duration: 260, delay: 260 + i * 170 });
    });
    this.fimRevelacao = s.time.delayedCall(260 + itens.length * 170 + 300, () => { this.revelando = false; });
  }

  /** Mostra tudo de uma vez (toque durante a revelação). */
  completar() {
    this.fimRevelacao?.remove();
    this.revelacao.forEach((obj) => {
      this.scene.tweens.killTweensOf(obj);
      obj.setAlpha(obj.getData('alvo'));
    });
    this.revelando = false;
  }

  fechar(aoFechar) {
    this.fimRevelacao?.remove();
    this.scene.tweens.add({
      targets: this.raiz, alpha: 0, duration: 180,
      onComplete: () => {
        this.raiz.setVisible(false);
        this.raiz.removeAll(true);
        this.ativo = false;
        aoFechar?.();
      },
    });
  }
}
