export const ENEMY_TYPES = {
  goblin: { nome: 'Goblin', hp: 38, dano: 7, velocidade: 38, alcance: 18, xp: 12, cor: 0xa8553f },
  esqueleto: { nome: 'Esqueleto', hp: 58, dano: 10, velocidade: 28, alcance: 19, xp: 18, cor: 0xfbeccb },
  sombrio: { nome: 'Criatura Sombria', hp: 72, dano: 14, velocidade: 24, alcance: 24, xp: 25, cor: 0x6b4a6e },
  guardiao: { nome: 'Guardião', hp: 110, dano: 17, velocidade: 20, alcance: 22, xp: 35, cor: 0x36506b },
  chefe: { nome: 'Guardião das Sombras', hp: 220, dano: 22, velocidade: 26, alcance: 30, xp: 100, cor: 0x2b1d2e, boss: true },
};

export const SPAWN_INIMIGOS = [
  { tipo: 'goblin', x: 180, y: 132 }, { tipo: 'goblin', x: 290, y: 112 },
  { tipo: 'esqueleto', x: 500, y: 128 }, { tipo: 'sombrio', x: 620, y: 112 },
  { tipo: 'esqueleto', x: 720, y: 142 }, { tipo: 'guardiao', x: 880, y: 126 },
  { tipo: 'guardiao', x: 990, y: 136 }, { tipo: 'chefe', x: 1120, y: 126 },
];
