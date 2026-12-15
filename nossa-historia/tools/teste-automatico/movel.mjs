import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const say = (...a) => console.log(...a);
const browser = await puppeteer.launch({
  args: [...chromium.args, '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  executablePath: await chromium.executablePath(), headless: 'shell',
});
const page = await browser.newPage();
const logs = [];
page.on('console', (m) => { if (m.type() !== 'log') logs.push(`[${m.type()}] ${m.text()}`); });
page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`));
const ev = (fn, ...a) => page.evaluate(fn, ...a);
const chapter = () => ev(() => { const s = __game.scene.getScene('Chapter1Scene'); return { x: Math.round(s.menino.x), y: Math.round(s.menino.y), alvo: s.interacao?.alvo?.id ?? null, travado: s.travado }; });
const dlg = () => ev(() => { const d = __game.scene.getScene('UIScene').dialogo; return { ativo: d.ativo, opcoes: d.caixa.temOpcoes }; });
const salvo = () => ev(() => JSON.parse(localStorage.getItem('nossa-historia:save:v1') ?? '{}'));

await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await page.goto('http://localhost:4173/#teste', { waitUntil: 'load' }); await sleep(2500);
say('retrato → aviso de girar visível:', await ev(() => getComputedStyle(document.getElementById('rotate-hint')).display));
await page.setViewport({ width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true, isLandscape: true }); await sleep(1200);
const c = await ev(() => { const r = document.querySelector('canvas').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width }; });
const sc = c.w / 320; const gx = (x) => c.x + x * sc, gy = (y) => c.y + y * sc;
const tocar = (x, y) => page.touchscreen.tap(gx(x), gy(y));

async function conversar(max = 120) {  // avança por toque; escolhas pela API
  for (let i = 0; i < max; i++) {
    const d = await dlg(); if (!d.ativo) return i;
    if (d.opcoes) await ev(() => { const u = __game.scene.getScene('UIScene'); u.dialogo.escolher(u.dialogo.caixa.indice); });
    else await tocar(160, 125);
    await sleep(500);
  }
  return -1;
}
async function arrastar(dx, dy, ms) {
  const h = await page.touchscreen.touchStart(gx(60), gy(130));
  await (h?.move ? h.move(gx(60) + dx, gy(130) + dy) : page.touchscreen.touchMove(gx(60) + dx, gy(130) + dy));
  await sleep(ms); await (h?.end ? h.end() : page.touchscreen.touchEnd());
}

await tocar(160, 90); await sleep(1200);
for (let i = 0; i < 40 && !(await dlg()).ativo; i++) await sleep(250);
say('fala inicial por toque, passos:', await conversar(20));
const a = await chapter(); await arrastar(40, 0, 900); const b = await chapter();
say('joystick: menino andou', a.x, '→', b.x);

// teleporta para perto da Janaína: a apresentação começa sozinha; avança por toque (fichas incluídas)
await ev(() => __game.scene.getScene('Chapter1Scene').menino.body.reset(200, 116)); await sleep(900);
say('apresentação começou sozinha:', (await dlg()).ativo, '· passos:', await conversar(140), '· salvo:', JSON.stringify(await salvo()));
await page.screenshot({ path: '/tmp/m2_apos_encontro.png' });

// teleporta para o presente: aparece a pílula "Abrir presente"
await ev(() => __game.scene.getScene('Chapter1Scene').menino.body.reset(650, 121)); await sleep(900);
const btn = await ev(() => { const u = __game.scene.getScene('UIScene').botaoAcao; return { pilula: u.pilula.alpha, redondo: u.redondo.alpha, texto: u.texto.text }; });
say('botão do presente:', JSON.stringify(btn)); await page.screenshot({ path: '/tmp/m2_botao_presente.png' });
await tocar(260, 148); await sleep(1500);
say('janela aberta pelo toque:', await ev(() => __game.scene.getScene('UIScene').presente.aberto));
for (let i = 0; i < 60 && !(await ev(() => __game.scene.getScene('UIScene').presente.pronto)); i++) await sleep(250);
await page.screenshot({ path: '/tmp/m2_janela.png' });
const y0 = await ev(() => __game.scene.getScene('UIScene').presente.yaw);
const h = await page.touchscreen.touchStart(gx(84), gy(94)); await (h?.move ? h.move(gx(84) + 60, gy(94) + 20) : page.touchscreen.touchMove(gx(84) + 60, gy(94) + 20)); await sleep(200);
const y1 = await ev(() => __game.scene.getScene('UIScene').presente.yaw); await (h?.end ? h.end() : page.touchscreen.touchEnd());
say('arrastar com o dedo gira a pulseira:', y0 !== y1);
await tocar(84, 160); await sleep(1000);
say('janela fechou pelo botão "Fechar":', !(await ev(() => __game.scene.getScene('UIScene').presente.aberto)));
await sleep(1500); say('fala depois de fechar, passos:', await conversar(20), '· jogo continua:', await ev(() => __game.scene.isActive('Chapter1Scene')));
say('\nmensagens de erro/aviso:', logs.join('\n') || 'nenhuma');
await browser.close();
