import Character from './Character.js';

/** Personagem que não é controlado pelo jogador (a menina). Os diálogos entram na Etapa E. */
export default class Npc extends Character {
  constructor(scene, x, y, charId = 'girl') {
    super(scene, x, y, charId);
  }
}
