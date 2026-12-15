export default class CombatSystem {
  atacar(atacante, alvo, multiplicador = 1) {
    if (!alvo?.vivo) return 0;
    const defesa = alvo.defendendo ? 0.55 : 1;
    const dano = Math.max(1, Math.round(atacante.dano * multiplicador * defesa));
    alvo.receberDano(dano);
    return dano;
  }

  especial(atacante, alvo) {
    if (!atacante.usarMP(18)) return null;
    const dano = this.atacar(atacante, alvo, 1.8);
    return dano;
  }
}
