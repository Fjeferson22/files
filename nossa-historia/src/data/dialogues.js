/**
 * Conversas do jogo. É aqui que entram as falas reais.
 *
 * - quem: id do personagem, 'boy' (Jeferson) ou 'girl' (Janaína). Sem `quem`, é narração (sem retrato).
 * - expressao: 'neutro' (padrão), 'feliz' ou 'timido' — muda o retrato.
 * - texto: até ~150 letras (cabe em 3 linhas). Use {boy} e {girl} para inserir os nomes.
 * - proximo: id da fala seguinte; sem `proximo`, a conversa termina.
 * - ficha: no lugar do texto, mostra a ficha do personagem ({ ficha: 'girl', proximo: 'x' }); dados em data/profiles.js.
 * - opcoes: respostas do jogador; `marca` guarda a escolha (ex.: { jeito: 'timido' }) para a história reagir depois.
 * - provisorio: true mostra o aviso "provisório" na caixa. Troque para false quando as falas forem as reais.
 *
 * Todas as falas abaixo são PROVISÓRIAS: foram escritas como rascunho, sem fatos reais da história de vocês.
 */
export const DIALOGOS = {
  // Ao começar a fase
  inicio: {
    provisorio: true,
    inicio: 'a',
    nos: {
      a: { quem: 'boy', expressao: 'feliz', texto: 'Que tarde bonita...', proximo: 'b' },
      b: { quem: 'boy', texto: 'Acho que vou dar uma volta pela rua.' },
    },
  },

  // O encontro: a Janaína se apresenta, o Jeferson se apresenta, e os dois conversam
  encontro: {
    provisorio: true,
    inicio: 'a',
    nos: {
      a: { quem: 'girl', expressao: 'feliz', texto: 'Oi!', proximo: 'b' },
      b: { quem: 'boy', texto: 'Oi!', proximo: 'c' },
      c: { quem: 'girl', expressao: 'feliz', texto: 'Eu sou a {girl} e tenho 12 anos. Deixa eu me apresentar direitinho!', proximo: 'd' },
      d: { ficha: 'girl', proximo: 'e' },
      e: {
        quem: 'girl',
        texto: 'E você, como se chama?',
        opcoes: [
          { texto: 'Responder animado', proximo: 'f1', marca: { jeito: 'animado' } },
          { texto: 'Responder com timidez', proximo: 'f2', marca: { jeito: 'timido' } },
        ],
      },
      f1: { quem: 'boy', expressao: 'feliz', texto: 'Eu sou o {boy}! Tenho 12 anos também. Prazer em te conhecer!', proximo: 'g1' },
      f2: { quem: 'boy', expressao: 'timido', texto: 'Ah... eu sou o {boy}. Tenho 12 anos também... Prazer...', proximo: 'g2' },
      g1: { quem: 'girl', expressao: 'feliz', texto: 'Que nome legal, {boy}!', proximo: 'h' },
      g2: { quem: 'girl', expressao: 'feliz', texto: 'Não precisa ter vergonha. Eu também fico assim às vezes.', proximo: 'h' },
      h: { ficha: 'boy', proximo: 'i' },
      i: { quem: 'girl', expressao: 'feliz', texto: 'Prazer, {boy}! Somos da mesma idade, que legal!', proximo: 'j' },
      j: {
        quem: 'girl',
        texto: 'Eu gosto de conhecer gente nova. E você?',
        opcoes: [
          { texto: 'Dizer que gosta', proximo: 'k1' },
          { texto: 'Dizer que tem vergonha', proximo: 'k2' },
        ],
      },
      k1: { quem: 'boy', expressao: 'feliz', texto: 'Eu gosto! É divertido conhecer gente.', proximo: 'l1' },
      k2: { quem: 'boy', expressao: 'timido', texto: 'Um pouco de vergonha... mas eu gosto.', proximo: 'l2' },
      l1: { quem: 'girl', expressao: 'feliz', texto: 'Então a gente combina!', proximo: 'm' },
      l2: { quem: 'girl', expressao: 'feliz', texto: 'Comigo você pode ficar à vontade.', proximo: 'm' },
      m: { quem: 'girl', texto: 'A tarde está tão bonita, não é?', proximo: 'n' },
      n: { quem: 'boy', expressao: 'feliz', texto: 'Está mesmo. Parece que o céu foi pintado de laranja.', proximo: 'o' },
      o: { quem: 'girl', expressao: 'feliz', texto: 'Olha ali! Tem um presente brilhando perto da amarelinha.', proximo: 'p' },
      p: { quem: 'girl', texto: 'Vai lá ver o que é! Eu espero você aqui.', proximo: 'q' },
      q: { quem: 'boy', expressao: 'feliz', texto: 'Já volto!', marca: { conheceu: true } },
    },
  },

  // Conversar com a Janaína de novo, antes de abrir o presente
  janainaDica: {
    provisorio: true,
    inicio: 'a',
    nos: {
      a: { quem: 'girl', texto: 'Já viu aquele presente perto da amarelinha?', proximo: 'b' },
      b: { quem: 'girl', expressao: 'feliz', texto: 'Vai lá! Eu espero você aqui.', proximo: 'c' },
      c: { quem: 'boy', texto: 'Já vou!' },
    },
  },

  // Chegar perto do presente antes de conhecer a Janaína
  lembrancaCedo: {
    provisorio: true,
    inicio: 'a',
    nos: {
      a: { quem: 'boy', texto: 'Tem um presente brilhando ali no chão.', proximo: 'b' },
      b: { quem: 'boy', texto: 'Antes de mexer, acho melhor conversar com a menina que está lá na calçada.' },
    },
  },

  // Logo depois de fechar a janela do presente
  presenteAberto: {
    provisorio: true,
    inicio: 'a',
    nos: {
      a: { quem: 'boy', expressao: 'feliz', texto: 'Que pulseira linda...', proximo: 'b' },
      b: { quem: 'boy', expressao: 'feliz', texto: 'Preciso mostrar para a {girl}!' },
    },
  },

  // Cena final: voltar a falar com a Janaína depois de abrir o presente (a fase termina ao fim dela)
  janainaFinal: {
    provisorio: true,
    inicio: 'a',
    nos: {
      a: { quem: 'boy', texto: '{girl}, eu encontrei uma coisa para você.', proximo: 'b' },
      b: { quem: 'girl', expressao: 'feliz', texto: 'Uma pulseira de pedrinhas! Que linda!', proximo: 'c' },
      c: { quem: 'girl', texto: 'Cada pedrinha parece guardar uma lembrança.', proximo: 'd' },
      d: { quem: 'boy', expressao: 'timido', texto: 'É para guardar tudo o que a gente ainda vai viver.', proximo: 'e' },
      e: { quem: 'girl', expressao: 'feliz', texto: 'Obrigada, {boy}. Eu vou guardar com muito carinho.' },
    },
  },

  // Olhar as coisas da rua (falas do Jeferson sobre o que se vê)
  caixaDeCorreio: {
    provisorio: true,
    inicio: 'a',
    nos: {
      a: { quem: 'boy', texto: 'Uma caixa de correio. Será que tem alguma carta?', proximo: 'b' },
      b: { texto: 'Está vazia.' },
    },
  },
  bicicleta: {
    provisorio: true,
    inicio: 'a',
    nos: {
      a: { quem: 'boy', texto: 'Uma bicicleta encostada na calçada.', proximo: 'b' },
      b: { quem: 'boy', texto: 'Quem será que deixou ela aqui?' },
    },
  },
  pipa: {
    provisorio: true,
    inicio: 'a',
    nos: {
      a: { quem: 'boy', expressao: 'feliz', texto: 'Olha, uma pipa presa na árvore!', proximo: 'b' },
      b: { quem: 'boy', texto: 'Está lá no alto... não dá para alcançar.' },
    },
  },
  amarelinha: {
    provisorio: true,
    inicio: 'a',
    nos: {
      a: { quem: 'boy', texto: 'Uma amarelinha desenhada no chão.', proximo: 'b' },
      b: { quem: 'boy', expressao: 'feliz', texto: 'Dá vontade de sair pulando!' },
    },
  },
  casaVerde: {
    provisorio: true,
    inicio: 'a',
    nos: { a: { quem: 'boy', texto: 'Uma casa de porta verde. As luzes estão acesas.' } },
  },
  casaMarrom: {
    provisorio: true,
    inicio: 'a',
    nos: { a: { quem: 'boy', texto: 'Essa casa está com as janelas apagadas. Parece que não tem ninguém.' } },
  },
  casaAmarela: {
    provisorio: true,
    inicio: 'a',
    nos: { a: { quem: 'boy', texto: 'Uma casa amarela de porta azul. Tudo bem quieto por aqui.' } },
  },
};
