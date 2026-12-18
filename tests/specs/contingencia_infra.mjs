// contingencia_infra — la fuente «Contingencia para mantención y reparación de infraestructura Escolar (Plan de Reactivación Educativa)»
// (key `contingencia_infra`, corto «Contingencia Infra.», ícono 🏫; transferencia DEP: Partida 09, Cap. 17, Prog. 02, Subt. 24, Ítem 03, Asig. 062).
// Decisiones: ingreso de 1 línea, B&S por concepto (con «Registro de compras» por concepto), universo RBD + AC + 13 jardines, honorarios por concepto, sin código SUPEREDUC.
// Fixture `honorarios_fuentes` (trae datos de la fuente) contra el cálculo independiente de tests/lib/honorarios_fuentes.mjs MÁS cifras escritas a mano (no salen de ningún código):
//   1121 (Real hasta julio, Superávit): ingreso 5.000.000 · rem 300.000 · B&S 400.000 sin documento + 600.000 y 100.000 documentados = 1.100.000 · honorarios 150.000 + proyección 4×20.000 = 230.000
//        → gasto 1.630.000, saldo 3.370.000;  1122 (Déficit): ingreso 200.000, rem 150.000, B&S 300.000 → saldo -250.000;  AC (Déficit): B&S 50.000 sin ingreso → saldo -50.000.
//   1. pestaña: botón accesible (texto corto + ícono, título completo), panel con el nombre oficial completo, sin desbordes a 1100 px
//   2. universo = 55 RBD + AC + 13 jardines (69 filas); el ingreso 777.777 del jardín 5402002 sí se lee
//   3. tarjetas (3 vistas) y filas = cálculo independiente + cifras a mano; «2 de 69 entidades en déficit»
//   4. modal de una entidad: registro de compras por concepto y bloque de honorarios por concepto
//   5. carga por Excel con reemplazo total: exportar → importar idempotente, y un archivo nuevo reemplaza lo de la hoja (la ausente se conserva)
//   6. no altera SEP ni las demás fuentes; el Panel principal y el consolidado la suman (y el % Ejecución la ofrece)
import { boot } from '../lib/boot.mjs';
import { correrSpec } from '../lib/spec.mjs';
import { docsDe } from '../lib/corte.mjs';
import { capturarDescarga, leerXlsx } from '../lib/capture-utils.mjs';
import { subirYConfirmar, libroXlsx, docFuente } from '../lib/carga.mjs';
import { fuenteEsperada, leerTarjetas, leerFilas, abrirModal, cerrarModal, clp, FUENTES } from '../lib/honorarios_fuentes.mjs';
import { RBD_IDS, GESPARVU_IDS } from '../lib/corte.mjs';

const KEY = 'contingencia_infra';
const LABEL = 'Contingencia para mantención y reparación de infraestructura Escolar (Plan de Reactivación Educativa)';
const SUF = { total: 'Total', real: 'Real', proy: 'Proyectado' };

await correrSpec('contingencia_infra', async (t) => {
  const docs = docsDe('honorarios_fuentes');
  const esp = fuenteEsperada(docs, KEY);
  const h = await boot({ autoCarga: false, fixture: 'honorarios_fuentes' });
  const { page } = h;

  // ================================================================ 1. pestaña
  const tab = await page.evaluate((k) => {
    const b = document.getElementById('tabbtn-of-' + k), p = document.getElementById('tab-of-' + k);
    return { rol: b.getAttribute('role'), controls: b.getAttribute('aria-controls'), texto: b.textContent.trim(), title: b.getAttribute('title'), panelRol: p.getAttribute('role'), lb: p.getAttribute('aria-labelledby'),
      grupo: b.closest('[role=tablist]').getAttribute('aria-label') };
  }, KEY);
  t.eq(tab.rol, 'tab', '1) el botón es role="tab"');
  t.eq([tab.controls, tab.panelRol, tab.lb], ['tab-of-' + KEY, 'tabpanel', 'tabbtn-of-' + KEY], '1) aria-controls / tabpanel / aria-labelledby coherentes');
  t.eq(tab.texto, '🏫 Contingencia Infra.', '1) la pestaña muestra el ícono y el nombre corto');
  t.eq(tab.title, LABEL, '1) el título (tooltip) de la pestaña es el nombre oficial completo');
  t.eq(tab.grupo, 'Fuentes de financiamiento', '1) está en el grupo «Fuentes de financiamiento»');
  await h.clickTab('of-' + KEY);
  t.eq(await page.evaluate((k) => document.querySelector(`#tab-of-${k} h2`).textContent.trim(), KEY), LABEL, '1) el título del panel (h2) es el nombre oficial completo');
  t.ok(await page.evaluate((k) => /Partida 09/.test(document.getElementById('tab-of-' + k).textContent) && /Asignación 062/.test(document.getElementById('tab-of-' + k).textContent), KEY), '1) el panel explica qué es (Partida 09 … Asignación 062)');
  t.eq(await page.evaluate((k) => ['downloadExcelOFBtn', 'importExcelOFBtn', 'exportPdfOFBtn', 'downloadCargaOFBtn'].map(p => !!document.getElementById(`${p}-${k}`)), KEY), [true, true, true, true], '1) trae los botones Excel / Importar / PDF / Descargar carga');
  t.ok(await page.evaluate((k) => !!document.getElementById('importExcelOFInput-' + k), KEY), '1) trae el campo de archivo del importador');
  // sin desbordes a 1100 px y a 1024 px
  for (const ancho of [1100, 1024, 1366]) {
    await page.setViewportSize({ width: ancho, height: 900 });
    await h.waitIdle();
    const d = await page.evaluate(() => ({
      pagina: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      botonesCortados: Array.from(document.querySelectorAll('.tab-btn')).filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.id),
      barraDesborda: Array.from(document.querySelectorAll('nav .tab-group')).filter(g => g.scrollWidth > g.clientWidth + 1).length,
      titulo: (() => { const e = document.querySelector('#tab-of-contingencia_infra h2'); const r = e.getBoundingClientRect(); return { ancho: r.width, scroll: e.scrollWidth - e.clientWidth, derecha: r.right <= window.innerWidth }; })(),
      tabla: (() => { const w = document.querySelector('#tab-of-contingencia_infra .table-scroll'); return w.clientWidth <= window.innerWidth; })(),
    }));
    t.ok(d.pagina <= 1 && d.botonesCortados.length === 0 && d.titulo.derecha && d.titulo.scroll <= 1 && d.tabla, `1) a ${ancho} px: sin scroll horizontal de la página, sin pestañas cortadas, título y tabla dentro de la ventana`, d);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await h.waitIdle();

  // ================================================================ 2. universo
  const ids = await page.evaluate((k) => Array.from(document.querySelectorAll(`#otrasFuentesTbody-${k} tr[data-rbd]`)).map(tr => tr.dataset.rbd), KEY);
  t.eq(ids, [...RBD_IDS, 'AC', ...GESPARVU_IDS], '2) 69 filas: los 55 RBD + AC + los 13 jardines');
  t.ok(GESPARVU_IDS.every(g => ids.includes(g)), '2) están los 13 GESPARVU');
  t.eq(Object.keys(esp.porId).map(String).sort(), [...RBD_IDS, 'AC', ...GESPARVU_IDS].map(String).sort(), '2) (oráculo) el universo es rbd_ac_gesparvu');
  const filas = await leerFilas(page, KEY);
  t.ok(((docs['5402002'].otras_fuentes || {})[KEY] || {}).ingreso.total === 777777 && filas['5402002'] && clp(filas['5402002'].ingreso) === 777777 && filas['5402002'].estado === 'Superávit', '2) el ingreso 777.777 de un jardín (dentro del universo) se lee: fila con ingreso 777.777 y Superávit');

  // ================================================================ 3. cifras
  const tj = await leerTarjetas(page, KEY);
  const malasTj = [];
  for (const vista of ['real', 'proy', 'total']) {
    const b = esp.suma[vista], suf = SUF[vista];
    const lee = (r) => clp((tj[vista][`${r} (${suf})`] || {}).valor);
    const real = [lee('Ingreso'), lee('Gasto Remuneraciones'), lee('Gasto Honorarios'), lee('Gasto Bienes y Servicios'), lee('Gasto Total'), lee('Saldo')];
    const exp = [b.ingreso, b.rem, b.hon, b.bys, b.gasto, b.saldo];
    if (JSON.stringify(real) !== JSON.stringify(exp)) malasTj.push({ vista, real, exp });
  }
  t.eq(malasTj, [], '3) tarjetas Real / Proyectado / Total = cálculo independiente');
  t.ok(/2 de 69 entidades en déficit/.test((tj.total['Saldo (Total)'] || {}).nota), '3) «2 de 69 entidades en déficit» (1122 y AC)', (tj.total['Saldo (Total)'] || {}).nota);
  const malas = [];
  Object.entries(esp.porId).forEach(([id, e]) => {
    const r = filas[id];
    if (!r) { malas.push(id + ' sin fila'); return; }
    const ok = clp(r.ingreso) === e.total.ingreso && clp(r.rem) === e.total.rem && clp(r.hon) === e.total.hon && clp(r.bys) === e.total.bys && clp(r.gasto) === e.total.gasto && clp(r.saldo) === e.total.saldo
      && r.estado === (e.estado === 'deficit' ? 'Déficit' : 'Superávit');
    if (!ok) malas.push(`${id}: ${JSON.stringify(r)} ≠ ${JSON.stringify(e.total)}`);
  });
  t.eq(malas, [], '3) cada una de las 69 filas = cálculo independiente (ingreso, rem, honorarios, B&S, gasto, saldo y Estado)');
  const a = (id) => ({ ing: clp(filas[id].ingreso), rem: clp(filas[id].rem), hon: clp(filas[id].hon), bys: clp(filas[id].bys), gasto: clp(filas[id].gasto), saldo: clp(filas[id].saldo), estado: filas[id].estado });
  t.eq(a('1121'), { ing: 5000000, rem: 300000, hon: 230000, bys: 1100000, gasto: 1630000, saldo: 3370000, estado: 'Superávit' }, '3) 1121 = cifras escritas a mano (Superávit)');
  t.eq(a('1122'), { ing: 200000, rem: 150000, hon: 0, bys: 300000, gasto: 450000, saldo: -250000, estado: 'Déficit' }, '3) 1122 = cifras escritas a mano (Déficit)');
  t.eq(a('AC'), { ing: 0, rem: 0, hon: 0, bys: 50000, gasto: 50000, saldo: -50000, estado: 'Déficit' }, '3) AC = cifras escritas a mano (Déficit)');
  t.eq([esp.suma.total.ingreso, esp.suma.total.gasto, esp.suma.total.saldo], [5977777, 2130000, 3847777], '3) totales a mano: ingreso 5.977.777 (5.200.000 + 777.777 del jardín 5402002), gasto 2.130.000, saldo 3.847.777');

  // ================================================================ 4. modal de una entidad
  await abrirModal(h, KEY, '1121');
  const modal = await page.evaluate(() => {
    const m = document.getElementById('otrasFuentesModal') || document.querySelector('#otrasFuentesModalBody').closest('.modal, [role=dialog]');
    const body = document.getElementById('otrasFuentesModalBody');
    return { titulo: (document.getElementById('otrasFuentesModalTitle') || m.querySelector('h2,h3')).textContent.trim(), texto: body.textContent,
      comprasFilas: body.querySelectorAll('tr[data-compra-id], .compra-row, [data-compra]').length };
  });
  t.ok(/1121/.test(modal.titulo), '4) el modal abre con el título de la entidad', modal.titulo);
  t.ok(/Registro de compras/.test(modal.texto) && /Concepto/.test(modal.texto) && !/Código de cuenta/.test(modal.texto), '4) el registro de compras es por CONCEPTO (no por código de cuenta)');
  t.ok(/Pintura de salas/.test(modal.texto) && /Reparación techumbre/.test(modal.texto), '4) muestra las compras documentadas y el B&S sin documento por concepto');
  t.ok(/Honorarios \(Subt\. 21\)/.test(modal.texto) && /Maestro de obras/.test(modal.texto), '4) bloque de honorarios por concepto con la boleta «Maestro de obras»');
  await cerrarModal(h);

  // ================================================================ 5. Excel: exportar → importar idempotente y reemplazo total
  await h.clickTab('of-' + KEY);
  const dl = await capturarDescarga(page, () => page.click(`#downloadExcelOFBtn-${KEY}`));
  const libro = await leerXlsx(page, dl.buffer);
  t.eq(libro.orden, ['INGRESO', 'REMUNERACIONES', 'COMPRAS', 'BYS_ITEMS', 'HONORARIOS', 'HON_PROYECCION', 'META'], '5) hojas del Excel (por concepto, como Subt. 31)');
  t.ok(libro.orden.every(n => n.length <= 31), '5) nombres de hoja ≤ 31 caracteres');
  t.ok(/^OtrasFuentes_contingencia_infra_/.test(dl.filename) && /\.xlsx$/.test(dl.filename), '5) nombre de archivo con la key', dl.filename);
  t.eq(libro.hojas.INGRESO.length - 1, 69, '5) la hoja INGRESO trae 69 entidades (RBD + AC + jardines)');
  t.ok(GESPARVU_IDS.every(g => libro.hojas.INGRESO.some(r => String(r[0]) === String(g))), '5) los jardines están en el Excel');
  const hon = libro.hojas.HONORARIOS.slice(1).filter(r => r[1] !== '' && r[1] !== undefined);
  t.ok(hon.length >= 1, '5) HONORARIOS trae la boleta del fixture');
  const rId = await subirYConfirmar(h, KEY, dl.buffer, { nombre: dl.filename, confirmar: false });
  t.ok(/idéntico a lo que ya hay/.test(rId.control.texto), '5) exportar → importar no cambia nada (idempotente)', rId.control.texto.slice(0, 400));

  const antes = {};
  for (const f of ['faep', 'subt31_proyectos', 'figa', 'aporte_educ']) antes[f] = JSON.stringify(await Promise.all(['1121', '1122', 'AC', '5402002'].map(id => docFuente(h, id, f))));
  const stAntes = await h.store();
  const sepAntes = JSON.stringify(Object.fromEntries(Object.entries(stAntes).filter(([k]) => k.startsWith('sep_carga_rbd/')).map(([k, d]) => [k, { rem: d.rem, bys: d.bys, compras: d.compras, marco: d.marco }])));
  const bysAntes = JSON.stringify((await docFuente(h, '1121', KEY)).bys_items), comprasAntes = JSON.stringify((await docFuente(h, '1121', KEY)).compras);
  // el archivo nuevo trae SOLO la hoja INGRESO con una única entidad (1121 con 7.000.000 en enero): 1122 queda en 0; BYS_ITEMS / COMPRAS (hojas ausentes) se conservan
  const encIng = libro.hojas.INGRESO[0];
  const r2 = await subirYConfirmar(h, KEY, await libroXlsx(page, { INGRESO: [encIng, [1121, 'LICEO', 7000000, ...new Array(11).fill(0), 7000000]] }));
  t.ok(/aplicado y verificado/.test(r2.resultado.texto), '5) la carga se aplica y se verifica', r2.resultado.texto.slice(0, 300));
  t.eq((await docFuente(h, '1121', KEY)).ingreso.total, 7000000, '5) 1121: el ingreso del archivo reemplazó al anterior');
  t.eq((((await docFuente(h, '1122', KEY)) || {}).ingreso || { total: 0 }).total, 0, '5) 1122 (ausente del archivo) quedó con ingreso $0 (reemplazo total)');
  t.eq(JSON.stringify((await docFuente(h, '1121', KEY)).bys_items), bysAntes, '5) BYS_ITEMS (hoja ausente) se conserva');
  t.eq(JSON.stringify((await docFuente(h, '1121', KEY)).compras), comprasAntes, '5) COMPRAS (hoja ausente) se conserva');
  await h.waitIdle();
  const filas2 = await leerFilas(page, KEY);
  t.eq([clp(filas2['1121'].ingreso), clp(filas2['1121'].saldo), clp(filas2['1122'].ingreso)], [7000000, 5370000, 0], '5) la pantalla refleja el reemplazo (1121 saldo 5.370.000; 1122 sin ingreso)');

  // ================================================================ 6. no altera SEP ni otras fuentes; Panel principal y consolidado
  const desp = {};
  for (const f of ['faep', 'subt31_proyectos', 'figa', 'aporte_educ']) desp[f] = JSON.stringify(await Promise.all(['1121', '1122', 'AC', '5402002'].map(id => docFuente(h, id, f))));
  t.eq(desp, antes, '6) la carga de la fuente nueva no tocó FAEP, Subt. 31, FIGA ni Aporte Educ.');
  const st = await h.store();
  const sepDesp = JSON.stringify(Object.fromEntries(Object.entries(st).filter(([k]) => k.startsWith('sep_carga_rbd/')).map(([k, d]) => [k, { rem: d.rem, bys: d.bys, compras: d.compras, marco: d.marco }])));
  t.eq(sepDesp, sepAntes, '6) …ni los datos de SEP');
  await h.clickTab('dashboard');
  const dash = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('.dash-card')).map(c => ({ f: c.dataset.fuente, ing: +c.dataset.ing, gas: +c.dataset.gas, saldo: +c.dataset.saldo, tab: c.dataset.dashTab, nombre: c.querySelector('.c-name').textContent.trim(), title: c.querySelector('.c-name').getAttribute('title') }));
    const tiles = Object.fromEntries(Array.from(document.querySelectorAll('.dash-tile')).map(x => [x.querySelector('.t-label').textContent.trim(), x.querySelector('.t-value').textContent.trim()]));
    return { cards, tiles };
  });
  const tarjeta = dash.cards.find(c => c.f === KEY);
  t.ok(!!tarjeta && tarjeta.tab === 'of-' + KEY && /Contingencia Infra\./.test(tarjeta.nombre) && tarjeta.title === LABEL, '6) el Panel principal tiene la tarjeta de la fuente (corto en la tarjeta, nombre completo en el tooltip) que abre su pestaña', tarjeta);
  t.eq(dash.cards.length, 14, '6) 14 tarjetas: SEP + las 13 fuentes');
  t.eq([tarjeta.ing, tarjeta.gas, tarjeta.saldo], [7000000, 2130000, 4870000], '6) tarjeta de la fuente tras el reemplazo: ingreso 7.000.000, gasto 2.130.000, saldo 4.870.000');
  t.eq(dash.cards.reduce((s, c) => s + c.ing, 0), clp(dash.tiles['Ingreso']), '6) el Ingreso consolidado = suma de las 14 tarjetas (incluye la fuente nueva)');
  t.eq(dash.cards.reduce((s, c) => s + c.saldo, 0), clp(dash.tiles['Saldo consolidado']), '6) el Saldo consolidado = suma de las 14 tarjetas');
  await h.clickTab('ejecucion');
  const chips = await page.evaluate(() => Array.from(document.querySelectorAll('#tab-ejecucion button, #tab-ejecucion [role=button]')).map(b => b.textContent.trim()));
  t.ok(chips.includes('Contingencia Infra.'), '6) % Ejecución ofrece la fuente (nombre corto)', chips.slice(0, 20));
  t.ok(FUENTES.some(f => f.key === KEY), '6) (arnés) la fuente está en la lista de fuentes de las pruebas');
  t.noErrores(h);
  await h.close();
});
