// Generador reproducible de los fixtures deterministas (tests/fixtures/default.json, cierre.json, compras.json, estado.json, honorarios.json, jardines.json, compras_conceptos.json y honorarios_fuentes.json).
//   node tests/fixtures/generate.mjs            -> escribe default.json y cierre.json
//   node tests/fixtures/generate.mjs --check    -> verifica que ambos coinciden con lo que generaría (sin escribir)
//
//   default.json  el fixture de siempre. Su `_meta` NO trae mes de cierre y ningún RBD trae `ingreso_real_hasta_mes`: es el "estado inicial" en que el panel
//                 tiene que verse exactamente como antes de existir el corte de ingresos (los ingresos de SEP son reales hasta DATA.n_meses = julio).
//   cierre.json   default + mes de cierre global definido (septiembre) y cortes propios, para el golden master y los specs del corte de ingresos
//                 (ver más abajo). Los MONTOS son los mismos que los de default.json: solo cambian los cortes Real/Proyectado.
//   compras.json  default + casos de la PR de corrección de compras (L-03 signo de notas de crédito/débito, F-11/L-05 avisos de fecha y de cuenta, L-14 ID "0"):
//                 compras AGREGADAS al final (sin consumir números aleatorios), así que todo lo que ya traía default.json queda igual.
//
//   honorarios.json default + Honorarios (Subt. 21) por boleta y proyección en varios RBD de SEP (PR-1 de Honorarios): agrega `honorarios` / `hon_proyeccion` sin tocar nada más
//                 (ver el bloque «variante honorarios» más abajo).
//
//   jardines.json default + «ajustes de fuentes»: montos de FAEP y FIGA en varios jardines (GESPARVU; ahora son parte del universo de FAEP y FIGA) y la línea «Ingreso Bono Desempeño
//                 Laboral (BDL)» de JUNJI (`ingreso_bdl`) en varios jardines (ver el bloque «variante jardines» más abajo). Solo AGREGA o reescribe lo que nombra, sin consumir números aleatorios.
//
//   compras_conceptos.json  jardines + registro de compras por documento con CONCEPTO en las 5 fuentes por concepto (JUNJI, FAEP, FIGA y los dos Aportes Fiscales): `compras` AGREGADAS en varias
//                 entidades (RBD, AC y jardines), sin consumir números aleatorios (ver el bloque «variante compras_conceptos» más abajo).
//
//   estado.json   default + casos de borde del Estado de las entidades (PR D2: L-07 Estado único sin redondear, L-08 JUNJI): saldo exactamente 0, 99,996 %, saldo -$1,
//                 89,999 % vs 90,000 %, recurso 0 con y sin gasto, Carrera Docente en el recurso, y GESPARVU de JUNJI con el saldo de Operación para B&S negativo.
//                 Reescribe SOLO los RBD / entidades que nombra (ver más abajo); el resto queda igual que en default.json.
//
//   honorarios_fuentes.json  compras_conceptos + Honorarios (Subt. 21) por boleta y proyección en las 9 fuentes (PR-3 de Honorarios) y las boletas de SEP de `honorarios.json`
//                 (ver el bloque «variante honorarios_fuentes» más abajo): `otras_fuentes.<fuente>.honorarios` / `.hon_proyeccion_items`, sin consumir números aleatorios.
//
//   fondos_fijos.json  honorarios_fuentes + Fondos Fijos (`fondos_fijos`) en 8 entidades, más datos de Subt. 31 / Asignación Familiar / Recuperación LLMM / Carrera Docente y «ruido» fuera del universo
//                 (ver el bloque «variante fondos_fijos» más abajo; PR K).
//
// Entradas: tests/fixtures/rbds.json (ids/nombres públicos de los 55 RBD de DATA.registros y los 13 GESPARVU).
// Las CIFRAS son sintéticas (PRNG con semilla fija por entidad): no hay montos reales de ningún RBD.
//
// Forma de los documentos (colección sep_carga_rbd, un doc por RBD / "AC" / GESPARVU / "_meta"), tal como los
// lee aplicarSnapshot() de index.html:
//   { rbd, nombre,
//     ingreso_items: { "<item>": { item, meses:{ENERO..DICIEMBRE}, total } },       // Preferente / Prioritario / Carrera Docente
//     rem: { meses, total, real_hasta_mes },
//     bys_proyeccion: { items: { "<codigo SEP>": { meses, total } } },
//     honorarios: { "<id>": { codigo, tipoDocumento (CÓDIGO: BOLH|BHE|BOLHE|BPST|BPSTE), nroDocumento, fechaDocumento, fechaPago, descripcion, rutProveedor, nombreProveedor,
//                              montoGasto, montoDocumento, documentoContable? } },       // solo en la variante honorarios
//     hon_proyeccion: { items: { "<cuenta de honorarios>": { meses, total } } },
//     compras: { "<id>": { codigo, tipoDocumento, nroDocumento, fechaDocumento, fechaPago, descripcion,
//                          rutProveedor, nombreProveedor, montoGasto, montoDocumento, documentoOriginal, documentoContable? } },
//     otras_fuentes: { general|pie|mantenimiento|prorretencion: { ingreso, gasto_rem, compras, bys_proy_items, real_hasta_mes },
//                      faep|figa|aporte_educ:               { ingreso, gasto_rem, bys_items, real_hasta_mes },
//                      junji:                               { ingreso_operacion, ingreso_homologacion, ingreso_carrera_docente, ingreso_bdl, gasto_rem, bys_items, real_hasta_mes },   // ingreso_bdl solo en jardines.json
//                                                           (en los GESPARVU, además, faep y figa: solo en jardines.json y cierre.json)
//                      aporte_junji:                        { ingreso, gasto_rem, bys_items, real_hasta_mes } },
//     lastModifiedBy, lastModifiedAt: {__ts: ms} }
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const SALIDA = path.join(AQUI, 'default.json');
const { n_meses: N_MESES, registros, gesparvu } = JSON.parse(fs.readFileSync(path.join(AQUI, 'rbds.json'), 'utf8'));

const MESES = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];

// ---------- PRNG determinista ----------
function hash(str) { let h = 2166136261 >>> 0; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
function prng(seedStr) {
  let s = hash(seedStr) || 1;
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const redondeaMiles = (n) => Math.round(n / 1000) * 1000;

// ---------- catálogos usados (códigos de cuenta VÁLIDOS según PLAN_CUENTAS_2026 de index.html) ----------
const TIPOS_DOC = ['Boleta', 'Boleta exenta', 'Boleta electrónica', 'Factura', 'Factura electrónica', 'Factura exenta electrónica', 'Boleta de honorarios electrónica', 'Documento extranjero', 'Nota de crédito', 'Nota de débito'];
// SEP: CUENTAS_SEP_22 / CUENTAS_SEP_29 (estos 3 últimos son Subt.29).
const CODIGOS_SEP = ['410605', '410606', '410904', '410906', '411601', '411701', '410501', '410703', '410707', '411802'];
// Otras fuentes con compras: columna del Plan de Cuentas que rige a la entidad (general / pie / mantenimiento / proretencion /
// adm_central_general para la fila AC de Subv. General). OK = habilitada (x), PERT = habilitada sujeta a pertinencia (R),
// NO = NO habilitada (provoca la marca ⚠ en el registro).
const CODIGOS_FUENTE = {
  general: { OK: ['410502', '410503', '410601', '410602', '410603', '410604'], PERT: [], NO: ['410501'] },
  general_ac: { OK: ['410502', '410503', '410703', '410901', '410902', '410903'], PERT: [], NO: ['410501'] },
  pie: { OK: ['410917', '411501', '411504', '411610'], PERT: ['410502', '410503', '410601'], NO: ['410501'] },
  mantenimiento: { OK: ['410601', '410602', '410603', '410604', '410701', '410702'], PERT: [], NO: ['410501'] },
  prorretencion: { OK: ['410503', '410601', '410602', '410603', '410604', '410605'], PERT: ['410804', '410901', '410904'], NO: ['410501'] },
};
const FUENTES_COMPRAS = ['general', 'pie', 'mantenimiento', 'prorretencion'];
const FUENTES_CONCEPTO = ['faep', 'figa', 'aporte_educ'];
const CONCEPTOS = ['Alimentación', 'Material didáctico', 'Servicios básicos', 'Mantención menor', 'Transporte escolar', 'Seguros & garantías'];
const EMAILS = ['wilson.rojas@sleppetorca.gob.cl', 'catalina.brito@sleppetorca.gob.cl', 'juan.bustamante@sleppetorca.gob.cl', 'marcela.ortega@sleppetorca.gob.cl'];
const PROVEEDORES = [
  ['76.123.456-7', 'Librería Central Ltda.'], ['77.654.321-K', 'Comercial Los Andes SpA'], ['96.555.444-3', 'Servicios Integrales Petorca'],
  ['78.901.234-5', 'Ferretería El Roble'], ['76.222.333-1', 'Distribuidora Valle del Aconcagua'], ['12.345.678-5', 'Juan Pérez Soto'],
];

// ---------- helpers de forma ----------
function meses12(valores /* array de 12 o función */) {
  const m = {};
  MESES.forEach((k, i) => { m[k] = Math.round(typeof valores === 'function' ? valores(i) : (valores[i] || 0)); });
  return m;
}
const suma = (m) => Object.values(m).reduce((a, b) => a + b, 0);
function linea(valoresFn) { const meses = meses12(valoresFn); return { meses, total: suma(meses) }; }
// 7 meses reales con ruido + agosto-diciembre = promedio de los reales (igual que la siembra de index.html).
function serieConProyeccion(base, rnd) {
  const reales = Array.from({ length: N_MESES }, () => redondeaMiles(base * (0.85 + rnd() * 0.3)));
  const prom = Math.round(reales.reduce((a, b) => a + b, 0) / N_MESES);
  return MESES.map((_, i) => (i < N_MESES ? reales[i] : prom));
}
function ts(seed) {
  const r = prng('ts:' + seed)();
  // entre 2026-08-01T12:00Z y 2026-08-18T21:00Z
  return { __ts: Date.UTC(2026, 7, 1, 12, 0, 0) + Math.floor(r * 17.375 * 86400 * 1000 / 60000) * 60000 };
}
function pad2(n) { return String(n).padStart(2, '0'); }
function fechaDoc(rnd) { return `2026-${pad2(1 + Math.floor(rnd() * N_MESES))}-${pad2(1 + Math.floor(rnd() * 28))}`; }
function fechaMas(f, dias) { const d = new Date(f + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + dias); return d.toISOString().slice(0, 10); }

function compraAleatoria(rnd, codigos, idx, extra = {}) {
  const codigo = codigos[Math.floor(rnd() * codigos.length)];
  const tipo = TIPOS_DOC[Math.floor(rnd() * TIPOS_DOC.length)];
  const [rut, nombreProv] = PROVEEDORES[Math.floor(rnd() * PROVEEDORES.length)];
  const monto = redondeaMiles(30000 + rnd() * 2200000);
  const f = fechaDoc(rnd);
  return {
    codigo, tipoDocumento: tipo, nroDocumento: String(1000 + Math.floor(rnd() * 8999)),
    fechaDocumento: f, fechaPago: fechaMas(f, 5 + Math.floor(rnd() * 20)),
    descripcion: `Gasto de prueba ${idx}`, rutProveedor: rut, nombreProveedor: nombreProv,
    montoGasto: tipo === 'Nota de crédito' ? -Math.round(monto / 4) : monto,
    montoDocumento: tipo === 'Nota de crédito' ? -Math.round(monto / 4) : Math.round(monto * 1.19),
    documentoOriginal: `DOC-${idx}`,
    ...extra,
  };
}

// ---------- construcción de documentos ----------
const docs = {};
const idxDe = {}; registros.forEach((r, i) => { idxDe[r.rbd] = i; });

function otrasFuentesDe(rbd, rnd, k, esAC) {
  const of = {};
  const incluye = (sIdx) => esAC || rbd === '1121' || ((k + sIdx) % 4 === 0);
  FUENTES_COMPRAS.forEach((key, sIdx) => {
    if (!incluye(sIdx)) return;
    const col = (key === 'general' && esAC) ? 'general_ac' : key;
    const cat = CODIGOS_FUENTE[col];
    const base = esAC ? 40000000 : 3000000 + rnd() * 9000000;
    const compras = {};
    const n = esAC ? 4 : 1 + (k % 3);
    for (let n1 = 0; n1 < n; n1++) {
      const pool = n1 === 0 && cat.PERT.length ? cat.PERT : cat.OK; // una compra "sujeta a pertinencia" cuando existe
      compras[`o${key[0]}${key[1]}_${rbd}_${n1 + 1}`] = compraAleatoria(rnd, pool, `${key}-${rbd}-${n1 + 1}`);
    }
    // Una compra con cuenta NO habilitada (⚠) en el AC de cada fuente y en el 1121 de Mantención
    if (esAC || (rbd === '1121' && key === 'mantenimiento')) {
      compras[`o${key[0]}${key[1]}_${rbd}_noh`] = compraAleatoria(rnd, cat.NO, `${key}-${rbd}-noh`, { descripcion: 'Cuenta no habilitada para la subvención', tipoDocumento: 'Factura' });
    }
    of[key] = {
      ingreso: linea(serieConProyeccion(base, rnd)),
      gasto_rem: linea(serieConProyeccion(base * (key === 'mantenimiento' ? 0 : 0.35), rnd)),
      compras,
      bys_proy_items: { [CONCEPTOS[(k + sIdx) % CONCEPTOS.length]]: { concepto: CONCEPTOS[(k + sIdx) % CONCEPTOS.length], ...linea(i => (i >= N_MESES ? redondeaMiles(base * 0.05) : 0)) } },
      real_hasta_mes: [7, 5, 12, 7][(k + sIdx) % 4],
    };
  });
  FUENTES_CONCEPTO.forEach((key, sIdx) => {
    if (!incluye(sIdx + 4)) return;
    const base = esAC ? 25000000 : 1500000 + rnd() * 6000000;
    const bys_items = {};
    for (let c = 0; c < 2; c++) {
      const concepto = CONCEPTOS[(k + sIdx + c * 2) % CONCEPTOS.length];
      bys_items[concepto] = { concepto, ...linea(serieConProyeccion(base * 0.2, rnd)) };
    }
    of[key] = {
      ingreso: linea(serieConProyeccion(base, rnd)),
      gasto_rem: linea(serieConProyeccion(base * 0.4, rnd)),
      bys_items,
      real_hasta_mes: [7, 12, 6][(k + sIdx) % 3],
    };
  });
  return of;
}

registros.forEach((r, k) => {
  const rnd = prng('rbd:' + r.rbd);
  const doc = { rbd: r.rbd, nombre: r.nombre };
  const sinMarco = !!r.sin_marco_sep;
  // Escala del ingreso mensual: entre ~0,5 y ~30 millones, con cola (algunos RBD grandes).
  const escala = Math.round(900000 + Math.pow(rnd(), 2.2) * 28000000);

  if (!sinMarco) {
    const ing = {};
    const pref = serieConProyeccion(escala * 0.09, rnd);
    const prio = serieConProyeccion(escala * 0.91, rnd);
    const carrera = (k % 7 === 0) ? MESES.map((_, i) => (i < 4 ? 0 : redondeaMiles(escala * 0.12))) : new Array(12).fill(0);
    [['Ingreso SEP Preferente', pref], ['Ingreso SEP Prioritario', prio], ['Carrera Docente', carrera]].forEach(([item, vals]) => {
      const meses = meses12(vals);
      ing[item] = { item, meses, total: suma(meses) };
    });
    doc.ingreso_items = ing;
    // Remuneraciones: fracción del ingreso mensual*0.70 que recorre déficit / riesgo / superávit.
    const factor = [0.25, 0.55, 0.9, 1.15, 1.35, 0.7, 1.02][k % 7];
    const rem = serieConProyeccion(escala * 0.7 * factor, rnd);
    if (k % 6 === 5) { doc.rem = { meses: meses12(i => (i < 4 ? rem[i] : 0)), total: 0, real_hasta_mes: 4 }; doc.rem.total = suma(doc.rem.meses); }
    else {
      const m = meses12(rem);
      doc.rem = { meses: m, total: suma(m), real_hasta_mes: [7, 7, 12, 5, 7, 7, 6][k % 7] };
    }
    if (r.rbd === '1128') doc.rem.real_hasta_mes = 5;
    if (r.rbd === '1123') doc.rem.real_hasta_mes = 12;
    // Remuneraciones sin real_hasta_mes (el panel usa DATA.n_meses por defecto)
    if (k === 9) delete doc.rem.real_hasta_mes;

    // Proyección de B&S por ítem
    const items = {};
    if (k % 2 === 0) {
      const cods = k % 4 === 0 ? ['410605', '410904'] : ['411601'];
      cods.forEach((codigo, j) => {
        const meses = meses12(i => (i >= N_MESES ? redondeaMiles(escala * (0.05 + 0.02 * j)) : 0));
        items[codigo] = { meses, total: suma(meses) };
      });
    }
    doc.bys_proyeccion = { items };
  } else {
    doc.ingreso_items = {};
    doc.rem = { meses: {}, total: 0, real_hasta_mes: N_MESES };
    doc.bys_proyeccion = { items: {} };
  }

  // Compras SEP (Subt.22/29). El RBD sin marco 1120 registra una compra => alerta "gasto SEP sin marco".
  const compras = {};
  if (!sinMarco ? (k % 3 !== 0 || r.rbd === '1121') : r.rbd === '1120') {
    const n = r.rbd === '1121' ? 5 : (sinMarco ? 1 : 1 + (k % 4));
    for (let c = 0; c < n; c++) compras[`c${r.rbd}_${c + 1}`] = compraAleatoria(rnd, CODIGOS_SEP, `${r.rbd}-${c + 1}`);
  }
  if (r.rbd === '1121') {
    // Caso especial: caracteres HTML/CSV peligrosos en descripción, proveedor y documento original.
    compras.c1121_especial = {
      codigo: '410606', tipoDocumento: 'Factura', nroDocumento: 'A&B-<7>', fechaDocumento: '2026-03-15', fechaPago: '2026-03-30',
      descripcion: 'Libros "Lenguaje" & <b>Matemática</b>; O\'Higgins, 2° ciclo', rutProveedor: '76.000.111-2',
      nombreProveedor: 'Editorial "El Tío" & Hijos <Ltda>', montoGasto: 1234567, montoDocumento: 1469135,
      documentoOriginal: "Folio <123> & 'A'; \"B\"",
    };
    // Nota de crédito explícita (monto negativo) y un mismo código con dos documentos en el mismo mes.
    compras.c1121_nc = compraAleatoria(rnd, ['410606'], '1121-nc', { tipoDocumento: 'Nota de crédito', fechaDocumento: '2026-03-20', fechaPago: '2026-03-25', montoGasto: -200000, montoDocumento: -238000, descripcion: 'Anula parte de la compra de libros' });
    compras.c1121_mismo_mes = compraAleatoria(rnd, ['410606'], '1121-mm', { fechaDocumento: '2026-03-05', fechaPago: '2026-03-10', montoGasto: 450000, montoDocumento: 535500 });
  }
  doc.compras = compras;

  const esRico = r.rbd === '1121' || (k % 4 === 1);
  doc.otras_fuentes = esRico ? otrasFuentesDe(r.rbd, prng('of:' + r.rbd), k, false) : {};
  doc.lastModifiedBy = EMAILS[k % EMAILS.length];
  doc.lastModifiedAt = ts(r.rbd);
  docs[r.rbd] = doc;
});

// Administración Central ("AC"): participa solo de las fuentes rbd_ac (no de SEP).
{
  const rnd = prng('of:AC');
  docs.AC = {
    rbd: 'AC', nombre: 'Administración Central',
    otras_fuentes: otrasFuentesDe('AC', rnd, 0, true),
    lastModifiedBy: EMAILS[1], lastModifiedAt: ts('AC'),
  };
}

// GESPARVU (jardines JUNJI): junji (3 ingresos) y aporte_junji.
gesparvu.forEach((g, k) => {
  const rnd = prng('g:' + g.rbd);
  const base = 2500000 + rnd() * 5000000;
  const of = {};
  if (k % 5 !== 4) { // 3 de cada 15 sin datos de JUNJI
    const bys_items = {};
    for (let c = 0; c < 2; c++) { const concepto = CONCEPTOS[(k + c * 3) % CONCEPTOS.length]; bys_items[concepto] = { concepto, ...linea(serieConProyeccion(base * 0.12, rnd)) }; }
    of.junji = {
      ingreso_operacion: linea(serieConProyeccion(base * 0.5, rnd)),
      ingreso_homologacion: linea(serieConProyeccion(base * 0.3, rnd)),
      ingreso_carrera_docente: linea(serieConProyeccion(base * 0.2, rnd)),
      gasto_rem: linea(serieConProyeccion(base * [0.55, 0.9, 1.2][k % 3], rnd)),
      bys_items,
      real_hasta_mes: [7, 6, 12][k % 3],
    };
  }
  if (k % 3 === 0) {
    of.aporte_junji = {
      ingreso: linea(serieConProyeccion(base * 0.2, rnd)),
      gasto_rem: linea(serieConProyeccion(base * 0.15, rnd)),
      bys_items: { 'Alimentación': { concepto: 'Alimentación', ...linea(serieConProyeccion(base * 0.03, rnd)) } },
      real_hasta_mes: 7,
    };
  }
  docs[g.rbd] = { rbd: g.rbd, nombre: g.nombre, otras_fuentes: of, lastModifiedBy: EMAILS[k % EMAILS.length], lastModifiedAt: ts(g.rbd) };
});

// N° DC (Documento Contable interno): casos para el golden master y los specs. Se reescriben compras que YA existen (no se agrega
// ninguna ni se consumen números aleatorios), así que montos, totales, fechas y tipos de documento de todo el fixture quedan igual.
//   · DC legado en "Doc. original" (sin documentoContable): se muestra derivado y es lo que migra el botón "Migrar DC" (5 compras).
//   · documentoContable propio (con "Doc. original" vacío), incluida una con caracteres peligrosos.
{
  const sep = docs['1121'].compras;
  sep.c1121_3.documentoOriginal = 'DC_344';
  sep.c1121_4.documentoOriginal = 'DC_22 - No hay PME';
  sep.c1121_mismo_mes.documentoOriginal = 'DC-33';
  sep.c1121_5.documentoOriginal = ''; sep.c1121_5.documentoContable = 'DC_501';
  sep.c1121_especial.documentoContable = "DC_<9> & 'Z'; \"Q\"";
  const of1121 = docs['1121'].otras_fuentes;
  of1121.general.compras.oge_1121_1.documentoOriginal = 'DC_77';
  of1121.pie.compras.opi_1121_1.documentoOriginal = ''; of1121.pie.compras.opi_1121_1.documentoContable = 'DC_88';
  const ac = docs.AC.otras_fuentes.general.compras;
  ac.oge_AC_1.documentoOriginal = ''; ac.oge_AC_1.documentoContable = 'DC_900';
  ac.oge_AC_3.documentoOriginal = 'DC_12 - carpeta azul';
}

// Documento "_meta" (herencia de versiones anteriores del panel): trae items_22/items_29 (que el panel ignora) y, desde el corte de ingresos, puede
// traer el mes de cierre global (mes_cierre / mes_cierre_por / mes_cierre_en). En default.json NO lo trae: el panel arranca "sin definir".
docs._meta = { items_22: [], items_29: [], lastModifiedBy: EMAILS[0], lastModifiedAt: ts('_meta') };

// ---------- variante "cierre": mes de cierre definido + cortes propios (los montos no cambian) ----------
// Imita el estado de uso real después de pulsar "Aplicar a todas las entidades" con septiembre y de que alguien haya movido unos pocos cortes:
//   · _meta.mes_cierre = 9 (septiembre), fijado por EMAILS[0] el 20/10/2026 14:30 UTC;
//   · TODAS las remuneraciones de SEP y TODOS los "Real hasta" de las 9 fuentes (cada entidad en las fuentes de su universo: los jardines en JUNJI, Aporte JUNJI, FAEP y FIGA) en 9, salvo 3 RBD de
//     Remuneraciones (1121 → 7, 1123 → 12, 1128 → 5) y 3 entidades de fuentes (General/1121 → 7, FAEP/AC → 12, JUNJI/5402002 → 6);
//   · ingreso_real_hasta_mes propio en 3 RBD: 1121 → 8 (distinto del cierre), 1122 → 9 (igual al cierre) y 1123 → 12 (distinto); los demás no lo traen
//     (siguen al mes de cierre).
// Así el aviso "entidades con corte distinto al cierre global" lista 8 filas (2 de ingresos, 3 de remuneraciones y 3 de fuentes).
const docsCierre = JSON.parse(JSON.stringify(docs));
{
  // Subt. 31 y Recuperación LLMM (RBD + AC + jardines) y Asignación Familiar (RBD + jardines, sin AC) son las fuentes nuevas de `main`: sus documentos también quedan con el corte «Aplicar a todas».
  const KEYS_RBD_AC = ['general', 'pie', 'mantenimiento', 'prorretencion', 'faep', 'subt31_proyectos', 'recuperacion_llmm', 'figa', 'aporte_educ', 'contingencia_infra'];
  const KEYS_GESPARVU = ['junji', 'aporte_junji', 'faep', 'subt31_proyectos', 'recuperacion_llmm', 'asignacion_familiar', 'figa']; // los jardines también son entidades de FAEP, FIGA y las fuentes nuevas
  const fijaFuentes = (id, keys) => {
    const d = docsCierre[id];
    d.otras_fuentes = d.otras_fuentes || {};
    keys.forEach(k => { d.otras_fuentes[k] = { ...(d.otras_fuentes[k] || {}), real_hasta_mes: 9 }; }); // como queda un documento tras "Aplicar a todas"
  };
  registros.forEach(r => { fijaFuentes(r.rbd, [...KEYS_RBD_AC, 'asignacion_familiar']); if (docsCierre[r.rbd].rem) docsCierre[r.rbd].rem.real_hasta_mes = 9; });
  fijaFuentes('AC', KEYS_RBD_AC);
  gesparvu.forEach(g => fijaFuentes(g.rbd, KEYS_GESPARVU));
  docsCierre['1121'].rem.real_hasta_mes = 7;
  docsCierre['1123'].rem.real_hasta_mes = 12;
  docsCierre['1128'].rem.real_hasta_mes = 5;
  docsCierre['1121'].otras_fuentes.general.real_hasta_mes = 7;
  docsCierre.AC.otras_fuentes.faep.real_hasta_mes = 12;
  docsCierre['5402002'].otras_fuentes.junji.real_hasta_mes = 6;
  docsCierre['1121'].ingreso_real_hasta_mes = 8;
  docsCierre['1122'].ingreso_real_hasta_mes = 9;
  docsCierre['1123'].ingreso_real_hasta_mes = 12;
  docsCierre._meta = { ...docsCierre._meta, mes_cierre: 9, mes_cierre_por: EMAILS[0], mes_cierre_en: { __ts: Date.UTC(2026, 9, 20, 14, 30) } };
}

// ---------- variante "compras": casos de la PR D1 (signo de NC/ND, avisos de fecha/cuenta, ID "0") ----------
// Se AGREGAN compras al final de las de default.json (sin tocar ninguna ni consumir números aleatorios): los RBD/entidades que no reciben casos
// quedan igual y sus cifras del golden no cambian. Lo guardado en Firestore es lo que dejó la persona (con los signos "mal" a propósito).
//   SEP / 1121   · c1121_nc_pos     nota de crédito guardada en POSITIVO (la lectura la normaliza a negativo: resta gasto de abril)
//                · c1121_nd_neg     nota de débito guardada en NEGATIVO (se lee en positivo)
//                · c1121_fac_neg    factura en negativo (se deja tal cual: no se inventan signos)
//                · c1121_f2025      fecha de documento de 2025 ("⚠ fecha fuera de 2026"; se suma en diciembre por su mes)
//                · c1121_invalida   fecha "10/03/2026" ("⚠ fecha no válida: no se contabiliza"; queda fuera de todo total)
//                · c1121_pago27     fecha de pago de 2027 ("⚠ fecha fuera de 2026" en la fecha de pago; sí se suma)
//                · c1121_cuenta_x   código de cuenta 999999 fuera del catálogo ("⚠ cuenta no reconocida: no se contabiliza")
//                · "0"              compra bajo la clave "0" (rastro del bug antiguo que borra "Revisar duplicados"): el Excel la exporta con ID "0"
//   SEP / 1122   · c1122_f2025      fecha de 2025 (un segundo RBD en "Datos a revisar")
//   General / 1121 · ogx_nc_pos, ogx_f2025, ogx_invalida;  General / AC · ogx_ac_nc_pos, ogx_ac_nd_neg;  PIE / 1121 · opx_nc_pos
const docsCompras = JSON.parse(JSON.stringify(docs));
{
  const base = { rutProveedor: '76.123.456-7', nombreProveedor: 'Librería Central Ltda.', documentoOriginal: '' };
  const nota = { documentoOriginal: '1001-FACEL' };
  const sep = docsCompras['1121'].compras;
  sep.c1121_nc_pos = { ...base, ...nota, codigo: '410606', tipoDocumento: 'Nota de crédito', nroDocumento: '5001', fechaDocumento: '2026-04-10', fechaPago: '2026-04-15', descripcion: 'NC cargada en positivo', montoGasto: 150000, montoDocumento: 178500 };
  sep.c1121_nd_neg = { ...base, ...nota, codigo: '410606', tipoDocumento: 'Nota de débito', nroDocumento: '5002', fechaDocumento: '2026-04-12', fechaPago: '2026-04-16', descripcion: 'ND cargada en negativo', montoGasto: -25000, montoDocumento: -29750 };
  sep.c1121_fac_neg = { ...base, codigo: '410605', tipoDocumento: 'Factura', nroDocumento: '5003', fechaDocumento: '2026-04-14', fechaPago: '2026-04-18', descripcion: 'Factura en negativo (se deja como se digitó)', montoGasto: -12000, montoDocumento: -14280 };
  sep.c1121_f2025 = { ...base, codigo: '410605', tipoDocumento: 'Factura', nroDocumento: '5004', fechaDocumento: '2025-12-30', fechaPago: '2026-01-05', descripcion: 'Fecha de documento de 2025', montoGasto: 80000, montoDocumento: 95200 };
  sep.c1121_invalida = { ...base, codigo: '410605', tipoDocumento: 'Factura', nroDocumento: '5005', fechaDocumento: '10/03/2026', fechaPago: '2026-03-20', descripcion: 'Fecha con formato no reconocido', montoGasto: 45000, montoDocumento: 53550 };
  sep.c1121_pago27 = { ...base, codigo: '410605', tipoDocumento: 'Factura', nroDocumento: '5006', fechaDocumento: '2026-06-10', fechaPago: '2027-01-05', descripcion: 'Pago en 2027', montoGasto: 30000, montoDocumento: 35700 };
  sep.c1121_cuenta_x = { ...base, codigo: '999999', tipoDocumento: 'Factura', nroDocumento: '5007', fechaDocumento: '2026-05-05', fechaPago: '2026-05-10', descripcion: 'Cuenta fuera del catálogo', montoGasto: 60000, montoDocumento: 71400 };
  sep['0'] = { ...base, codigo: '410606', tipoDocumento: 'Boleta', nroDocumento: 'S/N', fechaDocumento: '2026-05-20', fechaPago: '2026-05-20', descripcion: 'Rastro del bug antiguo: clave "0"', montoGasto: 5000, montoDocumento: 5000 };
  docsCompras['1122'].compras = { ...(docsCompras['1122'].compras || {}),
    c1122_f2025: { ...base, codigo: '410606', tipoDocumento: 'Factura', nroDocumento: '5101', fechaDocumento: '2025-11-20', fechaPago: '2025-12-01', descripcion: 'Fecha de documento de 2025', montoGasto: 20000, montoDocumento: 23800 } };
  const gen1121 = docsCompras['1121'].otras_fuentes.general.compras;
  gen1121.ogx_nc_pos = { ...base, ...nota, codigo: '410601', tipoDocumento: 'Nota de crédito', nroDocumento: '6001', fechaDocumento: '2026-04-08', fechaPago: '2026-04-12', descripcion: 'NC cargada en positivo (General)', montoGasto: 70000, montoDocumento: 83300 };
  gen1121.ogx_f2025 = { ...base, codigo: '410601', tipoDocumento: 'Factura', nroDocumento: '6002', fechaDocumento: '2025-11-20', fechaPago: '2025-11-28', descripcion: 'Fecha de documento de 2025 (General)', montoGasto: 90000, montoDocumento: 107100 };
  gen1121.ogx_invalida = { ...base, codigo: '410601', tipoDocumento: 'Factura', nroDocumento: '6003', fechaDocumento: 'abril 2026', fechaPago: '2026-04-30', descripcion: 'Fecha con formato no reconocido (General)', montoGasto: 33000, montoDocumento: 39270 };
  const genAC = docsCompras.AC.otras_fuentes.general.compras;
  genAC.ogx_ac_nc_pos = { ...base, ...nota, codigo: '410502', tipoDocumento: 'Nota de crédito', nroDocumento: '6101', fechaDocumento: '2026-05-06', fechaPago: '2026-05-10', descripcion: 'NC cargada en positivo (AC)', montoGasto: 400000, montoDocumento: 476000 };
  genAC.ogx_ac_nd_neg = { ...base, ...nota, codigo: '410502', tipoDocumento: 'Nota de débito', nroDocumento: '6102', fechaDocumento: '2026-05-07', fechaPago: '2026-05-11', descripcion: 'ND cargada en negativo (AC)', montoGasto: -15000, montoDocumento: -17850 };
  docsCompras['1121'].otras_fuentes.pie.compras.opx_nc_pos = { ...base, ...nota, codigo: '410917', tipoDocumento: 'Nota de crédito', nroDocumento: '6201', fechaDocumento: '2026-03-18', fechaPago: '2026-03-22', descripcion: 'NC cargada en positivo (PIE)', montoGasto: 55000, montoDocumento: 65450 };
}

// ---------- variante "estado": casos de borde del Estado (PR D2: L-07 / L-08) ----------
// Montos en pesos enteros, todos en ENERO (real: el corte por defecto es julio) para que el recurso y el gasto sean EXACTOS y se puedan razonar a mano.
// El oráculo de los specs (tests/lib/estado.mjs) los recalcula desde estos documentos sin pasar por el código del panel.
//   SEP (Estado con Riesgo: Déficit ⇔ saldo < 0; Riesgo ⇔ gasto/recurso ≥ 90 % sin redondear y saldo ≥ 0; si no, Superávit). recurso = Preferente + Prioritario + Carrera Docente.
//     1130  recurso 10.000.000 · gasto 10.000.000  (saldo 0, 100,0 %)                      → Riesgo      (antes: Déficit, por el % ≥ 100)
//     1131  recurso 10.000.000 · gasto  9.999.600  (99,996 %, se muestra 100,0 %)           → Riesgo      (antes: Déficit con saldo positivo)
//     1132  recurso 10.000.000 · gasto 10.000.001  (saldo -$1)                               → Déficit
//     1133  recurso 10.000.000 · gasto  8.999.900  (89,999 %, se muestra 90,0 %)             → Superávit   (antes: Riesgo)
//     1134  recurso 10.000.000 · gasto  9.000.000  (90,000 %)                                → Riesgo
//     1135  recurso 0 · gasto 0                                                              → Superávit
//     1136  recurso 0 · gasto 500.000 (remuneraciones sin ingreso)                           → Déficit     (antes: Superávit, el % se forzaba a 0)
//     1137  recurso 12.000.000 (10.000.000 + Carrera Docente 2.000.000) · gasto 12.000.000   → Riesgo      (antes: Déficit)
//     1139  recurso 10.000.000 · gasto 9.500.000 (rem 6.000.000 + proyección B&S 3.500.000)  → Riesgo
//     1140  recurso 10.000.000 · gasto 5.000.000                                              → Superávit
//     1120 (sin marco SEP, con una compra del fixture) · recurso 0 · gasto > 0               → Déficit     (antes: Superávit)
//   Fuentes (Estado de 2 niveles: Déficit ⇔ saldo total < 0), FAEP y Subvención General (1 línea de ingreso):
//     FAEP 1130 ingreso 5.000.000 · gasto 5.000.000 (saldo 0) → Superávit;  FAEP 1131 gasto 5.000.001 (-$1) → Déficit;  FAEP 1132 gasto 4.999.800 (99,996 %) → Superávit;
//     FAEP 1133 ingreso 0 · gasto 100.000 → Déficit;  FAEP 1134 ingreso 0 · gasto 0 → Superávit;  General 1130 ingreso 3.000.000 · gasto 3.000.000 → Superávit;  General 1131 gasto 3.000.001 → Déficit.
//   JUNJI (4 líneas de ingreso y 4 de gasto de Remuneraciones; Déficit ⇔ saldo total < 0 O saldo de Operación para B&S < 0, con Operación para B&S = Operación − Rem. Operación − exceso de las restringidas − B&S;
//   los honorarios bajan el saldo total pero NO el de Operación), cada una con sus montos en ENERO (las Remuneraciones van en `gasto_rem_homologacion` / `gasto_rem_operacion`, el campo antiguo `gasto_rem` ya no está):
//     5402002  Op 1.000.000 · Hom 2.000.000 · CD 1.000.000 · Rem Hom 2.000.000 · B&S 1.500.000  (saldo +500.000; Operación para B&S = -500.000)   → Déficit SOLO por Operación
//     5402004  Op 2.000.000 · Rem Op 1.000.000 · B&S 500.000 · honorarios 1.500.000             (saldo -1.000.000; Operación para B&S = +500.000)  → Déficit SOLO por el saldo total (por los honorarios)
//     5401006  Op 1.000.000 · Hom 500.000 · Rem Hom 500.000 · B&S 1.200.000 · honorarios 1.000.000 (saldo -1.200.000; Operación para B&S = -200.000) → Déficit por AMBAS
//     5401007  Op 1.000.000 · Hom 1.000.000 · Rem Hom 1.000.000 · B&S 1.000.000                 (saldo 0; Operación para B&S = 0)                  → Superávit
//     5401005  Op 1.000.000 · Hom 3.000.000 · Rem Hom 2.000.000 · B&S 1.000.001                 (saldo +999.999; Operación para B&S = -1)          → Déficit SOLO por Operación (-$1)
//   Aporte Fiscal JUNJI (1 línea, sin restricción de líneas): 5401004 ingreso 1.000.000 · Rem 0 · B&S 900.000 → Superávit (NO es déficit aunque B&S sea el 90 % del ingreso).
const docsEstado = JSON.parse(JSON.stringify(docs));
{
  const enero = (v) => { const m = meses12(() => 0); m.ENERO = v; return m; };
  const lineaEnero = (v) => ({ meses: enero(v), total: v });
  const sep = (rbd, { pref = 0, prio = 0, carrera = 0, rem = 0, bys = 0 }) => {
    const d = docsEstado[rbd];
    const ing = {};
    [['Ingreso SEP Preferente', pref], ['Ingreso SEP Prioritario', prio], ['Carrera Docente', carrera]].forEach(([item, v]) => { ing[item] = { item, meses: enero(v), total: v }; });
    d.ingreso_items = ing;
    d.rem = { ...lineaEnero(rem), real_hasta_mes: N_MESES };
    d.bys_proyeccion = { items: bys ? { '411601': lineaEnero(bys) } : {} };
    d.compras = {};
  };
  const par = (total, pref = 4000000) => ({ pref, prio: total - pref });
  sep('1130', { ...par(10000000), rem: 10000000 });
  sep('1131', { ...par(10000000), rem: 9999600 });
  sep('1132', { ...par(10000000), rem: 10000001 });
  sep('1133', { ...par(10000000), rem: 8999900 });
  sep('1134', { ...par(10000000), rem: 9000000 });
  sep('1135', {});
  sep('1136', { rem: 500000 });
  sep('1137', { ...par(10000000), carrera: 2000000, rem: 12000000 });
  sep('1139', { ...par(10000000), rem: 6000000, bys: 3500000 });
  sep('1140', { ...par(10000000), rem: 5000000 });
  // Fuentes con una línea: se reemplaza lo que hubiera de esa fuente en la entidad.
  const fuente1 = (id, key, { ingreso = 0, rem = 0 }) => {
    const d = docsEstado[id];
    d.otras_fuentes = d.otras_fuentes || {};
    const base = { ingreso: lineaEnero(ingreso), gasto_rem: lineaEnero(rem), real_hasta_mes: N_MESES };
    d.otras_fuentes[key] = key === 'general' ? { ...base, compras: {}, bys_proy_items: {} } : { ...base, bys_items: {} };
  };
  fuente1('1130', 'faep', { ingreso: 5000000, rem: 5000000 });
  fuente1('1131', 'faep', { ingreso: 5000000, rem: 5000001 });
  fuente1('1132', 'faep', { ingreso: 5000000, rem: 4999800 });
  fuente1('1133', 'faep', { rem: 100000 });
  fuente1('1134', 'faep', {});
  fuente1('1130', 'general', { ingreso: 3000000, rem: 3000000 });
  fuente1('1131', 'general', { ingreso: 3000000, rem: 3000001 });
  // JUNJI (GESPARVU): 3 líneas de ingreso + remuneraciones + un concepto de B&S.
  // El gasto de Remuneraciones va en 4 líneas (`gasto_rem_operacion`, `_homologacion`, `_carrera_docente`, `_bdl`): remOp / remHom. `hon` = honorarios (proyección de enero por concepto),
  // que bajan el saldo total pero NO el saldo de Operación (única forma de un Déficit «solo por el saldo total»: total − Operación = Σ max(0, ingreso − gasto) de las líneas restringidas − honorarios).
  const junji = (id, { op = 0, hom = 0, cd = 0, remOp = 0, remHom = 0, bys = 0, hon = 0 }) => {
    const d = docsEstado[id];
    d.otras_fuentes = d.otras_fuentes || {};
    d.otras_fuentes.junji = {
      ingreso_operacion: lineaEnero(op), ingreso_homologacion: lineaEnero(hom), ingreso_carrera_docente: lineaEnero(cd),
      gasto_rem_operacion: lineaEnero(remOp), gasto_rem_homologacion: lineaEnero(remHom),
      bys_items: { 'Alimentación': { concepto: 'Alimentación', ...lineaEnero(bys) } }, real_hasta_mes: N_MESES,
      ...(hon ? { hon_proyeccion_items: { 'Apoyo pedagógico': { meses: { ENERO: hon } } } } : {}),
    };
  };
  junji('5402002', { op: 1000000, hom: 2000000, cd: 1000000, remHom: 2000000, bys: 1500000 });
  junji('5402004', { op: 2000000, remOp: 1000000, bys: 500000, hon: 1500000 });
  junji('5401006', { op: 1000000, hom: 500000, remHom: 500000, bys: 1200000, hon: 1000000 });
  junji('5401007', { op: 1000000, hom: 1000000, remHom: 1000000, bys: 1000000 });
  junji('5401005', { op: 1000000, hom: 3000000, remHom: 2000000, bys: 1000001 });
  docsEstado['5401004'].otras_fuentes.aporte_junji = {
    ingreso: lineaEnero(1000000), gasto_rem: lineaEnero(0),
    bys_items: { 'Alimentación': { concepto: 'Alimentación', ...lineaEnero(900000) } }, real_hasta_mes: N_MESES,
  };
}

// ---------- variante "honorarios": Honorarios (Subt. 21) por boleta + proyección (PR-1 de Honorarios, solo SEP) ----------
// Se AGREGAN `honorarios` y `hon_proyeccion` a algunos RBD de default.json (sin consumir números aleatorios, sin tocar nada más): los demás RBD quedan igual. Boletas con sus 5
// tipos, reparto (Monto Gasto < Monto Documento), N° DC, caracteres peligrosos y los casos con aviso (fecha de 2025, fecha con formato no reconocido, cuenta fuera del catálogo,
// cuenta no habilitada para SEP, tipo que no es de honorarios, tipo que la cuenta no acepta). Montos en pesos enteros; las fechas son de documento (determinan el mes).
//   SEP / 1121 · h1121_1 (410803 BOLHE, ENE 600.000) · h1121_2 (410803 BOLH, FEB 450.000) · h1121_3 (410304 BHE, MAR 300.000, N° DC DC_601) · h1121_4 (411601 BPST, MAR, reparto 200.000 de 500.000)
//                · h1121_5 (410501 BPSTE, JUL 800.000) · h1121_especial (410803 BOLHE, ABR 120.000, texto con & < > " ') · h1121_f2025 (410802 BOLH, 2025-12-30: ⚠ fuera de 2026, suma en DIC)
//                · h1121_invalida (410803 BOLH, fecha 10/03/2026: ⚠ no se contabiliza) · h1121_cuenta_x (cuenta 999999: ⚠ fuera del catálogo, no se contabiliza)
//                · h1121_nohab (411101 BOLH, MAY: ⚠ cuenta no habilitada para SEP; sí suma) · h1121_tipo_fac (410803 con tipo FAC: ⚠ no es de honorarios) · h1121_tipo_np (410904 con BHE: ⚠ la cuenta no lo acepta)
//                · hon_proyeccion: 410803 (ENE 100.000 —se SUMA a la boleta de enero—, AGO-DIC 300.000) y 410304 (SEP-DIC 200.000)
//   SEP / 1122 · 2 boletas (410803 BOLHE MAR 500.000; 410608 BPST ABR 250.000) y proyección 410803 (JUN-DIC 100.000)
//   SEP / 1123 · solo proyección 410304 (ABR-DIC 150.000);  SEP / 1125 · una boleta de DIC (410804 BOLHE 600.000);  SEP / 1128 · una boleta grande (411701 BOLHE JUN 9.000.000: empuja el saldo)
//   SEP / 1120 (sin marco SEP) · una boleta (410803 BOLH FEB 80.000): dispara "⚠ Gasto SEP sin marco" aunque no tenga otro gasto de honorarios
const docsHon = JSON.parse(JSON.stringify(docs));
{
  const mesesRango = (desde, hasta, v) => meses12(i => (i + 1 >= desde && i + 1 <= hasta ? v : 0));
  const proy = (m) => ({ meses: m, total: suma(m) });
  const bol = (codigo, tipoDocumento, nro, fecha, pago, descripcion, gasto, doc, extra = {}) => ({
    codigo, tipoDocumento, nroDocumento: String(nro), fechaDocumento: fecha, fechaPago: pago, descripcion,
    rutProveedor: '11111111-1', nombreProveedor: 'Nombre Apellido Apellido', montoGasto: gasto, montoDocumento: doc === undefined ? gasto : doc, ...extra,
  });
  docsHon['1121'].honorarios = {
    h1121_1: bol('410803', 'BOLHE', 54, '2026-01-21', '2026-01-28', 'Taller de ajedrez enero 2026', 600000),
    h1121_2: bol('410803', 'BOLH', 55, '2026-02-10', '2026-02-17', 'Taller de ajedrez febrero 2026', 450000),
    h1121_3: bol('410304', 'BHE', 12, '2026-03-05', '2026-03-12', 'Servicio de apoyo administrativo', 300000, undefined, { documentoContable: 'DC_601', rutProveedor: '12345678-5', nombreProveedor: 'Juan Pérez Soto' }),
    h1121_4: bol('411601', 'BPST', 8, '2026-03-18', '2026-03-25', 'Reparación de cubierta (reparto entre RBD)', 200000, 500000, { rutProveedor: '76123456-7', nombreProveedor: 'Constructora Aconcagua' }),
    h1121_5: bol('410501', 'BPSTE', 90, '2026-07-30', '2026-08-05', 'Asistencia técnica pedagógica (ATE)', 800000, undefined, { rutProveedor: '77654321-K', nombreProveedor: 'Consultora Educativa Valle' }),
    h1121_especial: bol('410803', 'BOLHE', 'A&B-<7>', '2026-04-15', '2026-04-30', 'Taller "Robótica" & <b>Lego</b>; O\'Higgins, 2° ciclo', 120000, undefined, {
      rutProveedor: '9999999-9', nombreProveedor: 'Ñandú <Ltda> & "Co"', documentoContable: "DC_<9> & 'Z'; \"Q\"" }),
    h1121_f2025: bol('410802', 'BOLH', 61, '2025-12-30', '2026-01-05', 'Boleta con fecha de 2025', 70000),
    h1121_invalida: bol('410803', 'BOLH', 62, '10/03/2026', '2026-03-20', 'Fecha con formato no reconocido', 90000),
    h1121_cuenta_x: bol('999999', 'BOLH', 63, '2026-05-05', '2026-05-10', 'Cuenta fuera del catálogo de honorarios', 110000),
    h1121_nohab: bol('411101', 'BOLH', 64, '2026-05-12', '2026-05-20', 'Cuenta no habilitada para SEP', 130000),
    h1121_tipo_fac: bol('410803', 'FAC', 65, '2026-06-02', '2026-06-09', 'Tipo que no es de honorarios', 140000),
    h1121_tipo_np: bol('410904', 'BHE', 66, '2026-06-15', '2026-06-22', 'Tipo que la cuenta no acepta', 150000),
  };
  docsHon['1121'].hon_proyeccion = { items: {
    '410803': proy(meses12(i => (i === 0 ? 100000 : (i >= 7 ? 300000 : 0)))),
    '410304': proy(mesesRango(9, 12, 200000)),
  } };
  docsHon['1122'].honorarios = {
    h1122_1: bol('410803', 'BOLHE', 7, '2026-03-09', '2026-03-16', 'Taller de teatro', 500000),
    h1122_2: bol('410608', 'BPST', 3, '2026-04-20', '2026-04-27', 'Evaluación diagnóstica externa', 250000),
  };
  docsHon['1122'].hon_proyeccion = { items: { '410803': proy(mesesRango(6, 12, 100000)) } };
  docsHon['1123'].hon_proyeccion = { items: { '410304': proy(mesesRango(4, 12, 150000)) } };
  docsHon['1125'].honorarios = { h1125_1: bol('410804', 'BOLHE', 21, '2026-12-10', '2026-12-20', 'Apoyo de especialista (diciembre)', 600000) };
  docsHon['1128'].honorarios = { h1128_1: bol('411701', 'BOLHE', 31, '2026-06-08', '2026-06-15', 'Mantención de bienes muebles (boleta grande)', 9000000) };
  docsHon['1120'].honorarios = { h1120_1: bol('410803', 'BOLH', 2, '2026-02-12', '2026-02-19', 'Boleta en un RBD sin marco SEP', 80000) };
}

// ---------- variante "jardines": FAEP y FIGA en los jardines (GESPARVU) + línea BDL de JUNJI («ajustes de fuentes») ----------
// Los 13 jardines ahora son entidades de FAEP y FIGA (además de los RBD y AC) y JUNJI tiene una cuarta línea de ingreso, «Ingreso Bono Desempeño Laboral (BDL)» (`ingreso_bdl`), que financia SOLO
// Remuneraciones (como Homologación y Carrera Docente: no entra en el saldo de Operación para B&S). default.json NO trae nada de esto: es el estado de los documentos anterior al ajuste
// (los jardines sin FAEP/FIGA ni BDL: parten en $0). Aquí se AGREGAN `faep` / `figa` y `ingreso_bdl` a varios jardines, sin consumir números aleatorios; los demás documentos quedan igual.
//   FAEP     · 5402002 (RINCONCITO: ingreso 400.000/mes, Rem 250.000/mes, B&S 'Alimentación' 60.000/mes + 'Mantención menor' desde agosto 100.000; Real hasta julio → superávit)
//              · 5402004 (SANTA MARTA: ingreso 100.000/mes y Rem 150.000/mes → DÉFICIT; concepto con & < > " '; Real hasta mayo) · 5401006 (solo enero-junio; Real hasta diciembre)
//              · 5404001 (LAMPARITA; Real hasta junio) · 5403001 (RAYITO DE SOL; sin JUNJI en default.json)
//   FIGA     · 5404001 (desde abril; Real hasta septiembre) · 5404002 (desde septiembre; Real hasta julio) · 5401002 (SANTA TERESA: ingreso 10.000/mes y Rem 40.000/mes → DÉFICIT)
//   JUNJI BDL· 5402002 (120.000/mes: con su corte en julio, 7 meses Real y 5 Proyectados) · 5402004 (enero-junio 200.000; corte en junio: todo Real) · 5401006 (80.000/mes; corte en diciembre)
//              · 5401007 (desde agosto 300.000; corte en julio: todo Proyectado) · 5403001 (documento SIN JUNJI en default.json: solo `ingreso_bdl` y el corte, el resto de líneas ausentes → ceros)
//              · 5401002 (BDL ALTO: Operación 1.000.000, BDL 20.000.000, Rem 3.000.000, B&S 1.500.000, todo en enero → saldo total positivo pero Operación − B&S = -500.000 → DÉFICIT solo por Operación)
//              · 5403002 (BDL que salva el saldo: Operación 2.000.000, BDL 3.000.000, Rem 4.000.000, B&S 500.000 → saldo +500.000 y Operación − B&S = +1.500.000 → Superávit; sin BDL sería -2.500.000)
const docsJar = JSON.parse(JSON.stringify(docs));
{
  const plano = (v) => linea(() => v);                          // el mismo monto los 12 meses
  const desde = (m, v) => linea(i => (i + 1 >= m ? v : 0));     // de mes m (1-12) en adelante
  const hasta = (m, v) => linea(i => (i + 1 <= m ? v : 0));     // hasta el mes m
  const enero = (v) => linea(i => (i === 0 ? v : 0));
  const ofDe = (id) => (docsJar[id].otras_fuentes = docsJar[id].otras_fuentes || {});
  const conceptos = (o) => Object.fromEntries(Object.entries(o).map(([c, l]) => [c, { concepto: c, ...l }]));
  // --- FAEP y FIGA en los jardines
  ofDe('5402002').faep = { ingreso: plano(400000), gasto_rem: plano(250000), bys_items: conceptos({ 'Alimentación': plano(60000), 'Mantención menor': desde(8, 100000) }), real_hasta_mes: 7 };
  ofDe('5402004').faep = { ingreso: plano(100000), gasto_rem: plano(150000), bys_items: conceptos({ 'Reparación "sala" & <cuna>': hasta(3, 200000) }), real_hasta_mes: 5 };
  ofDe('5401006').faep = { ingreso: hasta(6, 500000), gasto_rem: hasta(6, 300000), bys_items: conceptos({ 'Material didáctico': hasta(6, 50000) }), real_hasta_mes: 12 };
  ofDe('5404001').faep = { ingreso: plano(250000), gasto_rem: plano(100000), bys_items: conceptos({ 'Alimentación': plano(20000) }), real_hasta_mes: 6 };
  ofDe('5403001').faep = { ingreso: plano(80000), gasto_rem: plano(30000), bys_items: {}, real_hasta_mes: 7 };
  ofDe('5404001').figa = { ingreso: desde(4, 150000), gasto_rem: desde(4, 60000), bys_items: conceptos({ 'Transporte escolar': desde(10, 30000) }), real_hasta_mes: 9 };
  ofDe('5404002').figa = { ingreso: desde(9, 500000), gasto_rem: desde(9, 100000), bys_items: {}, real_hasta_mes: 7 };
  ofDe('5401002').figa = { ingreso: plano(10000), gasto_rem: plano(40000), bys_items: {}, real_hasta_mes: 12 };
  // --- Línea BDL de JUNJI
  docsJar['5402002'].otras_fuentes.junji.ingreso_bdl = plano(120000);
  docsJar['5402004'].otras_fuentes.junji.ingreso_bdl = hasta(6, 200000);
  docsJar['5401006'].otras_fuentes.junji.ingreso_bdl = plano(80000);
  docsJar['5401007'].otras_fuentes.junji.ingreso_bdl = desde(8, 300000);
  ofDe('5403001').junji = { ingreso_bdl: plano(50000), real_hasta_mes: 7 };
  ofDe('5401002').junji = {
    ingreso_operacion: enero(1000000), ingreso_homologacion: enero(0), ingreso_carrera_docente: enero(0), ingreso_bdl: enero(20000000),
    gasto_rem_operacion: enero(0), gasto_rem_bdl: enero(3000000), bys_items: conceptos({ 'Alimentación': enero(1500000) }), real_hasta_mes: 7,
  };
  ofDe('5403002').junji = {
    ingreso_operacion: enero(2000000), ingreso_homologacion: enero(0), ingreso_carrera_docente: enero(0), ingreso_bdl: enero(3000000),
    gasto_rem_operacion: enero(1000000), gasto_rem_bdl: enero(3000000), bys_items: conceptos({ 'Alimentación': enero(500000) }), real_hasta_mes: 7,
  };
}

// ---------- variante "compras_conceptos": registro de compras por documento con CONCEPTO en las 5 fuentes por concepto ----------
// JUNJI, FAEP, FIGA y los dos Aportes Fiscales ahora tienen `otras_fuentes.{fuente}.compras = { id: { concepto, tipoDocumento, nroDocumento, fechaDocumento, fechaPago, descripcion, rutProveedor,
// nombreProveedor, montoGasto, montoDocumento, documentoOriginal, documentoContable? } }` (lo documentado, siempre Real) junto a los montos mensuales «sin documento» que ya existían (`bys_items`).
// Parte de la variante `jardines` (FAEP y FIGA ya incluyen los jardines) y AGREGA `compras` a varias entidades, sin consumir números aleatorios ni tocar nada más. Entidades con «sin documento»
// de default.json: FAEP/FIGA/Aporte Educ. en 1121 y AC; JUNJI en 11 jardines; Aporte JUNJI en 5 jardines (más los FAEP/FIGA de jardines de la variante `jardines`).
//   FAEP / 1121  (corte Real hasta julio; «sin documento»: «Alimentación» y «Servicios básicos»)
//      · fa1121_1 «Alimentación» FACEL 1001, mar-2026, gasto 500.000 de 595.000, N° DC DC_701 · fa1121_2 «Alimentación» septiembre (DESPUÉS del corte: igual Real) 300.000
//      · fa1121_nc  nota de crédito guardada en POSITIVO (se lee -50.000) con Doc. original 1001-FACEL · fa1121_nuevo concepto NUEVO «Mobiliario administrativo» 120.000
//      · fa1121_2025 fecha 2025-12-30 (⚠ fuera de 2026; suma en diciembre) · fa1121_sinconcepto sin concepto (⚠ no se contabiliza) · fa1121_invalida fecha 10/03/2026 (⚠ no se contabiliza)
//      · fa1121_especial concepto/descripción/proveedor/N° DC con & < > " '
//   FAEP / AC · fa_ac_1 «Alimentación» 200.000;  FAEP / 5402002 (jardín) · «Alimentación» 80.000 (la hay «sin documento» 60.000/mes) y «Mantención menor» 45.000
//   FIGA / 5404001 (jardín) · «Transporte escolar» 90.000 y concepto nuevo «Material didáctico» 35.000;  FIGA / 1121 · «Material didáctico» 250.000 y una NC guardada en negativo (-30.000)
//   JUNJI / 5403002 · «Alimentación» 1.600.000 en enero: B&S pasa de 500.000 a 2.100.000, el saldo de +500.000 a -1.100.000 y Operación − B&S de +1.500.000 a -100.000 → DÉFICIT (por ambas causas; antes Superávit)
//   JUNJI / 5402002 · «Alimentación» 800.000 (marzo) y «Servicios básicos» 120.000 (octubre, después del corte en julio)
//   Aporte Educ. / 1121 · «Servicios básicos» 180.000 y «Transporte escolar» 60.000 (noviembre);  Aporte Educ. / AC · «Capacitación» 75.000
//   Aporte JUNJI / 5402002 · concepto nuevo «Capacitación docentes» 220.000 y «Alimentación» 90.000
const docsCC = JSON.parse(JSON.stringify(docsJar));
{
  const comp = (concepto, tipoDocumento, nro, fecha, pago, descripcion, gasto, doc, extra = {}) => ({
    concepto, tipoDocumento, nroDocumento: String(nro), fechaDocumento: fecha, fechaPago: pago, descripcion,
    rutProveedor: '76123456-7', nombreProveedor: 'Proveedor Ejemplo SpA', montoGasto: gasto, montoDocumento: doc === undefined ? gasto : doc, documentoOriginal: '', ...extra,
  });
  const de = (id, fuente) => {
    const d = docsCC[id];
    d.otras_fuentes = d.otras_fuentes || {};
    d.otras_fuentes[fuente] = d.otras_fuentes[fuente] || {};
    return d.otras_fuentes[fuente];
  };
  de('1121', 'faep').compras = {
    fa1121_1: comp('Alimentación', 'Factura electrónica', 1001, '2026-03-12', '2026-03-30', 'Colaciones de marzo', 500000, 595000, { documentoContable: 'DC_701' }),
    fa1121_2: comp('Alimentación', 'Factura electrónica', 1002, '2026-09-15', '2026-09-30', 'Colaciones de septiembre (después del corte)', 300000, 357000),
    fa1121_nc: comp('Alimentación', 'Nota de crédito', 55, '2026-03-20', '2026-03-20', 'Devolución de colaciones', 50000, 59500, { documentoOriginal: '1001-FACEL' }),
    fa1121_nuevo: comp('Mobiliario administrativo', 'Boleta', 77, '2026-05-05', '2026-05-12', 'Silla ergonómica', 120000),
    fa1121_2025: comp('Alimentación', 'Factura electrónica', 900, '2025-12-30', '2026-01-05', 'Factura con fecha de 2025', 70000),
    fa1121_sinconcepto: comp('', 'Boleta', 78, '2026-06-01', '2026-06-08', 'Compra sin concepto', 40000),
    fa1121_invalida: comp('Servicios básicos', 'Factura', 79, '10/03/2026', '2026-03-20', 'Fecha con formato no reconocido', 90000),
    fa1121_especial: comp('Reparación "sala" & <cuna> O\'Higgins', 'Factura', 'A&B-<7>', '2026-04-15', '2026-04-30', 'Taller <b>x</b> & "y"; O\'Higgins', 150000, undefined, {
      nombreProveedor: 'Ñandú <Ltda> & "Co"', documentoContable: "DC_<9> & 'Z'; \"Q\"" }),
  };
  de('AC', 'faep').compras = { fa_ac_1: comp('Alimentación', 'Boleta', 301, '2026-01-20', '2026-01-25', 'Colaciones de la Administración Central', 200000) };
  de('5402002', 'faep').compras = {
    fa5402002_1: comp('Alimentación', 'Factura', 410, '2026-02-10', '2026-02-18', 'Colaciones del jardín', 80000),
    fa5402002_2: comp('Mantención menor', 'Boleta', 411, '2026-08-12', '2026-08-14', 'Mantención menor (agosto)', 45000),
  };
  de('5404001', 'figa').compras = {
    fg5404001_1: comp('Transporte escolar', 'Factura', 520, '2026-04-10', '2026-04-20', 'Traslado a actividad', 90000),
    fg5404001_2: comp('Material didáctico', 'Boleta', 521, '2026-06-18', '2026-06-25', 'Material didáctico nuevo', 35000),
  };
  de('1121', 'figa').compras = {
    fg1121_1: comp('Material didáctico', 'Factura', 530, '2026-02-05', '2026-02-12', 'Material didáctico del liceo', 250000),
    fg1121_nc: comp('Material didáctico', 'Nota de crédito', 531, '2026-02-20', '2026-02-20', 'Devolución de material', -30000, -35700, { documentoOriginal: '530-FAC' }),
  };
  de('5403002', 'junji').compras = { jn5403002_1: comp('Alimentación', 'Factura electrónica', 610, '2026-01-15', '2026-01-30', 'Alimentación enero (empuja el saldo de Operación)', 1600000) };
  de('5402002', 'junji').compras = {
    jn5402002_1: comp('Alimentación', 'Factura electrónica', 620, '2026-03-03', '2026-03-10', 'Alimentación marzo', 800000),
    jn5402002_2: comp('Servicios básicos', 'Boleta', 621, '2026-10-10', '2026-10-17', 'Servicios básicos (después del corte)', 120000),
  };
  de('1121', 'aporte_educ').compras = {
    ae1121_1: comp('Servicios básicos', 'Factura', 710, '2026-04-02', '2026-04-10', 'Servicios básicos abril', 180000),
    ae1121_2: comp('Transporte escolar', 'Factura', 711, '2026-11-11', '2026-11-18', 'Transporte escolar noviembre', 60000),
  };
  de('AC', 'aporte_educ').compras = { ae_ac_1: comp('Capacitación', 'Boleta', 712, '2026-05-05', '2026-05-12', 'Capacitación de la Administración Central', 75000) };
  de('5402002', 'aporte_junji').compras = {
    aj5402002_1: comp('Capacitación docentes', 'Factura', 810, '2026-06-06', '2026-06-13', 'Capacitación docentes (concepto nuevo)', 220000),
    aj5402002_2: comp('Alimentación', 'Boleta', 811, '2026-02-02', '2026-02-09', 'Alimentación febrero', 90000),
  };
  // Contingencia para mantención y reparación de infraestructura escolar (concepto; universo RBD + AC, SIN jardines) · 1121 (Real hasta julio) SUPERÁVIT: ingreso ENE 5.000.000, rem ENE 300.000,
  //   B&S sin documento «Reparación techumbre» ENE 400.000, documentado «Pintura de salas» FEB 600.000 + «Reparación techumbre» AGO 100.000 (después del corte: igual Real);  1122 DÉFICIT: ingreso ENE 200.000,
  //   rem ENE 150.000, documentado «Gasfitería» FEB 300.000;  AC · compra «Inspección técnica» MAR 50.000 sin ingreso → Déficit;  RUIDO fuera del universo: ingreso 777.777 en el jardín 5402002 (el panel NO lo lee).
  //   (Los honorarios de 1121 se agregan en `honorarios_fuentes`: boleta 150.000 + proyección 80.000 → gasto total 1.630.000, saldo 3.370.000.)
  {
    const ing = (v) => ({ meses: meses12(i => (i === 0 ? v : 0)), total: v });
    const ci = (id) => de(id, 'contingencia_infra');
    Object.assign(ci('1121'), { ingreso: ing(5000000), gasto_rem: ing(300000), real_hasta_mes: 7,
      bys_items: { 'Reparación techumbre': { concepto: 'Reparación techumbre', ...ing(400000) } },
      compras: {
        ci1121_1: comp('Pintura de salas', 'Factura electrónica', 3001, '2026-02-10', '2026-02-24', 'Pintura de salas de clases', 600000, 714000, { documentoContable: 'DC_3001' }),
        ci1121_2: comp('Reparación techumbre', 'Factura', 3002, '2026-08-18', '2026-08-30', 'Techumbre (después del corte: igual Real)', 100000),
      } });
    Object.assign(ci('1122'), { ingreso: ing(200000), gasto_rem: ing(150000), compras: { ci1122_1: comp('Gasfitería', 'Boleta', 3011, '2026-02-05', '2026-02-12', 'Gasfitería', 300000) } });
    Object.assign(ci('AC'), { compras: { ciac_1: comp('Inspección técnica', 'Boleta', 3021, '2026-03-04', '2026-03-11', 'Inspección técnica de obras', 50000) } });
    Object.assign(ci('5402002'), { ingreso: ing(777777) });
  }
}

// ---------- variante "honorarios_fuentes": Honorarios (Subt. 21) por boleta en las 9 fuentes + SEP (PR-3 de Honorarios) ----------
// Parte de `compras_conceptos` (jardines + compras por concepto) y AGREGA, sin consumir números aleatorios ni tocar nada más: (1) las boletas y la proyección de SEP de la variante `honorarios`
// (mismos RBD, para probar el Consolidado y el Panel principal con SEP y fuentes a la vez) y (2) `otras_fuentes.<fuente>.honorarios` y `otras_fuentes.<fuente>.hon_proyeccion_items` en las fuentes.
// Fuentes con cuenta (General, PIE, Mantención, Pro-Retención): la boleta lleva `codigo` (cuenta del catálogo de honorarios; la columna del Plan de Cuentas de la subvención la habilita o no).
// Fuentes por concepto (JUNJI, FAEP, FIGA, Aportes): la boleta lleva `concepto` (texto) en vez de cuenta; la proyección también va por concepto. Boletas SIEMPRE Real; proyección SIEMPRE Proyectada.
//   General / 1121  · 9 boletas: gh1121_1 (410803 BOLHE ENE 400.000) · _2 (410304 BHE MAR 250.000, N° DC DC_801) · _3 (411601 BPST ABR, reparto 150.000 de 400.000) · _especial (texto con & < > " ')
//                     · _f2025 (2025-12-30: ⚠, suma en DIC) · _invalida (10/03/2026: no suma) · _cuenta_x (999999: no suma) · _tipo_fac (tipo FAC: ⚠) · _tipo_np (410904 con BHE: ⚠)
//                     + proyección 410803 (ENE 50.000 —se SUMA a la boleta de enero— y AGO-DIC 100.000) y 410304 (SEP-DIC 80.000) + una compra ANTIGUA con tipo de honorarios («⚠ muévelo a Honorarios»)
//   General / AC    · gh_ac_1 (410304 BOLH ENE 300.000) y gh_ac_nohab (410608: no habilitada para Adm. Central General, suma) + proyección 410910 (JUN-DIC 60.000)
//   General / 1122 (solo proyección 410304 MAR-DIC 50.000) · General / 1123 (una boleta 411702 AGO 210.000)
//   PIE / 1121      · 410304 BOLHE FEB 500.000, 410804 BPST JUL 300.000, 411601 (no habilitada para PIE, suma) + proyección 410304 (ABR-DIC 40.000);  PIE / 1122 · proyección 410804 (JUN-DIC 25.000)
//   Mantención / 1121 · 411601 BPST MAY 700.000, 411701 BOLHE JUN 200.000, 410304 (no habilitada para Mantención, suma) + proyección 411601 (MAR-DIC 100.000)
//   Pro-Retención / 1121 · 410803 BOLHE FEB 150.000, 410503 BOLH MAY 90.000 + proyección 410803 (OCT-DIC 50.000)
//   JUNJI / 5402002 (Real hasta julio) · 9 boletas por CONCEPTO: «Apoyo pedagógico» (BOLHE ENE 300.000, BHE FEB 250.000, 2025-12-30 ⚠, fecha inválida, tipo FAC ⚠), «Taller de música» (BPST MAR 120.000 con
//                     N° DC, BOLH OCT 80.000: después del corte, igual Real), sin concepto (⚠ no suma) y un concepto con & < > " ' + proyección «Apoyo pedagógico» (AGO-DIC 200.000) y «Taller de música» (JUN-DIC 40.000)
//   JUNJI / 5401003 · Operación 2.000.000, Rem 500.000, B&S 300.000 y honorarios 1.800.000 (todo en enero) → saldo -600.000 (DÉFICIT solo por el saldo total; Operación − B&S = +1.700.000)
//   JUNJI / 5401005 · Operación 1.000.000 + Homologación 5.000.000, Rem 100.000, B&S 400.000 y honorarios 700.000 → saldo +4.800.000 y Operación − B&S = +600.000: SUPERÁVIT (los honorarios NO se descuentan de
//                     Operación; si se descontaran, Operación − B&S-hon quedaría en -100.000 → Déficit)
//   JUNJI / 5401002 (BDL alto, ya Déficit por Operación) · + honorarios 1.000.000: el saldo de Operación sigue en -500.000 (los honorarios no lo tocan)
//   FAEP / 1121 (Real hasta julio) · «Talleres extraescolares» (BOLHE ENE 200.000, BHE JUN 100.000 con N° DC), «Alimentación» (BOLH SEP 60.000: mismo nombre que un concepto de B&S, línea aparte) + proyección
//                     «Talleres extraescolares» (AGO-DIC 90.000) + una compra ANTIGUA con tipo de honorarios;  FAEP / AC · «Asesoría técnica» MAR 350.000 + proyección OCT-DIC 100.000;  FAEP / 5402002 (jardín) · «Monitor» MAY 60.000 + proyección AGO-DIC 60.000
//   FIGA / 1121 · «Talleres» ABR 180.000 + proyección MAY-DIC 30.000;  FIGA / 5404001 (jardín) · «Monitor» BPSTE AGO 45.000
//   Aporte Educ. / 1121 · «Apoyo docente» FEB 275.000;  Aporte Educ. / AC · «Asesoría» MAY 120.000 + proyección JUL-DIC 20.000;  Aporte JUNJI / 5402002 · «Educadora de apoyo» MAR 150.000 + proyección ABR-DIC 25.000
const docsHF = JSON.parse(JSON.stringify(docsCC));
{
  const rango = (desde, hasta, v) => meses12(i => (i + 1 >= desde && i + 1 <= hasta ? v : 0));
  const enero = (v) => linea(i => (i === 0 ? v : 0));
  const conceptos = (o) => Object.fromEntries(Object.entries(o).map(([c, l]) => [c, { concepto: c, ...l }]));
  const base = (nro, fecha, pago, descripcion, gasto, doc, extra) => ({
    nroDocumento: String(nro), fechaDocumento: fecha, fechaPago: pago, descripcion,
    rutProveedor: '11111111-1', nombreProveedor: 'Nombre Apellido Apellido', montoGasto: gasto, montoDocumento: doc === undefined ? gasto : doc, ...extra,
  });
  // Boleta con cuenta (General, PIE, Mantención, Pro-Retención) y boleta con concepto (JUNJI, FAEP, FIGA, Aportes).
  const bol = (codigo, tipoDocumento, nro, fecha, pago, descripcion, gasto, doc, extra = {}) => ({ codigo, tipoDocumento, ...base(nro, fecha, pago, descripcion, gasto, doc, extra) });
  const bolc = (concepto, tipoDocumento, nro, fecha, pago, descripcion, gasto, doc, extra = {}) => ({ concepto, tipoDocumento, ...base(nro, fecha, pago, descripcion, gasto, doc, extra) });
  const proyC = (codigo, m) => ({ codigo, meses: m, total: suma(m) });
  const proyK = (concepto, m) => ({ concepto, meses: m, total: suma(m) });
  const de = (id, fuente) => {
    const d = docsHF[id];
    d.otras_fuentes = d.otras_fuentes || {};
    d.otras_fuentes[fuente] = d.otras_fuentes[fuente] || {};
    return d.otras_fuentes[fuente];
  };
  // --- SEP: las mismas boletas y proyecciones de la variante `honorarios`
  ['1120', '1121', '1122', '1123', '1125', '1128'].forEach(id => {
    ['honorarios', 'hon_proyeccion'].forEach(k => { if (docsHon[id][k]) docsHF[id][k] = JSON.parse(JSON.stringify(docsHon[id][k])); });
  });
  // --- General (cuenta) y su fila AC (columna «Adm. Central General» del Plan de Cuentas)
  const gen = de('1121', 'general');
  gen.honorarios = {
    gh1121_1: bol('410803', 'BOLHE', 101, '2026-01-14', '2026-01-21', 'Taller de ajedrez (General)', 400000),
    gh1121_2: bol('410304', 'BHE', 102, '2026-03-03', '2026-03-10', 'Apoyo administrativo', 250000, undefined, { documentoContable: 'DC_801', rutProveedor: '12345678-5', nombreProveedor: 'Juan Pérez Soto' }),
    gh1121_3: bol('411601', 'BPST', 103, '2026-04-14', '2026-04-21', 'Reparación de techumbre (reparto entre RBD)', 150000, 400000, { rutProveedor: '76123456-7', nombreProveedor: 'Constructora Aconcagua' }),
    gh1121_especial: bol('410803', 'BOLHE', 'A&B-<7>', '2026-05-11', '2026-05-18', 'Taller "Robótica" & <b>Lego</b>; O\'Higgins, 2° ciclo', 90000, undefined, {
      rutProveedor: '9999999-9', nombreProveedor: 'Ñandú <Ltda> & "Co"', documentoContable: "DC_<9> & 'Z'; \"Q\"" }),
    gh1121_f2025: bol('410802', 'BOLH', 104, '2025-12-30', '2026-01-05', 'Boleta con fecha de 2025', 70000),
    gh1121_invalida: bol('410803', 'BOLH', 105, '10/03/2026', '2026-03-20', 'Fecha con formato no reconocido', 60000),
    gh1121_cuenta_x: bol('999999', 'BOLH', 106, '2026-06-02', '2026-06-09', 'Cuenta fuera del catálogo de honorarios', 55000),
    gh1121_tipo_fac: bol('410803', 'FAC', 107, '2026-06-15', '2026-06-22', 'Tipo que no es de honorarios', 45000),
    gh1121_tipo_np: bol('410904', 'BHE', 108, '2026-07-01', '2026-07-08', 'Tipo que la cuenta no acepta', 35000),
  };
  gen.hon_proyeccion_items = { '410803': proyC('410803', meses12(i => (i === 0 ? 50000 : (i >= 7 ? 100000 : 0)))), '410304': proyC('410304', rango(9, 12, 80000)) };
  gen.compras = { ...(gen.compras || {}), g1121_hon_antigua: { codigo: '410904', tipoDocumento: 'Boleta de honorarios electrónica', nroDocumento: '77', fechaDocumento: '2026-02-03', fechaPago: '2026-02-10',
    descripcion: 'Compra antigua con tipo de honorarios', rutProveedor: '76123456-7', nombreProveedor: 'Proveedor Ejemplo SpA', montoGasto: 65000, montoDocumento: 65000, documentoOriginal: '' } };
  const genAC = de('AC', 'general');
  genAC.honorarios = {
    gh_ac_1: bol('410304', 'BOLH', 201, '2026-01-20', '2026-01-27', 'Honorarios de la Administración Central', 300000),
    gh_ac_nohab: bol('410608', 'BPST', 202, '2026-02-10', '2026-02-17', 'Cuenta no habilitada para Adm. Central General', 90000),
  };
  genAC.hon_proyeccion_items = { '410910': proyC('410910', rango(6, 12, 60000)) };
  de('1122', 'general').hon_proyeccion_items = { '410304': proyC('410304', rango(3, 12, 50000)) };
  de('1123', 'general').honorarios = { gh1123_1: bol('411702', 'BOLHE', 301, '2026-08-05', '2026-08-12', 'Reparación de vehículo', 210000) };
  // --- PIE, Mantención y Pro-Retención
  const pie = de('1121', 'pie');
  pie.honorarios = {
    ph1121_1: bol('410304', 'BOLHE', 401, '2026-02-09', '2026-02-16', 'Apoyo PIE', 500000),
    ph1121_2: bol('410804', 'BPST', 402, '2026-07-14', '2026-07-21', 'Especialista PIE', 300000),
    ph1121_nohab: bol('411601', 'BOLH', 403, '2026-08-03', '2026-08-10', 'Cuenta no habilitada para PIE', 70000),
  };
  pie.hon_proyeccion_items = { '410304': proyC('410304', rango(4, 12, 40000)) };
  de('1122', 'pie').hon_proyeccion_items = { '410804': proyC('410804', rango(6, 12, 25000)) };
  const man = de('1121', 'mantenimiento');
  man.honorarios = {
    mh1121_1: bol('411601', 'BPST', 501, '2026-05-06', '2026-05-13', 'Reparación de infraestructura', 700000),
    mh1121_2: bol('411701', 'BOLHE', 502, '2026-06-10', '2026-06-17', 'Mantención de bienes muebles', 200000),
    mh1121_nohab: bol('410304', 'BHE', 503, '2026-07-08', '2026-07-15', 'Personal (no admitido en Mantención)', 50000),
  };
  man.hon_proyeccion_items = { '411601': proyC('411601', rango(3, 12, 100000)) };
  const pro = de('1121', 'prorretencion');
  pro.honorarios = {
    rh1121_1: bol('410803', 'BOLHE', 601, '2026-02-12', '2026-02-19', 'Taller de reforzamiento', 150000),
    rh1121_2: bol('410503', 'BOLH', 602, '2026-05-15', '2026-05-22', 'Actividad de mejoramiento', 90000),
  };
  pro.hon_proyeccion_items = { '410803': proyC('410803', rango(10, 12, 50000)) };
  // --- JUNJI (concepto, jardines): el caso completo en 5402002 y tres casos del saldo de Operación
  const jun = de('5402002', 'junji');
  jun.honorarios = {
    jh5402002_1: bolc('Apoyo pedagógico', 'BOLHE', 701, '2026-01-12', '2026-01-19', 'Apoyo pedagógico enero', 300000),
    jh5402002_2: bolc('Apoyo pedagógico', 'BHE', 702, '2026-02-10', '2026-02-17', 'Apoyo pedagógico febrero', 250000),
    jh5402002_3: bolc('Taller de música', 'BPST', 703, '2026-03-09', '2026-03-16', 'Taller de música', 120000, undefined, { documentoContable: 'DC_901' }),
    jh5402002_4: bolc('Taller de música', 'BOLH', 704, '2026-10-13', '2026-10-20', 'Taller de octubre (después del corte: igual Real)', 80000),
    jh5402002_f2025: bolc('Apoyo pedagógico', 'BOLH', 705, '2025-12-30', '2026-01-05', 'Boleta con fecha de 2025', 60000),
    jh5402002_sinconcepto: bolc('', 'BOLH', 706, '2026-04-02', '2026-04-09', 'Boleta sin concepto', 40000),
    jh5402002_invalida: bolc('Apoyo pedagógico', 'BOLH', 707, '10/03/2026', '2026-03-20', 'Fecha con formato no reconocido', 30000),
    jh5402002_especial: bolc('Educadora "extra" & <b>x</b>', 'BOLHE', 'A&B-<7>', '2026-05-05', '2026-05-12', 'Taller <b>x</b> & "y"; O\'Higgins', 55000, undefined, {
      nombreProveedor: 'Ñandú <Ltda> & "Co"', documentoContable: "DC_<9> & 'Z'; \"Q\"" }),
    jh5402002_tipo_fac: bolc('Apoyo pedagógico', 'FAC', 708, '2026-06-02', '2026-06-09', 'Tipo que no es de honorarios', 20000),
  };
  jun.hon_proyeccion_items = { 'Apoyo pedagógico': proyK('Apoyo pedagógico', rango(8, 12, 200000)), 'Taller de música': proyK('Taller de música', rango(6, 12, 40000)) };
  jun.compras = { ...(jun.compras || {}), jn5402002_hon_antigua: { concepto: 'Servicios básicos', tipoDocumento: 'Boleta de honorarios manual', nroDocumento: '622', fechaDocumento: '2026-04-06', fechaPago: '2026-04-13',
    descripcion: 'Compra antigua con tipo de honorarios', rutProveedor: '76123456-7', nombreProveedor: 'Proveedor Ejemplo SpA', montoGasto: 33000, montoDocumento: 33000, documentoOriginal: '' } };
  // JUNJI de 5401003 y 5401005: se reescribe entero (cifras deterministas de enero) para fijar el caso del saldo de Operación
  [docsHF['5401003'], docsHF['5401005']].forEach(d => { d.otras_fuentes = d.otras_fuentes || {}; });
  docsHF['5401003'].otras_fuentes.junji = {
    ingreso_operacion: enero(2000000), ingreso_homologacion: enero(0), ingreso_carrera_docente: enero(0), ingreso_bdl: enero(0),
    gasto_rem: enero(500000), bys_items: conceptos({ 'Alimentación': enero(300000) }), real_hasta_mes: 7,
    honorarios: { jh5401003_1: bolc('Apoyo pedagógico', 'BOLHE', 801, '2026-01-15', '2026-01-22', 'Honorarios que dejan el saldo total en negativo', 1800000) },
  };
  docsHF['5401005'].otras_fuentes.junji = {
    ingreso_operacion: enero(1000000), ingreso_homologacion: enero(5000000), ingreso_carrera_docente: enero(0), ingreso_bdl: enero(0),
    gasto_rem_homologacion: enero(100000), bys_items: conceptos({ 'Alimentación': enero(400000) }), real_hasta_mes: 7,
    honorarios: { jh5401005_1: bolc('Apoyo pedagógico', 'BOLHE', 811, '2026-01-20', '2026-01-27', 'Honorarios financiados por Homologación', 700000) },
  };
  de('5401002', 'junji').honorarios = { jh5401002_1: bolc('Apoyo pedagógico', 'BOLHE', 821, '2026-01-25', '2026-01-30', 'Honorarios con BDL alto', 1000000) };
  // --- FAEP, FIGA y los Aportes (concepto)
  const fae = de('1121', 'faep');
  fae.honorarios = {
    fh1121_1: bolc('Talleres extraescolares', 'BOLHE', 901, '2026-01-19', '2026-01-26', 'Taller de enero', 200000),
    fh1121_2: bolc('Talleres extraescolares', 'BHE', 902, '2026-06-08', '2026-06-15', 'Taller de junio', 100000, undefined, { documentoContable: 'DC_902' }),
    fh1121_3: bolc('Alimentación', 'BOLH', 903, '2026-09-14', '2026-09-21', 'Mismo nombre que un concepto de B&S: línea aparte', 60000),
  };
  fae.hon_proyeccion_items = { 'Talleres extraescolares': proyK('Talleres extraescolares', rango(8, 12, 90000)) };
  fae.compras = { ...(fae.compras || {}), fa1121_hon_antigua: { concepto: 'Alimentación', tipoDocumento: 'BOLHE', nroDocumento: '904', fechaDocumento: '2026-02-02', fechaPago: '2026-02-09',
    descripcion: 'Compra antigua con tipo de honorarios', rutProveedor: '76123456-7', nombreProveedor: 'Proveedor Ejemplo SpA', montoGasto: 90000, montoDocumento: 90000, documentoOriginal: '' } };
  const faeAC = de('AC', 'faep');
  faeAC.honorarios = { fh_ac_1: bolc('Asesoría técnica', 'BOLHE', 911, '2026-03-10', '2026-03-17', 'Asesoría técnica de la Administración Central', 350000) };
  faeAC.hon_proyeccion_items = { 'Asesoría técnica': proyK('Asesoría técnica', rango(10, 12, 100000)) };
  const faeJ = de('5402002', 'faep');
  faeJ.honorarios = { fh5402002_1: bolc('Monitor', 'BOLH', 921, '2026-05-04', '2026-05-11', 'Monitor del jardín', 60000) };
  faeJ.hon_proyeccion_items = { 'Monitor': proyK('Monitor', rango(8, 12, 60000)) };
  const fig = de('1121', 'figa');
  fig.honorarios = { gf1121_1: bolc('Talleres', 'BOLHE', 931, '2026-04-13', '2026-04-20', 'Talleres FIGA', 180000) };
  fig.hon_proyeccion_items = { 'Talleres': proyK('Talleres', rango(5, 12, 30000)) };
  de('5404001', 'figa').honorarios = { gf5404001_1: bolc('Monitor', 'BPSTE', 941, '2026-08-10', '2026-08-17', 'Monitor del jardín (FIGA)', 45000) };
  de('1121', 'aporte_educ').honorarios = { ae1121_h1: bolc('Apoyo docente', 'BOLHE', 951, '2026-02-16', '2026-02-23', 'Apoyo docente', 275000) };
  const aeAC = de('AC', 'aporte_educ');
  aeAC.honorarios = { aeac_h1: bolc('Asesoría', 'BHE', 952, '2026-05-18', '2026-05-25', 'Asesoría de la Administración Central', 120000) };
  aeAC.hon_proyeccion_items = { 'Asesoría': proyK('Asesoría', rango(7, 12, 20000)) };
  const ajj = de('5402002', 'aporte_junji');
  ajj.honorarios = { aj5402002_h1: bolc('Educadora de apoyo', 'BOLHE', 961, '2026-03-23', '2026-03-30', 'Educadora de apoyo', 150000) };
  ajj.hon_proyeccion_items = { 'Educadora de apoyo': proyK('Educadora de apoyo', rango(4, 12, 25000)) };
  // --- Fuentes nuevas de `main` (Subtítulo 31, Asignación Familiar, Recuperación LLMM) + Carrera Docente de General/PIE + Fondos Fijos (todo determinista)
  //   Subt. 31 (concepto) / 1121 (Real hasta julio) · ingreso ENE 2.000.000, rem ENE 300.000, B&S «Obras menores» ENE 400.000 + «Talleres técnicos» (BOLHE FEB 180.000, BHE AGO 90.000: Real igual) + proyección SEP-DIC 70.000
//   Subt. 31 / AC · «Asesoría de proyectos» MAR 210.000 con ingreso ENE 1.000.000;  Subt. 31 / 5402002 · «Monitor» MAY 55.000 y proyección OCT-DIC 15.000
//   Asignación Familiar (solo Remuneraciones; universo RBD + jardines) / 1121 · ingreso ENE 900.000, rem ENE 600.000, «Reemplazo» (BOLHE MAR 250.000) + proyección JUN-DIC 30.000 → saldo ENE-DIC
//   Asignación Familiar / 5402002 · ingreso ENE 100.000, rem ENE 50.000, honorarios «Reemplazo» (BOLH ABR 80.000) → saldo negativo: Déficit por honorarios
//   Recuperación LLMM (solo ingresos: NO lleva honorarios) / 1121 · Isapres ENE 40.000, FONASA FEB 30.000, SIL MAR 20.000 + una boleta «Reemplazo» (200.000) que NO debe contarse ni mostrarse
//   General y PIE / 1121 · Ingreso Carrera Docente ENE 700.000 (General) y 300.000 (PIE): entran al ingreso de la fuente (carrera2);  Fondos Fijos / 1121 · registrado en General MAR 120.000 y JUN 80.000 (se suman a B&S Real de General)
  const ing12 = (v) => ({ meses: meses12(i => (i === 0 ? v : 0)), total: v });
  const s31 = de('1121', 'subt31_proyectos');
  Object.assign(s31, { ingreso: ing12(2000000), gasto_rem: ing12(300000), bys_items: conceptos({ 'Obras menores': enero(400000) }), real_hasta_mes: 7,
    honorarios: {
      s31h1121_1: bolc('Talleres técnicos', 'BOLHE', 1001, '2026-02-11', '2026-02-18', 'Taller técnico de febrero', 180000),
      s31h1121_2: bolc('Talleres técnicos', 'BHE', 1002, '2026-08-12', '2026-08-19', 'Taller técnico de agosto (después del corte: igual Real)', 90000, undefined, { documentoContable: 'DC_1002' }),
    },
    hon_proyeccion_items: { 'Talleres técnicos': proyK('Talleres técnicos', rango(9, 12, 70000)) } });
  const s31AC = de('AC', 'subt31_proyectos');
  Object.assign(s31AC, { ingreso: ing12(1000000), honorarios: { s31hac_1: bolc('Asesoría de proyectos', 'BOLHE', 1011, '2026-03-16', '2026-03-23', 'Asesoría de proyectos', 210000) } });
  const s31J = de('5402002', 'subt31_proyectos');
  Object.assign(s31J, { honorarios: { s31hj_1: bolc('Monitor', 'BOLH', 1021, '2026-05-12', '2026-05-19', 'Monitor del jardín (Subt. 31)', 55000) }, hon_proyeccion_items: { 'Monitor': proyK('Monitor', rango(10, 12, 15000)) } });
  const af = de('1121', 'asignacion_familiar');
  Object.assign(af, { ingreso: ing12(900000), gasto_rem: ing12(600000),
    honorarios: { afh1121_1: bolc('Reemplazo', 'BOLHE', 1101, '2026-03-09', '2026-03-16', 'Reemplazo de marzo', 250000) },
    hon_proyeccion_items: { 'Reemplazo': proyK('Reemplazo', rango(6, 12, 30000)) } });
  const afJ = de('5402002', 'asignacion_familiar');
  Object.assign(afJ, { ingreso: ing12(100000), gasto_rem: ing12(50000), honorarios: { afhj_1: bolc('Reemplazo', 'BOLH', 1111, '2026-04-14', '2026-04-21', 'Reemplazo en el jardín', 80000) } });
  const llm = de('1121', 'recuperacion_llmm');
  Object.assign(llm, { ingreso_llmm_isapres: linea(i => (i === 0 ? 40000 : 0)), ingreso_llmm_fonasa: linea(i => (i === 1 ? 30000 : 0)), ingreso_llmm_sil: linea(i => (i === 2 ? 20000 : 0)),
    honorarios: { llmh1121_1: bolc('Reemplazo', 'BOLHE', 1201, '2026-03-02', '2026-03-09', 'Boleta que la fuente sin gasto debe ignorar', 200000) } });
  // Contingencia para mantención y reparación de infraestructura escolar (ingreso, rem, compras y B&S por concepto vienen de la variante `compras_conceptos`; ver allí) · 1121: boleta «Maestro de obras»
  //   BOLHE MAR 150.000 + proyección SEP-DIC 20.000 (4 × 20.000 = 80.000) → honorarios 230.000.
  Object.assign(de('1121', 'contingencia_infra'), {
    honorarios: { cih1121_1: bolc('Maestro de obras', 'BOLHE', 3101, '2026-03-12', '2026-03-19', 'Maestro de obras', 150000) },
    hon_proyeccion_items: { 'Maestro de obras': proyK('Maestro de obras', rango(9, 12, 20000)) } });
  Object.assign(de('1121', 'general'), { ingreso_carrera_docente: ing12(700000) });
  Object.assign(de('1121', 'pie'), { ingreso_carrera_docente: ing12(300000) });
  docsHF['1121'].fondos_fijos = { cupo: 500000, meses: { MARZO: { saldo_inicial: 500000, rendido: 150000, observado: 30000, registrado_general: 120000, compensado_sigfe: 0, reposicion: 0, folio: 'FF-3' }, JUNIO: { rendido: 80000, registrado_general: 80000 } } };
}

// ---------- variante fondos_fijos (PR K: Fondos Fijos + fuentes nuevas + Carrera Docente) ----------
// honorarios_fuentes + (1) Fondos Fijos (`fondos_fijos`) en 8 entidades con todos los estados posibles, (2) más datos de las fuentes nuevas de `main` (Subtítulo 31, Asignación Familiar, Recuperación LLMM) y
// de Carrera Docente en General / PIE, y (3) «ruido» fuera del universo que el panel debe ignorar. Todo determinista (sin números aleatorios); `default.json` y los demás fixtures no cambian.
//   Fondos Fijos (partes de mes con solo los campos que escribe el panel, como el guardado parcial; MARZO de 1121 con todos los campos):
//     1121      cupo 500.000 · MAR saldo_inicial 500.000, rendido 150.000, observado 30.000, registrado_general 120.000, compensado_sigfe 60.000, reposicion 100.000, folio «FF-0001/2026»
//                            · JUN rendido 80.000, registrado_general 80.000, compensado_sigfe 80.000, folio «FF-0002/2026» · SEP rendido 40.000, observado 40.000, folio «FF-0003/2026»
//               → rendido 270.000, observado 70.000, aceptado 200.000, registrado 200.000, compensado 140.000, pendiente General 0, pendiente SIGFE 60.000 (Con observaciones)
//     1122      cupo 300.000 · ABR rendido 100.000, folio «FF-0100» → aceptado 100.000, nada registrado: Pendiente General
//     1125      cupo 250.000 · OCT rendido 60.000, registrado_general 60.000, compensado_sigfe 60.000 (mes posterior al corte de General: igual Real) → Conciliado
//     1128      cupo 0 · FEB rendido 20.000, registrado_general 20.000 → Pendiente SIGFE
//     1129      cupo 10.000 · ENE rendido 10.000, registrado 10.000, compensado 10.000, folio con marcado `<img src=x onerror=alert(1)>&"'` (XSS) → Conciliado
//     5402002   (GESPARVU) cupo 200.000 · MAY rendido 90.000, registrado 90.000, compensado 90.000, folio «FF-J01»; AGO rendido 10.000, registrado 10.000 → entra a la pestaña General (Déficit por el B&S de Fondos Fijos)
//     5401006   (GESPARVU) cupo 100.000 · JUL rendido 50.000 (sin registrar: NO entra a General)
//     1123, resto: sin `fondos_fijos` («Sin datos»)
//     AC        `fondos_fijos` con registrado_general 5.000 en ENE: AC NO es entidad de Fondos Fijos (solo RBD y GESPARVU), así que NO debe sumar a General
//   Fuentes nuevas y Carrera Docente (además de lo de honorarios_fuentes): Subt. 31 / 1122 ingreso ENE 500.000 y / 5402004 ingreso ENE 120.000; Asignación Familiar / 1122 ingreso ENE 400.000, rem ENE 100.000;
//     Recuperación LLMM / AC Isapres ENE 25.000 y / 5402002 FONASA MAR 15.000; General / 1122 Carrera Docente ENE 250.000 y MAR 50.000; PIE / 1122 Carrera Docente ENE 100.000; General / AC Carrera Docente ENE 80.000.
//   Ruido fuera del universo (no se lee): General en el jardín 5402002 con ingreso ENE 999.999; Asignación Familiar en AC con ingreso ENE 888.888.
const docsFF = JSON.parse(JSON.stringify(docsHF));
{
  const mes = (o) => o;
  const ffDe = (id, cupo, meses) => { docsFF[id].fondos_fijos = { cupo, meses }; };
  ffDe('1121', 500000, {
    MARZO: mes({ saldo_inicial: 500000, rendido: 150000, observado: 30000, registrado_general: 120000, compensado_sigfe: 60000, reposicion: 100000, folio: 'FF-0001/2026' }),
    JUNIO: mes({ rendido: 80000, registrado_general: 80000, compensado_sigfe: 80000, folio: 'FF-0002/2026' }),
    SEPTIEMBRE: mes({ rendido: 40000, observado: 40000, folio: 'FF-0003/2026' }),
  });
  ffDe('1122', 300000, { ABRIL: mes({ rendido: 100000, folio: 'FF-0100' }) });
  ffDe('1125', 250000, { OCTUBRE: mes({ rendido: 60000, registrado_general: 60000, compensado_sigfe: 60000, folio: 'FF-OCT' }) });
  ffDe('1128', 0, { FEBRERO: mes({ rendido: 20000, registrado_general: 20000 }) });
  ffDe('1129', 10000, { ENERO: mes({ rendido: 10000, registrado_general: 10000, compensado_sigfe: 10000, folio: '<img src=x onerror=alert(1)>&"\'' }) });
  ffDe('5402002', 200000, {
    MAYO: mes({ rendido: 90000, registrado_general: 90000, compensado_sigfe: 90000, folio: 'FF-J01' }),
    AGOSTO: mes({ rendido: 10000, registrado_general: 10000 }),
  });
  ffDe('5401006', 100000, { JULIO: mes({ rendido: 50000 }) });
  ffDe('AC', 0, { ENERO: mes({ rendido: 5000, registrado_general: 5000 }) });
  const ing12 = (v) => ({ meses: meses12(i => (i === 0 ? v : 0)), total: v });
  const de = (id, fuente) => { const d = docsFF[id]; d.otras_fuentes = d.otras_fuentes || {}; d.otras_fuentes[fuente] = d.otras_fuentes[fuente] || {}; return d.otras_fuentes[fuente]; };
  Object.assign(de('1122', 'subt31_proyectos'), { ingreso: ing12(500000) });
  Object.assign(de('5402004', 'subt31_proyectos'), { ingreso: ing12(120000) });
  Object.assign(de('1122', 'asignacion_familiar'), { ingreso: ing12(400000), gasto_rem: ing12(100000) });
  Object.assign(de('AC', 'recuperacion_llmm'), { ingreso_llmm_isapres: linea(i => (i === 0 ? 25000 : 0)) });
  Object.assign(de('5402002', 'recuperacion_llmm'), { ingreso_llmm_fonasa: linea(i => (i === 2 ? 15000 : 0)) });
  Object.assign(de('1122', 'general'), { ingreso_carrera_docente: { meses: meses12(i => (i === 0 ? 250000 : (i === 2 ? 50000 : 0))), total: 300000 } });
  Object.assign(de('1122', 'pie'), { ingreso_carrera_docente: ing12(100000) });
  Object.assign(de('AC', 'general'), { ingreso_carrera_docente: ing12(80000) });
  Object.assign(de('5402002', 'general'), { ingreso: ing12(999999) });
  Object.assign(de('AC', 'asignacion_familiar'), { ingreso: ing12(888888) });
}

// ---------- salida ----------
// ---------- variante "junji_rem": el gasto de Remuneraciones de JUNJI en 4 líneas (Operación, Homologación, Carrera Docente Parvularia, BDL) ----------
// Parte de `jardines` (que ya trae el BDL y los jardines en FAEP/FIGA) y REESCRIBE solo la parte `junji` de 6 jardines, sin números aleatorios; `default.json` no cambia (sus documentos siguen con la fila
// única antigua `gasto_rem`, que se lee como Operación). Campos nuevos por línea: `gasto_rem_operacion`, `gasto_rem_homologacion`, `gasto_rem_carrera_docente`, `gasto_rem_bdl` (cada uno {meses,total}).
//   5402002  (Real hasta julio) mes a mes, sin excesos: ingresos Op 500.000 · Hom 300.000 · CDP 200.000 · BDL 100.000; gastos Rem Op 400.000 · Hom 250.000 · CDP 150.000 · BDL 50.000; B&S «Alimentación» 60.000
//            → cada línea restringida con saldo propio positivo (50.000, 50.000, 50.000 por mes), Operación para B&S = (500.000 − 400.000 − 60.000) × 12 = +480.000, Superávit
//   5402004  EXCESO de Homologación (enero): Op 3.000.000 · Hom 1.000.000 · Rem Op 1.000.000 · Rem Hom 1.500.000 · B&S 1.000.000 → Hom con saldo propio -500.000, Operación para B&S = 3 − 1 − 0,5 − 1 = +500.000 → Superávit
//   5401006  EXCESO en Carrera Docente Parvularia y BDL (enero): Op 1.000.000 · CDP 0 · BDL 100.000 · Rem Op 500.000 · Rem CDP 300.000 · Rem BDL 400.000 · B&S 200.000 → excesos 300.000 y 300.000,
//            Operación para B&S = 1 − 0,5 − 0,6 − 0,2 = -300.000 y saldo total -300.000 → Déficit por AMBAS, con las dos líneas nombradas
//   5401007  Déficit SOLO por Operación (enero): Op 1.000.000 · Hom 5.000.000 · Rem Op 200.000 · Rem Hom 4.000.000 · B&S 900.000 → Hom con saldo +1.000.000; Operación para B&S = -100.000; saldo total +900.000
//   5401003  MEZCLA de lectura: el campo antiguo `gasto_rem` (ENE 100.000, FEB 200.000, MAR 300.000) y `gasto_rem_operacion` solo con FEB 50.000 → Operación efectiva ENE 100.000 · FEB 50.000 · MAR 300.000 (mes a mes)
//   5401005  documento ANTIGUO (solo `gasto_rem`, sin campos nuevos) con Op 1.000.000 y Hom 3.000.000 en enero: Rem 2.000.000 se lee como Operación (-1.000.000 − B&S 0 = Operación para B&S -1.000.000 → Déficit)
const docsJR = JSON.parse(JSON.stringify(docsJar));
{
  const meses = (f) => linea(f);
  const enero = (v) => linea(i => (i === 0 ? v : 0));
  const plano = (v) => linea(() => v);
  const conceptos = (o) => Object.fromEntries(Object.entries(o).map(([c, l]) => [c, { concepto: c, ...l }]));
  const cero = () => enero(0);
  const junjiDe = (id) => (docsJR[id].otras_fuentes = docsJR[id].otras_fuentes || {}, docsJR[id].otras_fuentes.junji);
  const fijar = (id, o) => { docsJR[id].otras_fuentes.junji = { ...o }; };
  const base = (id) => ({ ...junjiDe(id) });
  fijar('5402002', {
    ingreso_operacion: plano(500000), ingreso_homologacion: plano(300000), ingreso_carrera_docente: plano(200000), ingreso_bdl: plano(100000),
    gasto_rem_operacion: plano(400000), gasto_rem_homologacion: plano(250000), gasto_rem_carrera_docente: plano(150000), gasto_rem_bdl: plano(50000),
    bys_items: conceptos({ 'Alimentación': plano(60000) }), real_hasta_mes: 7,
  });
  fijar('5402004', {
    ingreso_operacion: enero(3000000), ingreso_homologacion: enero(1000000), ingreso_carrera_docente: cero(), ingreso_bdl: cero(),
    gasto_rem_operacion: enero(1000000), gasto_rem_homologacion: enero(1500000), bys_items: conceptos({ 'Alimentación': enero(1000000) }), real_hasta_mes: 7,
  });
  fijar('5401006', {
    ingreso_operacion: enero(1000000), ingreso_homologacion: cero(), ingreso_carrera_docente: cero(), ingreso_bdl: enero(100000),
    gasto_rem_operacion: enero(500000), gasto_rem_carrera_docente: enero(300000), gasto_rem_bdl: enero(400000), bys_items: conceptos({ 'Alimentación': enero(200000) }), real_hasta_mes: 12,
  });
  fijar('5401007', {
    ingreso_operacion: enero(1000000), ingreso_homologacion: enero(5000000), ingreso_carrera_docente: cero(), ingreso_bdl: cero(),
    gasto_rem_operacion: enero(200000), gasto_rem_homologacion: enero(4000000), bys_items: conceptos({ 'Alimentación': enero(900000) }), real_hasta_mes: 7,
  });
  fijar('5401003', {
    ingreso_operacion: plano(1000000), ingreso_homologacion: cero(), ingreso_carrera_docente: cero(), ingreso_bdl: cero(),
    gasto_rem: meses(i => (i < 3 ? (i + 1) * 100000 : 0)), gasto_rem_operacion: { meses: { FEBRERO: 50000 }, total: 50000 }, bys_items: {}, real_hasta_mes: 7,
  });
  fijar('5401005', {
    ingreso_operacion: enero(1000000), ingreso_homologacion: enero(3000000), ingreso_carrera_docente: cero(), ingreso_bdl: cero(),
    gasto_rem: enero(2000000), bys_items: {}, real_hasta_mes: 7,
  });
  void base;
}

function serializar(docsX, extra = {}) {
  const ids = Object.keys(docsX).sort();
  const lineas = ids.map(id => ` ${JSON.stringify(id)}: ${JSON.stringify(docsX[id])}`);
  const meta = {
    generado_por: 'tests/fixtures/generate.mjs',
    nota: 'Fixture sintético determinista (PRNG con semilla fija). No contiene cifras reales.',
    ...extra,
    n_documentos: ids.length, n_rbd: registros.length, n_gesparvu: gesparvu.length,
  };
  return { ids, texto: `{\n"meta": ${JSON.stringify(meta)},\n"docs": {\n${lineas.join(',\n')}\n}\n}\n` };
}
const SALIDAS = [
  { archivo: SALIDA, ...serializar(docs) },
  { archivo: path.join(AQUI, 'cierre.json'), ...serializar(docsCierre, { variante: 'cierre' }) },
  { archivo: path.join(AQUI, 'compras.json'), ...serializar(docsCompras, { variante: 'compras' }) },
  { archivo: path.join(AQUI, 'estado.json'), ...serializar(docsEstado, { variante: 'estado' }) },
  { archivo: path.join(AQUI, 'honorarios.json'), ...serializar(docsHon, { variante: 'honorarios' }) },
  { archivo: path.join(AQUI, 'jardines.json'), ...serializar(docsJar, { variante: 'jardines' }) },
  { archivo: path.join(AQUI, 'junji_rem.json'), ...serializar(docsJR, { variante: 'junji_rem' }) },
  { archivo: path.join(AQUI, 'compras_conceptos.json'), ...serializar(docsCC, { variante: 'compras_conceptos' }) },
  { archivo: path.join(AQUI, 'honorarios_fuentes.json'), ...serializar(docsHF, { variante: 'honorarios_fuentes' }) },
  { archivo: path.join(AQUI, 'fondos_fijos.json'), ...serializar(docsFF, { variante: 'fondos_fijos' }) },
];

if (process.argv.includes('--check')) {
  let mal = false;
  for (const o of SALIDAS) {
    const actual = fs.existsSync(o.archivo) ? fs.readFileSync(o.archivo, 'utf8') : '';
    const nombre = path.basename(o.archivo);
    if (actual !== o.texto) { console.error(`${nombre} NO coincide con lo que genera generate.mjs (regenerar con: node tests/fixtures/generate.mjs)`); mal = true; }
    else console.log(`${nombre} OK (${o.ids.length} documentos)`);
  }
  if (mal) process.exit(1);
} else {
  for (const o of SALIDAS) {
    fs.writeFileSync(o.archivo, o.texto);
    console.log(`Escrito ${path.relative(process.cwd(), o.archivo)}: ${o.ids.length} documentos, ${(o.texto.length / 1024).toFixed(0)} KB`);
  }
}
