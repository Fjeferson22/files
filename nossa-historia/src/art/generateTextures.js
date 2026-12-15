import Phaser from 'phaser';
import { PALETTE } from '../config/palette.js';
import { CHARACTERS } from '../data/characters.js';
import { generateSceneryTextures } from './generateScenery.js';
import { FRAME_W, FRAME_H, DIRECTIONS, POSES, frameName, buildFrame } from './characterRenderer.js';

/**
 * Gera, ao iniciar o jogo, todas as texturas desenhadas em código
 * e registra as animações de cada personagem.
 */
export function generateAllTextures(scene) {
  generateShadow(scene);
  generateSceneryTextures(scene);
  Object.values(CHARACTERS).forEach((c) => generateCharacter(scene, c.id, c.style));
}

function generateShadow(scene) {
  if (scene.textures.exists('shadow')) return;
  const linhas = ['..xxxxxx..', '.xxxxxxxx.', '..xxxxxx..'];
  const tex = scene.textures.createCanvas('shadow', 10, 3);
  const ctx = tex.getContext();
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(PALETTE.ink.slice(i, i + 2), 16));
  ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.35)`;
  linhas.forEach((linha, y) => {
    [...linha].forEach((c, x) => {
      if (c === 'x') ctx.fillRect(x, y, 1, 1);
    });
  });
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
}

function generateCharacter(scene, id, style) {
  const key = `char-${id}`;
  if (scene.textures.exists(key)) return;

  const total = DIRECTIONS.length * POSES.length;
  const tex = scene.textures.createCanvas(key, FRAME_W * total, FRAME_H);
  const ctx = tex.getContext();

  let i = 0;
  for (const dir of DIRECTIONS) {
    for (const pose of POSES) {
      const grade = buildFrame(style, dir, pose);
      grade.forEach((linha, y) => {
        linha.forEach((cor, x) => {
          if (!cor) return;
          ctx.fillStyle = cor;
          ctx.fillRect(i * FRAME_W + x, y, 1, 1);
        });
      });
      tex.add(frameName(dir, pose), 0, i * FRAME_W, 0, FRAME_W, FRAME_H);
      i++;
    }
  }
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);

  // Animações: `${id}_idle_${direção}` e `${id}_walk_${direção}`
  for (const dir of DIRECTIONS) {
    const quadro = (pose) => ({ key, frame: frameName(dir, pose) });
    scene.anims.create({
      key: `${id}_idle_${dir}`,
      frames: [quadro('idle0'), quadro('idle1')],
      frameRate: 2,
      repeat: -1,
    });
    scene.anims.create({
      key: `${id}_walk_${dir}`,
      frames: [quadro('walkA'), quadro('idle1'), quadro('walkB'), quadro('idle1')],
      frameRate: 8,
      repeat: -1,
    });
  }
}

export function generateTeenTexture(scene, key, style) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const tex = scene.textures.createCanvas(key, FRAME_W * 12, FRAME_H);
  const ctx = tex.getContext();
  let i = 0;
  for (const dir of DIRECTIONS) {
    for (const pose of POSES) {
      const grade = buildFrame(style, dir, pose);
      grade.forEach((linha, y) => linha.forEach((cor, x) => {
        if (!cor) return;
        ctx.fillStyle = cor;
        ctx.fillRect(i * FRAME_W + x, y, 1, 1);
      }));
      tex.add(`${dir}_${pose}`, 0, i * FRAME_W, 0, FRAME_W, FRAME_H);
      i++;
    }
  }
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
  return key;
}
