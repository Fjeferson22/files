// Todas as trocas de cena usam a mesma cor (o "ameixa escuro" da paleta), para ficarem suaves e iguais.
const COR = [43, 29, 46];

export default class TransitionManager {
  /** Escurece a cena atual e então abre a cena `destino`. */
  static ir(scene, destino, { duracao = 350, dados } = {}) {
    if (scene._transicaoEmAndamento) return;
    scene._transicaoEmAndamento = true;
    const cam = scene.cameras.main;
    cam.resetFX();
    cam.fadeOut(duracao, ...COR);
    cam.once('camerafadeoutcomplete', () => {
      scene._transicaoEmAndamento = false;
      scene.scene.start(destino, dados);
    });
  }

  /** Clareia a cena que acabou de abrir. */
  static entrar(scene, duracao = 600) {
    const cam = scene.cameras.main;
    cam.resetFX();
    cam.fadeIn(duracao, ...COR);
  }
}
