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
    const tildes = await p.evaluate(() => {
      const o = { mal: [], n: 0 };
      const quitar = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      for (const i of document.querySelectorAll('.input-profrance[data-answers]')) {
        const todas = i.dataset.answers.split('|');
        for (const a of todas) {
          const v = quitar(a);
          if (v === a || todas.includes(v)) continue;
          o.n++;
          const exigida = /(^|[ '-])(à|[Ll]à|[Oo]ù|[Dd]ès|[Ss]ûr|[Dd]û)(?=$|[ '-])|ée?s?(?=$|[ '-])/.test(a);
          i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); checkExercise(i.closest('.exercise-block').id);
          const nota = i.nextElementSibling;
          if (i.classList.contains('is-correct') === exigida || !nota || !nota.matches('.accent-note')) o.mal.push(v);
          i.value = todas[0]; i.dispatchEvent(new Event('input', { bubbles: true }));
          if (i.nextElementSibling && i.nextElementSibling.matches('.accent-note')) o.mal.push('nota sin borrar: ' + v);
        }
      }
      return o;
    });
    ver(!tildes.mal.length, `las tildes se exigen solo donde cambian la palabra (${tildes.n} casos)`, tildes.mal.join(', '));
    // Bilans: con dos fallos en una lección, la nota baja dos puntos y solo se aconseja esa lección
    const bilan = await p.evaluate(() => {
      const b = document.querySelector('.test-bilan');
      if (!b) return null;
      const bloque = b.closest('.exercise-block'), campos = [...bloque.querySelectorAll('[data-answers]')];
      const visibles = () => [...b.querySelectorAll('li[data-lecon]')].filter(l => l.offsetParent).map(l => l.dataset.lecon + l.querySelector('span').textContent);
      campos.forEach(i => { i.value = i.dataset.answers.split('|')[0]; });
      checkExercise(bloque.id);
      const lleno = b.querySelector('.test-note').textContent + visibles();
      const n = campos.map(i => i.dataset.lecon).find((x, k, t) => t.filter(y => y === x).length > 2);
      const mal = campos.filter(i => i.dataset.lecon === n).slice(0, 2);
      mal.forEach(i => { i.value = 'zzz'; });
      checkExercise(bloque.id);
      const fallos = b.querySelector('.test-note').textContent + visibles();
      mal.forEach(i => { i.value = i.dataset.answers.split('|')[0]; i.dispatchEvent(new Event('input', { bubbles: true })); });
      const t = campos.length;
      return { ok: lleno === `Tu nota: ${t} / ${t}` && fallos === `Tu nota: ${t - 2} / ${t}${n}(2 huecos)` && !b.offsetParent, detalle: lleno + ' | ' + fallos };
    });
    if (bilan) ver(bilan.ok, 'el test da la nota y señala las lecciones que hay que repasar', bilan.detalle);
    const voz = await p.evaluate(() => {
      const original = window.speakText, o = { mudos: [], sin: [] };
      let dicho;
      window.speakText = t => { dicho = t; };
      for (const e of document.querySelectorAll('.fr, .word-pill, .table-pill-prep, .table-pill-adv, .audio-icon-btn, .btn-audio-full')) {
        dicho = ''; e.click();
        if (!/[a-zà-ÿœ0-9]/i.test(dicho) || /[*<>\[\]_~]/.test(dicho)) o.mudos.push(e.textContent.trim().slice(0, 40) + ' → ' + dicho);
      }
      window.speakText = original;
      // Toda cita en cursiva suena, salvo el español (lang="es") y las formas incorrectas (fr-wrong)
      for (const e of document.querySelectorAll('.container em')) {
        const junto = e.nextElementSibling;
        if (!e.matches('.fr, [lang="es"], .fr-wrong') && !e.querySelector('.fr') && !(junto && junto.matches('.audio-icon-btn')) && !e.closest('del')) o.sin.push(e.textContent.trim().slice(0, 40));
      }
      o.n = document.querySelectorAll('.fr').length;
      return o;
    });
    ver(voz.n && !voz.mudos.length && !voz.sin.length, `el francés citado se puede oír (${voz.n} citas)`, [...voz.mudos, ...voz.sin].join(' | '));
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
    await p.setViewportSize({ width: 375, height: 812 });
    const tapados = await p.evaluate(async () => {
      const fab = document.getElementById('miniSommaireFab'), malos = [];
      const espera = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      document.documentElement.style.scrollBehavior = 'auto';
      let vistos = 0;
      for (const b of document.querySelectorAll('.btn-reset-m3, .btn-verify-m3, .audio-icon-btn, .input-profrance')) {
        const r = b.getBoundingClientRect(), f = fab.getBoundingClientRect();
        if (!r.width || r.right <= f.left || r.left >= f.right) continue;
        window.scrollBy(0, r.top + r.height / 2 - (f.top + f.height / 2));
        await espera();
        const q = b.getBoundingClientRect(), x = Math.min(q.right, f.right) - 3, y = q.top + q.height / 2;
        // Lo que queda recortado por una tabla con desplazamiento no se ve: no cuenta
        const pila = document.elementsFromPoint(x, y);
        if (!pila.some(e => b.contains(e))) continue;
        vistos++;
        if (fab.contains(pila[0])) malos.push(b.textContent.trim().slice(0, 20) || b.className);
      }
      window.scrollTo(0, 0); await espera();
      return { malos, vistos, visible: !document.getElementById('miniSommaireWrapper').classList.contains('efface') };
    });
    ver(tapados.vistos && !tapados.malos.length, `el botón flotante no tapa controles en el móvil (${tapados.vistos} comprobados)`, tapados.malos.slice(0, 5).join(' | '));
    await p.setViewportSize({ width: 1280, height: 900 });
    for (const modo of ['light', 'dark']) {
      if (modo === 'dark') await p.click('#themeToggleBtn');
      await p.reload({ waitUntil: 'load' });
      ver(await p.getAttribute('html', 'data-theme') === modo, modo === 'dark' ? 'el botón activa el modo oscuro y se recuerda' : 'la lección se abre en modo claro');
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
    const foto = async (nombre, sel) => {
      const e = p.locator(sel).first();
      if (!await e.count()) return;
      await e.evaluate(x => x.scrollIntoView({ block: 'start' }));
      await p.waitForTimeout(150);
      await p.screenshot({ path: path.join(salida, `${++n}-${nombre}.png`) });
    };
    await foto('inicio', 'body');
    await foto('repaso', '#sec-repaso .exercise-items-list');
    await foto('tabla', '#sec-tableau');
    await foto('modulos', '.concept-list');
    await foto('pares', '#sec-contrastes');
    await foto('alertas', '#sec-alertes');
    await foto('fonetica', '.box-phonetics');
    await foto('formulas', '#sec-particuliers');
    await foto('libro', '#sec-exercices-livre');
    await foto('lectura', '.exercise-block:has(.fr-phrase):not(:has(input, textarea))');
    await foto('test', '#sec-test');
    if (await p.locator('.test-bilan').count()) {
      await p.evaluate(() => { const b = document.querySelector('.test-bilan').closest('.exercise-block');
        b.querySelectorAll('[data-answers]').forEach((i, k) => { i.value = k % 6 ? i.dataset.answers.split('|')[0] : 'zzz'; }); checkExercise(b.id); });
      await foto('nota', '.exercise-actions:has(+ .test-bilan)');
      await p.evaluate(() => resetExercise(document.querySelector('.test-bilan').closest('.exercise-block').id));
    }
    await foto('graduados', '#sec-exercices-gradues');
    await foto('texto', '.exercise-block:has(input):has(.profrance-details + .exercise-actions)');
    await p.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; }));
    await foto('soluciones', '.exercise-actions + .profrance-details');
    await foto('redaccion', '.exercise-block:has(textarea)');
    await p.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = false; }));
    await p.click('#themeToggleBtn');
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(salida, `${++n}-oscuro.png`) });
    await p.click('#themeToggleBtn');
    await p.setViewportSize({ width: 375, height: 812 });
    await p.locator('.exercise-block').first().evaluate(e => e.scrollIntoView({ block: 'start' }));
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
