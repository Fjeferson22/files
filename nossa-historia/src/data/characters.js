/**
 * Personagens do jogo.
 *
 * Conforme combinado: menino de cabelo castanho claro, camisa, short e chinelo; menina de cabelo preto,
 * sempre arrumada (vestido). Ainda são PROVISÓRIOS o tom de pele e as cores das roupas: troque as cores
 * (nomes da paleta em src/config/palette.js) para ficarem parecidos com os personagens reais.
 * Nomes: Jeferson e Janaína.
 *
 * Opções de desenho (além das cores): hairStyle 'short' | 'pigtails'; outfit 'vestido' (saia, gola, faixa
 * e meias brancas); footwear 'chinelo' (pé de fora). Sem elas: short e sapato.
 */
export const CHARACTERS = {
  boy: {
    id: 'boy',
    nome: 'Jeferson',
    corFala: 'skyPale', // cor do nome na caixa de diálogo
    style: {
      hairStyle: 'short', // 'short' ou 'pigtails'
      footwear: 'chinelo', // cor da sola em `shoes`, da tira em `shoesShade`
      skin: 'peach',
      skinShade: 'rose',
      hair: 'caramel',
      hairShade: 'wood',
      shirt: 'skyPale',
      shirtShade: 'teal',
      pants: 'leaf',
      pantsShade: 'leafDark',
      shoes: 'gold',
      shoesShade: 'brick',
      accent: 'red',
    },
  },
  girl: {
    id: 'girl',
    nome: 'Janaína',
    corFala: 'rose',
    style: {
      hairStyle: 'pigtails',
      outfit: 'vestido', // a cor do vestido é `shirt`; a barra, `shirtShade`; a faixa e os laços, `accent`
      skin: 'peach',
      skinShade: 'rose',
      hair: 'ink', // preto
      hairShade: 'plum',
      shirt: 'rose',
      shirtShade: 'brick',
      pants: 'dusk',
      pantsShade: 'plum',
      shoes: 'red',
      shoesShade: 'brick',
      accent: 'red',
    },
  },
};
