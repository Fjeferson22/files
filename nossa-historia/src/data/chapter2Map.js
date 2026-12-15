export const RPG_WORLD = { width: 1200, height: 180, andavelMin: 64, andavelMax: 168 };

export const ZONAS = {
  floresta: { inicio: 0, fim: 430, nome: 'Floresta Encantada' },
  ruinas: { inicio: 430, fim: 820, nome: 'Ruínas Antigas' },
  castelo: { inicio: 820, fim: 1200, nome: 'Castelo Sombrio' },
};

export const RPG_OBSTACULOS = [
  { x: 116, y: 95, w: 28, h: 42 }, { x: 340, y: 88, w: 32, h: 48 },
  { x: 520, y: 96, w: 46, h: 38 }, { x: 690, y: 90, w: 34, h: 48 },
  { x: 870, y: 88, w: 38, h: 50 }, { x: 1030, y: 94, w: 44, h: 44 },
];

export const TESOUROS = [
  { id: 'armadura', x: 410, y: 132, tipo: 'armadura', zona: 'floresta' },
  { id: 'espada', x: 735, y: 132, tipo: 'espada', zona: 'ruinas' },
];

export const CRISTAIS = [
  { x: 210, y: 118 }, { x: 585, y: 142 }, { x: 820, y: 118 }, { x: 1120, y: 112 },
];
