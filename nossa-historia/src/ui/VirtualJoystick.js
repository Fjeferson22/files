import Phaser from 'phaser';

const ZONA = { x: 0, y: 24, w: 200, h: 156 }; // lado esquerdo da tela (o direito fica para o botão de ação)
const RAIO = 18; // até onde o "botão" do joystick se afasta do centro
const ZONA_MORTA = 4; // toques menores que isso não movem

/**
 * Joystick flutuante: aparece onde o polegar encosta e some ao soltar.
 * Expõe `vector` ({ x, y } normalizado) para o InputManager.
 */
export default class VirtualJoystick {
  constructor(scene, zona = ZONA) {
    this.zona = zona;
    this.vector = { x: 0, y: 0 };
    this.ponteiro = null;
    this.habilitado = true; // desligado durante as conversas
    this.origem = new Phaser.Math.Vector2();

    this.base = scene.add.image(0, 0, 'joyBase').setVisible(false).setAlpha(0.6).setDepth(10);
    this.knob = scene.add.image(0, 0, 'joyKnob').setVisible(false).setAlpha(0.9).setDepth(11);

    scene.input.on('pointerdown', this.aoTocar, this);
    scene.input.on('pointermove', this.aoMover, this);
    scene.input.on('pointerup', this.aoSoltar, this);
    scene.input.on('gameout', this.parar, this);
  }

  dentro(p) {
    const z = this.zona;
    return p.x >= z.x && p.x <= z.x + z.w && p.y >= z.y && p.y <= z.y + z.h;
  }

  aoTocar(p) {
    if (!this.habilitado || this.ponteiro || !this.dentro(p)) return;
    this.ponteiro = p;
    this.origem.set(p.x, p.y);
    this.base.setPosition(p.x, p.y).setVisible(true);
    this.knob.setPosition(p.x, p.y).setVisible(true);
  }

  aoMover(p) {
    if (p !== this.ponteiro) return;
    const dx = p.x - this.origem.x;
    const dy = p.y - this.origem.y;
    const dist = Math.hypot(dx, dy);
    const k = dist > RAIO ? RAIO / dist : 1;
    this.knob.setPosition(this.origem.x + dx * k, this.origem.y + dy * k);
    this.vector = dist < ZONA_MORTA ? { x: 0, y: 0 } : { x: dx / dist, y: dy / dist };
  }

  aoSoltar(p) {
    if (p === this.ponteiro) this.parar();
  }

  parar() {
    this.ponteiro = null;
    this.vector = { x: 0, y: 0 };
    this.base.setVisible(false);
    this.knob.setVisible(false);
  }
}
