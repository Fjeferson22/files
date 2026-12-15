import Phaser from 'phaser';
import { buildSceneryBuffers } from './sceneryArt.js';

/** Converte os desenhos do cenário em texturas do Phaser (com pixels nítidos). */
export function generateSceneryTextures(scene) {
  Object.entries(buildSceneryBuffers()).forEach(([key, buf]) => {
    if (scene.textures.exists(key)) return;
    const tex = scene.textures.createCanvas(key, buf.w, buf.h);
    tex.getContext().putImageData(new ImageData(buf.data, buf.w, buf.h), 0, 0);
    tex.refresh();
    tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
  });
}
