import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const say = (...a) => console.log(...a);
const browser = await puppeteer.launch({
  args: [...chromium.args, '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  executablePath: await chromium.executablePath(), headless: 'shell', defaultViewport: { width: 960, height: 540 },
});
const page = await browser.newPage();
const logs = [];
page.on('console', (m) => { if (m.type() !== 'log') logs.push(`[${m.type()}] ${m.text()}`); });
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`));
const shot = (nome) => page.screenshot({ path: `/tmp/e2e_${nome}.png` });
const ev = (fn, ...a) => page.evaluate(fn, ...a);
const pos = () => ev(() => { const s = __game.scene.getScene('Chapter1Scene'); return { x: Math.round(s.menino.x), y: Math.round(s.menino.y), f: s.menino.facing }; });
const ativa = (nome) => ev((n) => __game.scene.isActive(n), nome);
const alvo = () => ev(() => { const i = __game.scene.getScene('Chapter1Scene').interacao; return i?.alvo ? { id: i.alvo.id, rotulo: i.rotulo ?? null } : null; });
const dlg = () => ev(() => { const u = __game.scene.getScene('UIScene'); const d = u.dialogo; return d ? { ativo: d.ativo, modo: d.modo, opcoes: d.caixa.temOpcoes, digitando: d.caixa.digitando, ficha: u.fichaCard.ativo, revelando: u.fichaCard.revelando } : null; });
const salvo = () => ev(() => JSON.parse(localStorage.getItem('nossa-historia:save:v1') ?? '{}'));
const teclas = { ArrowRight: 0, ArrowLeft: 0, ArrowDown: 0, ArrowUp: 0 };
const parar = { ArrowRight: 0, ArrowLeft: 0, ArrowDown: 0, ArrowUp: 0 };
async function setKeys(w) { for (const [k, d] of Object.entries(w)) if (!!teclas[k] !== d) { await (d ? page.keyboard.down(k) : page.keyboard.up(k)); teclas[k] = d ? 1 : 0; } }
async function andar(x, y, tol = 2, max = 25000) {
  const t0 = Date.now(); let ult = await pos(), desde = Date.now();
  while (Date.now() - t0 < max) {
    const p = await pos(); const dx = x - p.x, dy = y - p.y;
    if ((await dlg())?.ativo) { await setKeys(parar); return { interrompido: 'conversa', em: p }; }
    if (Math.abs(dx) <= tol && Math.abs(dy) <= tol) break;
    await setKeys({ ArrowRight: dx > tol, ArrowLeft: dx < -tol, ArrowDown: dy > tol, ArrowUp: dy < -tol });
    await sleep(30);
    if (Math.hypot(p.x - ult.x, p.y - ult.y) > 0.4) { ult = p; desde = Date.now(); }
    else if (Date.now() - desde > 1500) { await setKeys(parar); return { bloqueado: true, em: p }; }
  }
  await setKeys(parar); await sleep(120);
  return { bloqueado: false, em: await pos() };
}
let fichas = 0, opcoes = 0, falas = 0;
async function conversar(max = 90, fotos = false) {  // avança até acabar; escolhe a 2ª resposta se houver escolha
  for (let i = 0; i < max; i++) {
    await sleep(450); const d = await dlg();
    if (!d?.ativo) return i;
    if (d.modo === 'ficha') {
      if (fotos && !d.revelando && fichas < 2) { fichas++; await shot(`ficha${fichas}`); }
      await page.keyboard.press('Space'); continue;
    }
    if (d.opcoes) { await page.keyboard.press('ArrowDown'); await sleep(120); if (fotos && opcoes < 2) { opcoes++; await shot(`opcoes${opcoes}`); } await page.keyboard.press('Enter'); continue; }
    if (fotos && !d.digitando && falas === 1) await shot('retrato'); if (!d.digitando) falas++;
    await page.keyboard.press('Space');
  }
  return -1;
}
const passo = async (nome, fn) => { try { say(`\n== ${nome}`); await fn(); } catch (e) { say('  FALHOU:', e.message); } };

await passo('abrir o jogo', async () => {
  await page.goto((process.env.URL ?? 'http://localhost:4173/') + '#teste', { waitUntil: 'load' }); await sleep(2500); await shot('01_titulo');
  say('  cena:', (await ativa('TitleScene')) ? 'Title' : '??');
});
await passo('começar → abertura → fala inicial', async () => {
  await page.mouse.click(480, 270); await sleep(1300); await shot('02_abertura');
  for (let i = 0; i < 40 && !(await dlg())?.ativo; i++) await sleep(250);
  await sleep(1200); await shot('03_inicio'); say('  fala inicial ativa:', JSON.stringify(await dlg()));
  say('  passos:', await conversar(20)); await shot('04_rua'); say('  menino em', JSON.stringify(await pos()));
});
await passo('casa de porta verde e caixa de correio', async () => {
  say('  ', JSON.stringify(await andar(60, 116))); say('  alvo:', JSON.stringify(await alvo()));
  await page.keyboard.press('Space'); say('  casa, passos:', await conversar(20));
  say('  ', JSON.stringify(await andar(80, 116))); say('  alvo:', JSON.stringify(await alvo()));
  await page.keyboard.press('Space'); await sleep(900); await shot('05_narracao'); say('  caixa, passos:', await conversar(20));
});
await passo('chegar perto da Janaína: a apresentação começa sozinha', async () => {
  say('  ', JSON.stringify(await andar(236, 116, 2, 14000))); await sleep(600);
  say('  conversa ativa:', JSON.stringify(await dlg()));
  say('  passos:', await conversar(120, true)); say('  salvo:', JSON.stringify(await salvo()));
  await sleep(800); await shot('06_depois_do_encontro');
});
await passo('bicicleta, pipa e bola', async () => {
  say('  ', JSON.stringify(await andar(240, 123))); say('  ', JSON.stringify(await andar(332, 123)));
  say('  alvo:', JSON.stringify(await alvo())); await page.keyboard.press('Space'); say('  bicicleta, passos:', await conversar(20));
  say('  ', JSON.stringify(await andar(440, 123))); say('  alvo:', JSON.stringify(await alvo()));
  const antes = await ev(() => ({ ...__game.scene.getScene('Chapter1Scene').bolaPe }));
  await page.keyboard.press('KeyE'); await sleep(1100);
  const depois = await ev(() => ({ ...__game.scene.getScene('Chapter1Scene').bolaPe }));
  say('  bola:', Math.round(antes.x), '→', Math.round(depois.x));
  say('  ', JSON.stringify(await andar(532, 116))); say('  alvo:', JSON.stringify(await alvo())); await page.keyboard.press('Space'); say('  pipa, passos:', await conversar(20));
  say('  ', JSON.stringify(await andar(630, 116))); say('  alvo:', JSON.stringify(await alvo())); await page.keyboard.press('Space'); say('  amarelinha, passos:', await conversar(20));
});
await passo('o presente: "Abrir presente" → janela especial', async () => {
  say('  ', JSON.stringify(await andar(650, 123))); say('  ', JSON.stringify(await andar(650, 121)));
  say('  alvo:', JSON.stringify(await alvo())); await sleep(300); await shot('07_abrir_presente');
  await page.keyboard.press('Space'); await sleep(1500); await shot('08_revelando');
  say('  janela aberta:', await ev(() => __game.scene.getScene('UIScene').presente.aberto));
  for (let i = 0; i < 60 && !(await ev(() => __game.scene.getScene('UIScene').presente.pronto)); i++) await sleep(250);
  say('  pronta (texto completo):', await ev(() => __game.scene.getScene('UIScene').presente.pronto)); await shot('09_janela_presente');
  const antes = await ev(() => { const p = __game.scene.getScene('UIScene').presente; return { yaw: p.yaw, tilt: p.tilt }; });
  await page.mouse.move(252, 282); await page.mouse.down(); await page.mouse.move(330, 310, { steps: 8 }); await sleep(150); await shot('10_girando'); await page.mouse.up();
  const depois = await ev(() => { const p = __game.scene.getScene('UIScene').presente; return { yaw: p.yaw, tilt: p.tilt }; });
  say('  arrastar mudou o giro e a inclinação:', depois.yaw !== antes.yaw, depois.tilt !== antes.tilt);
  say('  menino parado durante a janela:', JSON.stringify(await pos()));
  await page.keyboard.press('Escape'); await sleep(900);
  say('  fechou:', !(await ev(() => __game.scene.getScene('UIScene').presente.aberto)), '· salvo:', JSON.stringify(await salvo()));
  await sleep(1200); await shot('11_depois_de_fechar'); say('  fala depois de fechar:', JSON.stringify(await dlg())); say('  passos:', await conversar(20));
  say('  ainda jogando (Chapter1 ativa):', await ativa('Chapter1Scene'), '· EndScene:', await ativa('EndScene'));
});
await passo('continuar jogando e voltar à Janaína: cena final', async () => {
  say('  ', JSON.stringify(await andar(236, 116, 2, 30000))); say('  alvo:', JSON.stringify(await alvo()));
  await page.keyboard.press('Space'); await sleep(900); await shot('12_cena_final'); say('  passos:', await conversar(60));
  await sleep(3500); say('  EndScene ativa:', await ativa('EndScene'), '· Chapter1 ativa:', await ativa('Chapter1Scene'));
  await sleep(6500); await shot('13_final'); say('  salvo:', JSON.stringify(await salvo()));
});
await passo('voltar ao início', async () => { await page.mouse.click(480, 270); await sleep(2200); say('  Title ativa:', await ativa('TitleScene')); });
say('\n== mensagens de erro/aviso do console:'); say(logs.join('\n') || '  nenhuma');
await browser.close();
