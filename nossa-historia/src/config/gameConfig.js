import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from './constants.js';
import { PALETTE } from './palette.js';

export function buildConfig(scenes) {
  return {
    type: Phaser.AUTO,
    parent: 'game',
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: PALETTE.ink,

    // Pixel art: sem suavização e sem posições "quebradas" entre pixels
    pixelArt: true,
    roundPixels: true,
    antialias: false,

    // Cabe em qualquer tela, centralizado, mantendo a proporção
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },

    // Multitoque: joystick e botão de ação ao mesmo tempo no celular
    input: { activePointers: 3 },
    disableContextMenu: true,

    // Física simples (colisões nos pés dos personagens); sem gravidade — o jogo é visto de frente/cima
    physics: { default: 'arcade', arcade: { gravity: { y: 0 } } },

    scene: scenes,
  };
}
