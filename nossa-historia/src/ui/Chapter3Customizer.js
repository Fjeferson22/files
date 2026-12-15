import { generateTeenTexture } from '../art/generateTextures.js';
import { BOY_14_OPTIONS, GIRL_14_OPTIONS, BOY_14_DEFAULT, GIRL_14_DEFAULT } from '../data/chapter3Data.js';
import { FONT_FAMILY, GAME_WIDTH, GAME_HEIGHT } from '../config/constants.js';
import { PALETTE, COLORS } from '../config/palette.js';
import Phaser from 'phaser';

export default class Chapter3Customizer {
  constructor(scene, genero, valores, aoConfirmar, aoAtualizar = null) {
    this.scene = scene;
    this.genero = genero;
    this.valores = { ...(genero === 'boy' ? BOY_14_DEFAULT : GIRL_14_DEFAULT), ...valores };
    this.options = genero === 'boy' ? BOY_14_OPTIONS : GIRL_14_OPTIONS;
    this.keys = Object.keys(this.options);
    this.index = 0;
    this.aoConfirmar = aoConfirmar;
    this.aoAtualizar = aoAtualizar;
    this.controles = [];
    this.criar();
  }

  criar() {
    this.raiz = this.scene.add.container(0, 0).setDepth(500);
    const fundo = this.scene.add.graphics();
    fundo.fillStyle(COLORS.ink, 0.96).fillRect(8, 92, 304, 82).fillStyle(COLORS.plum, 1).fillRect(10, 94, 300, 78).fillStyle(COLORS.cream, 1).fillRect(12, 96, 296, 74);
    fundo.fillStyle(COLORS.ink, 1).fillRect(14, 98, 292, 70);
    this.raiz.add(fundo);

    this.titulo = this.scene.add.text(24, 102, this.genero === 'boy' ? 'Preparar visual — Jeferson' : 'Preparar visual — Janaína', {
      fontFamily: FONT_FAMILY, fontSize: '9px', color: PALETTE.gold,
    });
    this.raiz.add(this.titulo);

    const moldura = this.scene.add.graphics();
    moldura.fillStyle(COLORS.ink, 1).fillRect(24, 118, 56, 42);
    moldura.fillStyle(COLORS.dusk, 1).fillRect(26, 120, 52, 38);
    moldura.fillStyle(COLORS.cream, 0.9).fillRect(28, 122, 48, 34);
    moldura.fillStyle(COLORS.skyPale, 0.75).fillRect(30, 124, 44, 30);
    this.raiz.add(moldura);

    this.preview = this.scene.add.image(52, 154, '').setScale(2).setOrigin(0.5, 1);
    this.raiz.add(this.preview);

    this.labels = [];
    this.keys.forEach((key, i) => {
      const y = 116 + i * 10;
      if (i >= 5) return;
      const label = this.scene.add.text(90, y, '', { fontFamily: FONT_FAMILY, fontSize: '7px', color: i === this.index ? PALETTE.gold : PALETTE.cream }).setPadding(2, 2).setInteractive({ useHandCursor: true });
      label.on('pointerdown', () => { this.index = i; this.atualizar(); });
      this.labels.push(label);
      this.raiz.add(label);
    });

    this.setas = this.criarSeta(78, 116 + this.index * 10, -1, '‹');
    this.setas.on('pointerdown', () => this.mudar(-1));
    this.raiz.add(this.setas);
    this.setaDireita = this.criarSeta(272, 116 + this.index * 10, 1, '›');
    this.setaDireita.on('pointerdown', () => this.mudar(1));
    this.raiz.add(this.setaDireita);

    this.confirmar = this.scene.add.text(GAME_WIDTH - 18, 158, 'Confirmar', {
      fontFamily: FONT_FAMILY, fontSize: '8px', color: PALETTE.ink, backgroundColor: PALETTE.gold,
      padding: { x: 7, y: 3 },
    }).setOrigin(1, 1).setInteractive({ useHandCursor: true });
    this.confirmar.on('pointerdown', () => this.confirmarVisual());
    this.raiz.add(this.confirmar);

    this.scene.input.keyboard?.on('keydown-LEFT', () => this.mudar(-1));
    this.scene.input.keyboard?.on('keydown-RIGHT', () => this.mudar(1));
    this.scene.input.keyboard?.on('keydown-UP', () => this.navegar(-1));
    this.scene.input.keyboard?.on('keydown-DOWN', () => this.navegar(1));
    this.scene.input.keyboard?.on('keydown-ENTER', () => this.confirmarVisual());
    this.atualizar();
  }

  criarSeta(x, y, direcao, texto) {
    return this.scene.add.text(x, y, texto, { fontFamily: FONT_FAMILY, fontSize: '12px', color: PALETTE.gold })
      .setInteractive(new Phaser.Geom.Rectangle(-8, -5, 24, 22), Phaser.Geom.Rectangle.Contains);
  }

  navegar(delta) {
    this.index = (this.index + delta + this.keys.length) % this.keys.length;
    this.atualizar();
  }

  mudar(delta) {
    const key = this.keys[this.index];
    const tamanho = this.options[key].length;
    this.valores[key] = (this.valores[key] + delta + tamanho) % tamanho;
    this.atualizar();
  }

  atualizar() {
    this.labels.forEach((label, i) => {
      const key = this.keys[i];
      label.setText(`${key.toUpperCase()}: ${this.options[key][this.valores[key]]}`);
      label.setColor(i === this.index ? PALETTE.gold : PALETTE.cream);
      label.setY(116 + i * 10);
    });
    this.setas.setPosition(78, 112 + this.index * 10);
    this.setaDireita?.setPosition(272, 112 + this.index * 10);

    const style = this.criarStyle();
    const key = `teen-${this.genero}-${JSON.stringify(this.valores)}`;
    generateTeenTexture(this.scene, key, style);
    this.preview.setTexture(key, 'down_idle0');
    this.aoAtualizar?.(key, style);
  }

  criarStyle() {
    if (this.genero === 'boy') {
      const cabelo = ['caramel', 'wood', 'ink', 'ink'][this.valores.cabelo];
      const camisas = ['skyPale', 'cream', 'rose', 'leaf'];
      const calcas = ['leaf', 'teal', 'cream', 'brick'];
      const sapatos = ['wood', 'ink', 'cream', 'teal'];
      return {
        hairStyle: 'short', footwear: this.valores.acessorio === 1 ? 'chinelo' : 'sapato',
        skin: 'peach', skinShade: 'rose', hair: cabelo, hairShade: 'wood',
        shirt: camisas[this.valores.camisa], shirtShade: 'teal', pants: calcas[this.valores.calca], pantsShade: 'leafDark',
        shoes: sapatos[this.valores.sapatos], shoesShade: 'brick',
        accent: this.valores.acessorio === 1 ? 'gold' : this.valores.acessorio === 2 ? 'skyPale' : this.valores.acessorio === 3 ? 'rose' : 'red',
      };
    }

    const cabelos = ['ink', 'wood', 'caramel', 'ink'];
    const roupas = ['rose', 'skyPale', 'cream', 'leaf'];
    const baixos = ['rose', 'skyPale', 'cream', 'teal'];
    const sapatos = ['rose', 'cream', 'ink', 'gold'];
    const usarVestido = this.valores.roupa <= 1 || this.valores.roupa === 3;
    const usarCalca = this.valores.parteDeBaixo >= 2;
    return {
      hairStyle: 'pigtails', outfit: usarVestido ? 'vestido' : 'blusa',
      footwear: 'sapato', skin: 'peach', skinShade: 'rose', hair: cabelos[this.valores.cabelo], hairShade: 'plum',
      shirt: roupas[this.valores.roupa], shirtShade: usarVestido ? 'brick' : 'teal', pants: usarCalca ? baixos[this.valores.parteDeBaixo] : 'dusk', pantsShade: 'plum',
      shoes: sapatos[this.valores.sapatos], shoesShade: 'brick',
      accent: this.valores.acessorio === 1 ? 'skyPale' : this.valores.acessorio === 2 ? 'gold' : this.valores.acessorio === 3 ? 'rose' : 'red',
    };
  }

  confirmarVisual() {
    this.raiz.setVisible(false);
    this.aoConfirmar?.({ valores: { ...this.valores }, style: this.criarStyle() });
  }

  destruir() { this.raiz?.destroy(); }
}
