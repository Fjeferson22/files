import { PRESENTE } from './gift.js';

/**
 * Mapa da rua do Capítulo 1. Para mudar a disposição do cenário, edite aqui.
 * Coordenadas em pixels do mundo (a tela mostra 320×180 por vez).
 */
export const WORLD = { width: 1280, height: 180 };

export const LINHAS = {
  gramaTopo: 98,
  casaBase: 104, // pé das casas = início da calçada
  calcadaBase: 124,
  ruaTopo: 127,
  ruaBase: 172,
  andavelMin: 110, // faixa onde os personagens poderão andar (Etapa D)
  andavelMax: 170,
};

// v = modelo de cor da casa (0–4, ver HOUSE_VARIANTS)
export const CASAS = [
  { x: 16, v: 0 }, { x: 196, v: 1 }, { x: 392, v: 2 }, { x: 596, v: 3 },
  { x: 800, v: 4 }, { x: 1004, v: 1 }, { x: 1180, v: 3 },
];

// x = centro; y = pé da planta (padrão 106). tipo: 'tree' | 'treeSmall' | 'bush'
export const ARVORES = [
  { x: 142, tipo: 'tree' },
  { x: 308, tipo: 'treeSmall', y: 103 },
  { x: 356, tipo: 'bush', y: 105 },
  { x: 532, tipo: 'tree', pipa: { dx: 14, dy: 6 } },
  { x: 700, tipo: 'bush', y: 105 },
  { x: 736, tipo: 'treeSmall', y: 103 },
  { x: 940, tipo: 'tree' },
  { x: 1128, tipo: 'treeSmall', y: 103 },
  { x: 1266, tipo: 'bush', y: 105 },
];

export const CERCAS = [{ x: 272, w: 112 }, { x: 672, w: 112 }, { x: 1080, w: 96 }];
export const POSTES = [230, 560, 880, 1160];

// Enfeites de infância (ainda sem interação — isso é a Etapa F)
export const OBJETOS = [
  { tipo: 'mailbox', x: 96, y: 112 },
  { tipo: 'flowers', x: 122, y: 106 },
  { tipo: 'bike', x: 332, y: 119 },
  { tipo: 'ball', x: 456, y: 122 },
  { tipo: 'flowers', x: 480, y: 106 },
  { tipo: 'hopscotch', x: 612, y: 104 },
  { tipo: 'mailbox', x: 868, y: 112 },
  { tipo: 'flowers', x: 900, y: 106 },
];

// Posições iniciais PROVISÓRIAS (serão definidas com a história, Etapas E–F)
export const MARCADORES = {
  menino: { x: 70, y: 116 },
  menina: { x: 250, y: 116 },
};

// Caixas de colisão (nos pés dos objetos). `y` é o pé; a caixa sobe a partir dele.
const caixa = (x, y, w, h) => ({ x: x - w / 2, y: y - h, w, h });
export const COLISOES = [
  ...POSTES.map((x) => caixa(x, 126, 6, 2)),
  ...OBJETOS.filter((o) => o.tipo === 'mailbox').map((o) => caixa(o.x, o.y, 4, 2)),
  ...OBJETOS.filter((o) => o.tipo === 'bike').map((o) => caixa(o.x, o.y, 18, 2)),
];

// Objeto especial da fase (marcador PROVISÓRIO — será trocado pela lembrança real)
export const OBJETO_ESPECIAL = { x: 664, y: 118 };

/**
 * Tudo com que o menino pode interagir. Posição: x/y (pé do objeto) ou `ref` (algo que se mexe).
 * raio: distância máxima para interagir · dica: altura da setinha acima do pé (negativo = para cima)
 * Ação: `dialogo` (id em data/dialogues.js) ou `acao` ('chutar', 'abrirPresente'). Para mudar conforme o que já
 * aconteceu, use `regras`: a primeira cuja condição `se` (marcas guardadas nas conversas) for verdadeira vale.
 * `rotulo`: texto que aparece sobre o alvo e no botão (ex.: "Abrir presente"). `fim`: encerra a fase ao terminar a conversa.
 */
export const INTERACOES = [
  {
    id: 'menina', ref: 'menina', raio: 34, dica: -28,
    regras: [
      { se: { presenteAberto: true }, dialogo: 'janainaFinal', fim: true }, // cena final: a fase termina
      { se: { conheceu: true }, dialogo: 'janainaDica' },
      { dialogo: 'encontro' }, // normalmente começa sozinho, ao chegar perto (ver Chapter1Scene)
    ],
  },
  { id: 'caixa-1', x: 96, y: 112, raio: 26, dica: -22, dialogo: 'caixaDeCorreio' },
  { id: 'caixa-2', x: 868, y: 112, raio: 26, dica: -22, dialogo: 'caixaDeCorreio' },
  { id: 'bicicleta', x: 332, y: 119, raio: 30, dica: -17, dialogo: 'bicicleta' },
  { id: 'bola', ref: 'bola', raio: 24, dica: -10, acao: 'chutar' },
  { id: 'casa-1', x: 52, y: 108, raio: 22, dica: -28, dialogo: 'casaVerde' },
  { id: 'casa-3', x: 428, y: 108, raio: 22, dica: -28, dialogo: 'casaMarrom' },
  { id: 'casa-5', x: 836, y: 108, raio: 22, dica: -28, dialogo: 'casaAmarela' },
  { id: 'pipa', x: 532, y: 108, raio: 26, dica: -20, dialogo: 'pipa' },
  { id: 'amarelinha', x: 630, y: 114, raio: 16, dica: -10, dialogo: 'amarelinha' },
  {
    id: 'lembranca', ...OBJETO_ESPECIAL, raio: 28, dica: -22, // o presente
    regras: [
      { se: { conheceu: true }, acao: 'abrirPresente', rotulo: PRESENTE.rotuloAcao },
      { dialogo: 'lembrancaCedo' },
    ],
  },
];
