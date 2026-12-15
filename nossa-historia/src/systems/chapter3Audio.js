export default class Chapter3Audio {
  constructor(scene) {
    this.scene = scene;
    this.ctx = null;
    this.timer = null;
  }

  iniciar(modo = 'festa') {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.parar();
    const tempo = modo === 'danca' ? 780 : 420;
    const notas = modo === 'danca'
      ? [261.63, 329.63, 392, 329.63, 293.66, 349.23, 440, 349.23]
      : [196, 246.94, 293.66, 246.94, 220, 261.63, 329.63, 261.63];
    let i = 0;
    const tocar = () => {
      if (!this.ctx) return;
      const oscilador = this.ctx.createOscillator();
      const ganho = this.ctx.createGain();
      oscilador.type = modo === 'danca' ? 'triangle' : 'sine';
      oscilador.frequency.value = notas[i++ % notas.length];
      ganho.gain.setValueAtTime(modo === 'danca' ? 0.035 : 0.025, this.ctx.currentTime);
      ganho.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + tempo / 1000);
      oscilador.connect(ganho).connect(this.ctx.destination);
      oscilador.start();
      oscilador.stop(this.ctx.currentTime + tempo / 1000);
    };
    tocar();
    this.timer = window.setInterval(tocar, tempo);
  }

  parar() {
    if (this.timer) window.clearInterval(this.timer);
    this.timer = null;
  }

  destruir() {
    this.parar();
    if (this.ctx?.state !== 'closed') this.ctx?.close();
  }
}
