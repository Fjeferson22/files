/**
 * Junta teclado (setas / WASD) e toque (joystick virtual) em um único comando de direção.
 * Devolve sempre um vetor { x, y } com módulo no máximo 1 (diagonais não ficam mais rápidas).
 */
export default class InputManager {
  /** @param fonteToque função que devolve o vetor do joystick virtual (ou undefined) */
  constructor(scene, fonteToque) {
    this.fonteToque = fonteToque;
    this.teclas = scene.input.keyboard
      ? scene.input.keyboard.addKeys({
          up: 'UP', down: 'DOWN', left: 'LEFT', right: 'RIGHT', w: 'W', a: 'A', s: 'S', d: 'D',
        })
      : null;
  }

  vetor() {
    let x = 0;
    let y = 0;
    const t = this.teclas;
    if (t) {
      x = (t.right.isDown || t.d.isDown ? 1 : 0) - (t.left.isDown || t.a.isDown ? 1 : 0);
      y = (t.down.isDown || t.s.isDown ? 1 : 0) - (t.up.isDown || t.w.isDown ? 1 : 0);
    }
    if (!x && !y) {
      const toque = this.fonteToque?.();
      if (toque) ({ x, y } = toque);
    }
    const modulo = Math.hypot(x, y);
    return modulo > 1 ? { x: x / modulo, y: y / modulo } : { x, y };
  }
}
