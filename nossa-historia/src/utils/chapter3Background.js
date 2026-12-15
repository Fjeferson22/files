import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';

/**
 * Adiciona uma arte externa como fundo, preservando proporção e preenchendo
 * a resolução interna 320×180 sem deformar a imagem.
 */
export function addChapter3Background(scene, textureKey) {
  const fundo = scene.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, textureKey)
    .setOrigin(0.5)
    .setDepth(-100);

  const proporcao = Math.max(GAME_WIDTH / fundo.width, GAME_HEIGHT / fundo.height);
  fundo.setScale(proporcao);
  return fundo;
}
