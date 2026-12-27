#!/usr/bin/env node
// Prueba una lección generada en un navegador real (Playwright + Chromium).
// Uso: node .claude/skills/nueva-leccion/scripts/probar.js <número o id> <carpeta para capturas>
// Levanta su propio servidor local y lo cierra al terminar. Sale con código 1 si algo falla.
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');

const RAIZ = path.resolve(__dirname, '../../../..');
const [clave, salida] = process.argv.slice(2);
if (!clave || !salida) { console.error('Uso: probar.js <número o id> <carpeta para capturas>'); process.exit(2); }
const datos = new Function(fs.readFileSync(path.join(RAIZ, 'js/temas-data.js'), 'utf8') + ';return COURS_DATA')();
const tema = datos.sections.flatMap(s => s.topics).find(t => t.id === clave || t.num === clave.replace(/^0+/, ''));
if (!tema || tema.status !== 'ready') { console.error(`La lección ${clave} no existe o no está generada.`); process.exit(2); }

const fallos = [];
const ver = (ok, texto, detalle = '') => {
  console.log(`${ok ? 'OK   ' : 'FALLO'} ${texto}${ok || !detalle ? '' : ' → ' + detalle}`);
  if (!ok) fallos.push(texto);
};
const TIPOS = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.png': 'image/png', '.pdf': 'application/pdf' };
const servidor = http.createServer((req, res) => {
  const f = path.join(RAIZ, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': (TIPOS[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8' });
  fs.createReadStream(f).pipe(res);
});

// Texto con contraste inferior a 4.5:1 sobre su fondo
const contraste = () => {
  const x = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const rgba = s => { x.clearRect(0, 0, 1, 1); x.fillStyle = s; x.fillRect(0, 0, 1, 1); return x.getImageData(0, 0, 1, 1).data; };
  const lum = d => [0.2126, 0.7152, 0.0722].reduce((t, k, i) => { const v = d[i] / 255; return t + k * (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); }, 0);
  const malos = new Set();
  for (const e of document.querySelectorAll('body *')) {
    if (!e.offsetParent || !([...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) || e.matches('input'))) continue;
    let fondo = [255, 255, 255];
    for (let a = e; a; a = a.parentElement) { const v = rgba(getComputedStyle(a).backgroundColor); if (v[3] > 229) { fondo = v; break; } }
    const [a, b] = [lum(rgba(getComputedStyle(e).color)), lum(fondo)];
    const r = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    if (r < 4.5) malos.add(`${e.tagName}.${e.className} ${r.toFixed(1)}`);
  }
  return [...malos];
};

(async () => {
  fs.mkdirSync(salida, { recursive: true });
  await new Promise(r => servidor.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${servidor.address().port}/`;
  const nav = await chromium.launch();
  try {
    const p = await nav.newPage({ viewport: { width: 1280, height: 900 } });
    const errores = [];
    p.on('pageerror', e => errores.push(e.message));
    p.on('dialog', d => d.accept());

    await p.goto(base + 'index.html', { waitUntil: 'load' });
    ver(await p.locator(`a.topic-card[href="${tema.url}"]`).count() === 1, 'la tarjeta del portal enlaza con la lección');

    await p.goto(base + tema.url, { waitUntil: 'load' });
    const r = await p.evaluate(() => {
      const o = { fallidas: [], total: 0, vacias: 0, falsas: 0 };
      const poner = (i, v) => { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); };
      const campos = [...document.querySelectorAll('.input-profrance[data-answers]')];
      const bloque = i => i.closest('.exercise-block').id;
      for (const i of campos) {
        poner(i, ''); checkExercise(bloque(i)); if (i.classList.contains('is-correct')) o.vacias++;
        poner(i, 'zzz'); checkExercise(bloque(i)); if (i.classList.contains('is-correct')) o.falsas++;
        for (const a of i.dataset.answers.split('|')) {
          o.total++; poner(i, a.toUpperCase().replace(/'/g, '’')); checkExercise(bloque(i));
          if (!i.classList.contains('is-correct')) o.fallidas.push(a);
        }
        if (i.placeholder !== '...' && !/^\d+\.\.\.$|^\(.+ \/ .+\)$/.test(i.placeholder)) o.fallidas.push('pista visible: ' + i.placeholder);
      }
      o.n = campos.length;
      o.progreso = document.getElementById('globalProgressScore').textContent;
      o.js = [...document.querySelectorAll('[onclick]')].filter(e => typeof e.onclick !== 'function').length;
      o.marcas = [...document.querySelectorAll('body *')].filter(e => !e.children.length && !/SCRIPT|STYLE/.test(e.tagName) && /\*|~~|\[\[|\{\{|undefined/.test(e.textContent)).map(e => e.textContent.slice(0, 50));
      return o;
    });
    ver(r.n > 0 && !r.fallidas.length, `se aceptan las respuestas previstas (${r.n} huecos, ${r.total} variantes)`, r.fallidas.join(', '));
    ver(!r.vacias && !r.falsas, 'se rechazan respuestas vacías o inventadas');
    ver(r.progreso.startsWith(`${r.n} / ${r.n} `), 'la barra de progreso llega al total', r.progreso);
    ver(!r.js, 'los botones no tienen código roto', String(r.js));
    ver(!r.marcas.length, 'no quedan marcas de formato a la vista', r.marcas.join(' | '));

    const texto = p.locator('textarea[data-essay-key]').first();
    const hayTexto = await texto.count();
    if (hayTexto) await texto.fill('un deux trois');
    await p.reload({ waitUntil: 'load' });
    ver(await p.locator('.input-profrance[data-answers]').first().inputValue() !== '' && (!hayTexto || await texto.inputValue() === 'un deux trois'), 'las respuestas se conservan al recargar');

    for (const w of [375, 768, 1280]) {
      await p.setViewportSize({ width: w, height: 900 });
      const ancho = await p.evaluate(() => document.documentElement.scrollWidth);
      ver(ancho <= w, `sin desplazamiento horizontal a ${w} px`, String(ancho));
    }
    for (const modo of ['light', 'dark']) {
      await p.evaluate(m => localStorage.setItem('french_grammar_theme', m), modo);
      await p.reload({ waitUntil: 'load' });
      await p.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; }));
      await p.waitForTimeout(400);
      const malos = await p.evaluate(contraste);
      ver(!malos.length, `contraste suficiente en modo ${modo === 'dark' ? 'oscuro' : 'claro'}`, malos.slice(0, 6).join('; '));
    }
    for (const h of await p.$$eval('.bottom-lesson-nav a', a => a.map(x => x.href))) ver((await p.request.get(h)).status() === 200, `enlace de navegación ${path.basename(h)}`);
    ver(!errores.length, 'sin errores de JavaScript', errores.join(' | '));

    // Capturas para revisarlas a la vista
    await p.evaluate(() => { localStorage.clear(); });
    await p.reload({ waitUntil: 'networkidle' });
    let n = 0;
    for (const sel of ['body', '#sec-tableau', '#sec-contrastes', '#sec-alertes', '#sec-exercices-livre', '#sec-exercices-gradues', '.exercise-block .profrance-details >> nth=-1']) {
      await p.locator(sel).first().evaluate(e => e.scrollIntoView({ block: 'start' }));
      await p.waitForTimeout(200);
      await p.screenshot({ path: path.join(salida, `${++n}.png`) });
    }
    await p.setViewportSize({ width: 375, height: 812 });
    await p.locator('#sec-exercices-gradues').evaluate(e => e.scrollIntoView({ block: 'start' }));
    await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(salida, `${++n}-movil.png`) });
    console.log(`\n${n} capturas en ${salida}`);
  } finally {
    await nav.close();
    servidor.close();
  }
  console.log(fallos.length ? `${fallos.length} comprobaciones fallidas` : 'Todo correcto');
  process.exit(fallos.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
