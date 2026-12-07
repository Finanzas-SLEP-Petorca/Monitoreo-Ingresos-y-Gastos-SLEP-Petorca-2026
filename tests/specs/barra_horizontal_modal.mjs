// barra_horizontal_modal: los modales con tablas por mes (1330 px de ancho) tienen una barra de desplazamiento horizontal fija al pie.
//
// Antes la única barra de `.detalle-scroll` quedaba al final de todo el contenido del modal: para mover los meses de la tabla de Ingresos había que bajar hasta el
// fondo. Ahora una barra «espejo» (aria-hidden) vive bajo el cuerpo del modal, siempre visible, y mueve a la vez todas las tablas por mes (y viceversa).
import { boot } from '../lib/boot.mjs';
import { correrSpec } from '../lib/spec.mjs';

const medir = (page) => page.evaluate(() => {
  const cuerpo = document.getElementById('otrasFuentesModalBody');
  const barra = document.querySelector('#otrasFuentesModal .modal-barra-h');
  const panel = cuerpo.closest('.modal-panel');
  const ts = Array.from(cuerpo.querySelectorAll('.detalle-scroll'));
  const rb = barra.getBoundingClientRect(), rp = panel.getBoundingClientRect();
  return {
    visible: !barra.classList.contains('oculta') && rb.height > 0,
    pegadaAlPie: Math.round(rp.bottom - rb.bottom) <= 12,
    ariaHidden: barra.getAttribute('aria-hidden'),
    nTablas: ts.length,
    lefts: ts.map((x) => Math.round(x.scrollLeft)),
    barraLeft: Math.round(barra.scrollLeft),
    maxBarra: barra.scrollWidth - barra.clientWidth,
    maxTabla: Math.max(...ts.map((x) => x.scrollWidth - x.clientWidth)),
    maxPorTabla: ts.map((x) => Math.round(x.scrollWidth - x.clientWidth)),
    nativaOculta: getComputedStyle(ts[0]).scrollbarWidth === 'none',
    cuerpoScrollTop: cuerpo.scrollTop,
  };
});

await correrSpec('barra_horizontal_modal', async (t) => {
  const h = await boot({ viewport: { width: 1100, height: 800 } });
  const { page } = h;
  await h.clickTab('of-general');
  await page.click('#otrasFuentesTbody-general td[data-abrir-otra-fuente="1121"]');
  await h.waitIdle();

  const m0 = await medir(page);
  t.ok(m0.visible, 'la barra horizontal fija es visible en el modal (las tablas miden más que el modal)');
  t.ok(m0.pegadaAlPie, 'está pegada al pie del modal, no al final del contenido');
  t.eq(m0.ariaHidden, 'true', 'la barra espejo es aria-hidden (no duplica la tabla para lectores de pantalla)');
  t.ok(m0.nTablas >= 2, `hay ${m0.nTablas} bloques de tablas por mes que se mueven juntos`);
  t.ok(m0.nativaOculta, 'la barra nativa del bloque de tablas se oculta mientras la espejo está activa');
  t.ok(Math.abs(m0.maxBarra - m0.maxTabla) <= 1, `el recorrido máximo de la barra (${m0.maxBarra}) coincide con el de las tablas (${m0.maxTabla})`);

  // Mover la barra (sin bajar al final del modal) mueve las tablas
  await page.evaluate(() => { document.querySelector('#otrasFuentesModal .modal-barra-h').scrollLeft = 200; });
  await page.waitForTimeout(250);
  const m1 = await medir(page);
  t.eq(m1.lefts.every((x) => x === 200), true, 'barra → tablas: todas las tablas por mes quedan en el mismo desplazamiento (200)');
  t.eq(m1.cuerpoScrollTop, 0, 'sin tener que bajar al final del modal (scrollTop del cuerpo = 0)');

  // Mover una tabla mueve la barra y las demás
  await page.evaluate(() => { document.querySelector('#otrasFuentesModalBody .detalle-scroll').scrollLeft = 90; });
  await page.waitForTimeout(250);
  const m2 = await medir(page);
  t.eq([m2.barraLeft, ...m2.lefts], [90, ...m2.lefts.map(() => 90)], 'tabla → barra y demás tablas: todo queda en 90');

  // Hasta el extremo derecho: la barra llega al final sin quedarse corta
  await page.evaluate(() => { document.querySelector('#otrasFuentesModal .modal-barra-h').scrollLeft = 99999; });
  await page.waitForTimeout(250);
  const m3 = await medir(page);
  t.ok(m3.barraLeft >= m3.maxBarra - 1 && m3.lefts.every((x, i) => x >= m3.maxPorTabla[i] - 1), 'al llevar la barra al extremo derecho, cada tabla llega a su propio final (la más angosta se detiene antes)');

  // Un repintado del modal (edición en vivo) conserva el desplazamiento
  await page.fill('#otrasFuentesModalBody input.celda-input[data-mes]', '1234');
  await page.keyboard.press('Tab');
  await h.waitIdle();
  const m4 = await medir(page);
  t.ok(m4.visible && m4.lefts.every((x) => Math.abs(x - m4.barraLeft) <= 1) && m4.barraLeft > 0, 'tras editar un monto (repintado del modal) la barra sigue visible y las tablas conservan un desplazamiento común con ella');
});
