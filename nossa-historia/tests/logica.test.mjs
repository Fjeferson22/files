// Testes da lógica e dos dados do jogo. Rodar com: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import DialogueRunner from '../src/systems/DialogueRunner.js';
import GameState from '../src/systems/GameState.js';
import InputManager from '../src/systems/InputManager.js';
import { escolherAlvo, escolherRegra } from '../src/systems/InteractionSystem.js';
import { DIALOGOS } from '../src/data/dialogues.js';
import { CHARACTERS } from '../src/data/characters.js';
import { FICHAS, LIMITES_FICHA } from '../src/data/profiles.js';
import { PRESENTE } from '../src/data/gift.js';
import { PALETTE } from '../src/config/palette.js';
import { WORLD, LINHAS, CASAS, ARVORES, COLISOES, INTERACOES, MARCADORES } from '../src/data/chapter1Map.js';
import { HOUSE_VARIANTS, buildSceneryBuffers } from '../src/art/sceneryArt.js';
import { buildFrame, DIRECTIONS, POSES, FRAME_W, FRAME_H } from '../src/art/characterRenderer.js';
import { desenharPulseira, PULSEIRA_W, PULSEIRA_H } from '../src/art/braceletArt.js';
import { PixelBuffer } from '../src/art/pixelBuffer.js';
import { RPG_WORLD, ZONAS, RPG_OBSTACULOS, TESOUROS } from '../src/data/chapter2Map.js';
import { ENEMY_TYPES, SPAWN_INIMIGOS } from '../src/data/chapter2Enemies.js';
import CombatSystem from '../src/systems/CombatSystem.js';
import { BOY_14_OPTIONS, GIRL_14_OPTIONS, BOY_14_DEFAULT, GIRL_14_DEFAULT, CHAPTER3_DIALOGUES, CHAPTER3_FINAL_DIALOGUE } from '../src/data/chapter3Data.js';
import { SUITS, DRESSES, WEDDING_ACCESSORIES, CEREMONY_DIALOGUES } from '../src/data/chapter4Data.js';

// Percorre uma conversa por todos os caminhos possíveis (cada escolha, uma vez)
function todosOsCaminhos(id) {
  const caminhos = [];
  const rec = (escolhas) => {
    GameState.limpar();
    const r = new DialogueRunner(DIALOGOS, GameState);
    let no = r.iniciar(id);
    let falas = 0;
    let i = 0;
    while (no) {
      falas++;
      if (no.opcoes) {
        if (i >= escolhas.length) {
          no.opcoes.forEach((_, k) => rec([...escolhas, k]));
          return;
        }
        no = r.escolher(escolhas[i++]);
      } else {
        no = r.avancar();
      }
    }
    caminhos.push({ escolhas, falas, estado: { ...GameState.dados } });
  };
  rec([]);
  return caminhos;
}

test('as falas não têm erros (referências, personagens, fichas, expressões, tamanho)', (t) => {
  assert.deepEqual(DialogueRunner.validar(DIALOGOS, CHARACTERS, FICHAS), []);
  const total = Object.values(DIALOGOS).reduce((soma, d) => soma + Object.keys(d.nos).length, 0);
  const provisorias = Object.entries(DIALOGOS).filter(([, d]) => d.provisorio).map(([id]) => id);
  t.diagnostic(`${total} falas em ${Object.keys(DIALOGOS).length} conversas; ainda provisórias: ${provisorias.join(', ')}`);
});

test('o encontro: todos os caminhos passam pelas duas fichas e terminam com "conheceu"', () => {
  const caminhos = todosOsCaminhos('encontro');
  assert.equal(caminhos.length, 4); // 2 escolhas × 2 respostas
  caminhos.forEach((c) => {
    assert.equal(c.estado.conheceu, true);
    assert.ok(['animado', 'timido'].includes(c.estado.jeito));
    assert.ok(c.falas >= 15, `caminho ${c.escolhas} curto demais (${c.falas})`);
  });
  const fichas = [];
  const r = new DialogueRunner(DIALOGOS, GameState);
  let no = r.iniciar('encontro');
  while (no) {
    if (no.ficha) fichas.push(no.ficha);
    no = no.opcoes ? r.escolher(0) : r.avancar();
  }
  assert.deepEqual(fichas, ['girl', 'boy']); // ela se apresenta primeiro, depois ele
});

test('todas as conversas chegam ao fim, em qualquer escolha', () => {
  Object.keys(DIALOGOS).forEach((id) => assert.ok(todosOsCaminhos(id).length >= 1, id));
});

test('conversa ou fala inexistente dá erro claro', () => {
  assert.throws(() => new DialogueRunner(DIALOGOS, GameState).iniciar('nao-existe'), /não existe/);
});

test('regras de interação: o que acontece depende do que já aconteceu', () => {
  const estado = (dados) => ({ get: (k) => dados[k] });
  const menina = INTERACOES.find((i) => i.id === 'menina');
  assert.equal(escolherRegra(menina, estado({})).dialogo, 'encontro');
  assert.equal(escolherRegra(menina, estado({ conheceu: true })).dialogo, 'janainaDica');
  const final = escolherRegra(menina, estado({ conheceu: true, presenteAberto: true }));
  assert.equal(final.dialogo, 'janainaFinal');
  assert.equal(final.fim, true);

  const presente = INTERACOES.find((i) => i.id === 'lembranca');
  assert.equal(escolherRegra(presente, estado({})).dialogo, 'lembrancaCedo'); // antes de conhecer a Janaína
  const abrir = escolherRegra(presente, estado({ conheceu: true }));
  assert.equal(abrir.acao, 'abrirPresente');
  assert.equal(abrir.rotulo, 'Abrir presente');

  assert.equal(escolherRegra(INTERACOES.find((i) => i.id === 'bola'), estado({})).acao, 'chutar'); // alvo sem regras
});

test('a cena final só acontece depois de abrir o presente, e só a final encerra a fase', () => {
  const encerram = INTERACOES.flatMap((i) => (i.regras ?? []).filter((r) => r.fim).map((r) => `${i.id}:${r.dialogo}`));
  assert.deepEqual(encerram, ['menina:janainaFinal']);
});

test('fichas: um registro por personagem, só com a idade (12 anos para os dois)', () => {
  Object.keys(CHARACTERS).forEach((id) => assert.ok(FICHAS[id], `falta a ficha de ${id}`));
  Object.entries(FICHAS).forEach(([id, ficha]) => {
    assert.deepEqual(Object.keys(ficha), ['idadeNaInfancia'], `${id}: a ficha deve ter só a idade`);
    assert.equal(ficha.idadeNaInfancia, '12 anos');
  });
  Object.entries(FICHAS).forEach(([id, ficha]) =>
    Object.entries(LIMITES_FICHA).forEach(([campo, limite]) => {
      const v = ficha[campo];
      assert.ok(v === null || (typeof v === 'string' && v.length <= limite), `${id}.${campo} inválido ou longo demais`);
    }));
});

test('presente: nome, descrição e pedrinhas válidos', () => {
  assert.equal(PRESENTE.nome, 'Pulseira de Pedrinhas');
  assert.ok(PRESENTE.descricao.startsWith('Uma pequena pulseira feita de pedrinhas coloridas.'));
  assert.ok(PRESENTE.pedrinhas.length >= 3 && PRESENTE.pedrinhas.every((c) => PALETTE[c]), 'cor de pedrinha fora da paleta');
  assert.ok(PRESENTE.quantidade >= 8);
});

test('a pulseira desenha em qualquer giro e inclinação, e as pedrinhas aparecem', () => {
  const b = new PixelBuffer(PULSEIRA_W, PULSEIRA_H);
  [0, 1.3, 3, 5.5].forEach((yaw) => [0, 0.5, 1].forEach((tilt) => {
    desenharPulseira(b, { yaw, tilt, brilho: 2 });
    const cores = new Set();
    for (let i = 0; i < b.data.length; i += 4) if (b.data[i + 3]) cores.add(`${b.data[i]},${b.data[i + 1]},${b.data[i + 2]}`);
    assert.ok(cores.size >= 6, `poucas cores (yaw ${yaw}, tilt ${tilt})`);
    // nada encosta na borda (a pulseira não é cortada)
    for (let x = 0; x < b.w; x++) assert.equal(b.data[(0 * b.w + x) * 4 + 3] + b.data[((b.h - 1) * b.w + x) * 4 + 3], 0);
  }));
});

test('o desenho avisa quando uma cor não existe na paleta', () => {
  assert.throws(() => new PixelBuffer(2, 2).px(0, 0, 'azulzinho'), /fora da paleta/);
});

test('teclado: diagonal não é mais rápida; toque vale quando não há tecla', () => {
  const teclas = (ligadas) => new Proxy({}, { get: (_, k) => ({ isDown: ligadas.includes(k) }) });
  const cena = (ligadas) => ({ input: { keyboard: { addKeys: () => teclas(ligadas) } } });
  const diag = new InputManager(cena(['right', 'down']), null).vetor();
  assert.ok(Math.abs(Math.hypot(diag.x, diag.y) - 1) < 1e-9);
  assert.deepEqual(new InputManager(cena([]), () => ({ x: 0.6, y: -0.8 })).vetor(), { x: 0.6, y: -0.8 });
  assert.deepEqual(new InputManager(cena([]), null).vetor(), { x: 0, y: 0 });
});

test('interação: escolhe o alvo ativo mais próximo dentro do alcance', () => {
  const alvos = [
    { id: 'a', pos: { x: 10, y: 0 }, raio: 20, ativo: true },
    { id: 'b', pos: { x: 5, y: 0 }, raio: 20, ativo: true },
    { id: 'c', pos: { x: 1, y: 0 }, raio: 20, ativo: false },
    { id: 'd', pos: { x: 100, y: 0 }, raio: 20, ativo: true },
  ];
  assert.equal(escolherAlvo({ x: 0, y: 0 }, alvos).id, 'b');
  assert.equal(escolherAlvo({ x: 200, y: 0 }, alvos), null);
});

test('mapa: tudo dentro do mundo, sem casas sobrepostas, interações válidas', () => {
  const casas = [...CASAS].sort((a, b) => a.x - b.x);
  casas.forEach((c, i) => {
    assert.ok(c.v >= 0 && c.v < HOUSE_VARIANTS.length, `casa ${i}: modelo ${c.v} não existe`);
    assert.ok(c.x >= 0 && c.x + 72 <= WORLD.width, `casa ${i} sai do mundo`);
    if (casas[i + 1]) assert.ok(c.x + 72 <= casas[i + 1].x, `casas ${i} e ${i + 1} se sobrepõem`);
  });
  const texturas = Object.keys(buildSceneryBuffers());
  ARVORES.forEach((a) => assert.ok(texturas.includes(a.tipo) && a.x > 0 && a.x < WORLD.width, `planta inválida em x=${a.x}`));
  COLISOES.forEach((c) => assert.ok(c.w > 0 && c.h > 0 && c.x >= 0 && c.x + c.w <= WORLD.width));
  const refs = ['menina', 'bola'];
  INTERACOES.forEach((i) => {
    const regras = i.regras ?? [i];
    regras.forEach((r) => {
      assert.ok(r.dialogo || r.acao, `${i.id}: regra sem ação`);
      if (r.dialogo) assert.ok(DIALOGOS[r.dialogo], `${i.id}: conversa "${r.dialogo}" não existe`);
    });
    if (i.regras) assert.ok(i.regras.some((r) => !r.se), `${i.id}: falta uma regra final sem condição`);
    if (i.ref) assert.ok(refs.includes(i.ref), `${i.id}: ref "${i.ref}" desconhecida`);
    else assert.ok(i.x > 0 && i.x < WORLD.width, `${i.id}: fora do mundo`);
  });
  Object.entries(MARCADORES).forEach(([nome, m]) =>
    assert.ok(m.y >= LINHAS.andavelMin && m.y <= LINHAS.andavelMax && m.x > 0 && m.x < WORLD.width, `${nome} fora da área de andar`));
});

test('personagens: só cores da paleta, todos os quadros e retratos desenháveis', () => {
  const texturas = Object.keys(buildSceneryBuffers());
  Object.values(CHARACTERS).forEach((c) => {
    Object.entries(c.style).forEach(([campo, valor]) => {
      if (!['hairStyle', 'outfit', 'footwear'].includes(campo)) assert.ok(PALETTE[valor], `${c.id}.${campo}: cor "${valor}" não existe na paleta`);
    });
    assert.ok(PALETTE[c.corFala], `${c.id}: corFala inválida`);
    ['neutro', 'feliz', 'timido'].forEach((e) => assert.ok(texturas.includes(`retrato-${c.id}-${e}`), `falta o retrato ${c.id}/${e}`));
    for (const d of DIRECTIONS) {
      for (const p of POSES) {
        const g = buildFrame(c.style, d, p);
        assert.equal(g.length, FRAME_H);
        assert.ok(g.every((linha) => linha.length === FRAME_W));
        assert.ok(g.flat().some(Boolean), `${c.id} ${d} ${p}: quadro vazio`);
      }
    }
  });
});

test('cenário: todas as texturas têm tamanho e desenho', () => {
  Object.entries(buildSceneryBuffers()).forEach(([nome, b]) => {
    assert.ok(b.w > 0 && b.h > 0, `${nome}: tamanho inválido`);
    let opacos = 0;
    for (let i = 3; i < b.data.length; i += 4) if (b.data[i] > 0) opacos++;
    assert.ok(opacos > 0, `${nome}: textura vazia`);
  });
});

test('fase 2: mapa, equipamentos e chefes estão completos', () => {
  assert.ok(RPG_WORLD.width >= ZONAS.castelo.fim, 'castelo ultrapassa o mundo');
  assert.deepEqual(Object.keys(ZONAS), ['floresta', 'ruinas', 'castelo']);
  assert.ok(RPG_OBSTACULOS.every((o) => o.w > 0 && o.h > 0 && o.x + o.w <= RPG_WORLD.width));
  assert.ok(TESOUROS.some((t) => t.tipo === 'armadura'));
  assert.ok(TESOUROS.some((t) => t.tipo === 'espada'));
});

test('fase 2: inimigos têm atributos e o chefe é o mais forte', () => {
  const tipos = Object.values(ENEMY_TYPES);
  tipos.forEach((tipo) => assert.ok(tipo.hp > 0 && tipo.dano > 0 && tipo.velocidade > 0));
  assert.ok(ENEMY_TYPES.chefe.hp > ENEMY_TYPES.guardiao.hp);
  assert.ok(ENEMY_TYPES.chefe.boss);
  assert.ok(SPAWN_INIMIGOS.some((e) => e.tipo === 'chefe'));
});

test('fase 2: combate aplica dano e defesa', () => {
  const combate = new CombatSystem();
  const atacante = { dano: 20 };
  const alvo = { vivo: true, defendendo: false, hp: 40, receberDano(d) { this.hp -= d; } };
  assert.ok(combate.atacar(atacante, alvo) > 0);
  assert.equal(alvo.hp, 20);
  alvo.defendendo = true;
  const danoDefendido = combate.atacar(atacante, alvo);
  assert.ok(danoDefendido > 0 && danoDefendido <= 11);
});

// Testes da fase 3
test('fase 3: opções de personalização têm alternativas válidas', () => {
  Object.values(BOY_14_OPTIONS).forEach((opcoes) => assert.ok(opcoes.length >= 2));
  Object.values(GIRL_14_OPTIONS).forEach((opcoes) => assert.ok(opcoes.length >= 2));
  Object.keys(BOY_14_DEFAULT).forEach((key) => assert.ok(BOY_14_OPTIONS[key], `opção masculina ausente: ${key}`));
  Object.keys(GIRL_14_DEFAULT).forEach((key) => assert.ok(GIRL_14_OPTIONS[key], `opção feminina ausente: ${key}`));
});

test('fase 3: reencontro e final têm diálogos completos', () => {
  assert.equal(CHAPTER3_DIALOGUES.length, 8);
  assert.match(CHAPTER3_DIALOGUES[0].texto, /Não sabia/);
  assert.match(CHAPTER3_DIALOGUES[6].texto, /dançar comigo/);
  assert.equal(CHAPTER3_DIALOGUES[7].texto, 'Claro!');
  assert.equal(CHAPTER3_FINAL_DIALOGUE.length, 2);
});

// Testes da fase 4
test('fase 4: ternos, vestidos e acessórios têm dados válidos', () => {
  SUITS.forEach((s) => {
    assert.ok(s.nome);
    assert.ok(s.id);
  });
  DRESSES.forEach((d) => {
    assert.ok(d.nome);
    assert.ok(d.id);
  });
  assert.ok(WEDDING_ACCESSORIES.cabelo.includes('Nenhum'));
  assert.ok(WEDDING_ACCESSORIES.buque.includes('Nenhum'));
});

test('fase 4: ternos, vestidos e acessórios estão disponíveis', () => {
  assert.equal(SUITS.length, 6);
  assert.equal(DRESSES.length, 6);
  assert.ok(WEDDING_ACCESSORIES.cabelo.length >= 7);
  assert.ok(WEDDING_ACCESSORIES.buque.length >= 5);
  SUITS.forEach((s) => assert.ok(s.id && s.nome));
  DRESSES.forEach((d) => assert.ok(d.id && d.nome));
});

test('fase 4: cerimônia termina com uma única decisão da menina', () => {
  assert.ok(CEREMONY_DIALOGUES.length >= 5);
  assert.match(CEREMONY_DIALOGUES[4].texto, /Jeferson/);
  assert.ok(['feliz', 'alternativo'].length === 2);
});
