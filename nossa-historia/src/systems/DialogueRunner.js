import { EXPRESSOES } from '../art/portraitArt.js';

/**
 * Percorre uma conversa: qual é a fala atual, qual vem depois, o que cada escolha muda.
 * Não desenha nada — a caixa de diálogo (DialogueBox) só mostra o que este módulo devolve.
 *
 * Formato (ver src/data/dialogues.js):
 *   { provisorio?, inicio, nos: { id: { quem, expressao?, texto, proximo?, opcoes?: [{ texto, proximo?, marca? }], marca? } } }
 * Uma fala pode ser, em vez de texto, uma ficha: { ficha: 'girl', proximo }.
 * Sem `proximo`, a conversa termina nessa fala.
 */
export default class DialogueRunner {
  constructor(dialogos, estado) {
    this.dialogos = dialogos;
    this.estado = estado;
    this.dialogo = null;
    this.no = null;
  }

  get provisorio() {
    return Boolean(this.dialogo?.provisorio);
  }

  iniciar(id) {
    this.dialogo = this.dialogos[id];
    if (!this.dialogo) throw new Error(`Conversa "${id}" não existe`);
    return this.ir(this.dialogo.inicio);
  }

  avancar() {
    return this.ir(this.no?.proximo);
  }

  escolher(indice) {
    const opcao = this.no?.opcoes?.[indice];
    if (!opcao) return this.no;
    if (opcao.marca) this.estado.definir(opcao.marca);
    return this.ir(opcao.proximo);
  }

  ir(id) {
    if (id === undefined || id === null) {
      this.no = null;
      return null;
    }
    const no = this.dialogo.nos[id];
    if (!no) throw new Error(`Fala "${id}" não existe na conversa`);
    if (no.marca) this.estado.definir(no.marca);
    this.no = no;
    return no;
  }

  /** Confere as conversas e devolve a lista de problemas (vazia = tudo certo). */
  static validar(dialogos, personagens, fichas = {}) {
    const problemas = [];
    for (const [id, d] of Object.entries(dialogos)) {
      if (!d.nos[d.inicio]) problemas.push(`${id}: o início "${d.inicio}" não existe`);
      for (const [nid, no] of Object.entries(d.nos)) {
        const onde = `${id}/${nid}`;
        if (no.quem && !personagens[no.quem]) problemas.push(`${onde}: o personagem "${no.quem}" não existe`);
        if (no.ficha && !fichas[no.ficha]) problemas.push(`${onde}: a ficha "${no.ficha}" não existe (data/profiles.js)`);
        if (!no.ficha && !no.texto) problemas.push(`${onde}: fala sem texto`);
        if (no.expressao && !EXPRESSOES.includes(no.expressao)) problemas.push(`${onde}: expressão "${no.expressao}" não existe`);
        if (no.texto && no.texto.length > 150) problemas.push(`${onde}: texto longo (${no.texto.length} letras), pode passar de 3 linhas`);
        if (no.proximo && !d.nos[no.proximo]) problemas.push(`${onde}: a fala seguinte "${no.proximo}" não existe`);
        (no.opcoes ?? []).forEach((o, i) => {
          if (o.proximo && !d.nos[o.proximo]) problemas.push(`${onde}: a opção ${i + 1} aponta para "${o.proximo}", que não existe`);
        });
      }
    }
    return problemas;
  }
}
