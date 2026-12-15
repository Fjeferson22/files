import Character from './Character.js';

const VELOCIDADE = 60; // pixels por segundo

/** O menino controlado pelo jogador. */
export default class Player extends Character {
  constructor(scene, x, y) {
    super(scene, x, y, 'boy');
  }

  /** Anda na direção do vetor { x, y } (0 = parado). Chamar a cada quadro. */
  mover({ x, y }) {
    this.body.setVelocity(x * VELOCIDADE, y * VELOCIDADE);
    if (x === 0 && y === 0) {
      this.setMoving(false);
      return;
    }
    // Vira para o eixo dominante; só troca de eixo com folga, para não "tremer" nas diagonais
    const horizontal = this.facing === 'left' || this.facing === 'right';
    const ax = Math.abs(x);
    const ay = Math.abs(y);
    const usaHorizontal = horizontal ? !(ay > ax * 1.3) : ax > ay * 1.3;
    this.face(usaHorizontal ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up');
    this.setMoving(true);
  }
}
