const CHAVE = 'nossa-historia:save:v1';

/**
 * Guarda as escolhas feitas nas conversas (e, no futuro, o progresso).
 * Salva no navegador (localStorage); se não houver armazenamento, segue só na memória.
 */
class GameState {
  constructor() {
    this.dados = {};
    this.carregar();
  }

  get(chave, padrao) {
    return chave in this.dados ? this.dados[chave] : padrao;
  }

  tem(chave) {
    return chave in this.dados;
  }

  set(chave, valor) {
    this.dados[chave] = valor;
    this.salvar();
  }

  definir(marcas = {}) {
    Object.assign(this.dados, marcas);
    this.salvar();
  }

  limpar() {
    this.dados = {};
    this.salvar();
  }

  salvar() {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(this.dados));
    } catch {
      /* sem armazenamento: continua sem salvar */
    }
  }

  carregar() {
    try {
      this.dados = JSON.parse(localStorage.getItem(CHAVE)) ?? {};
    } catch {
      this.dados = {};
    }
  }
}

export default new GameState();
