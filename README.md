# Monitoreo Ingresos y Gastos 2026 — SLEP Petorca

Panel de seguimiento de Ingresos y Gastos por establecimiento (RBD) y por fuente de
financiamiento, para el Servicio Local de Educación Pública (SLEP) Petorca. Para SEP, compara
el ingreso de cada colegio contra el gasto real en remuneraciones y honorarios (Subtítulo 21) y en bienes y servicios
(Subtítulos 22 y 29), aplicando la regla de que el 70% del ingreso SEP debe destinarse a
personal (remuneraciones + honorarios) y el 30% a bienes y servicios, e identifica déficit o superávit por
establecimiento.

## Cómo usarlo

Abre [`index.html`](./index.html) directamente en el navegador, o publícalo como página
estática (por ejemplo con GitHub Pages apuntando a este archivo). Necesita conexión a internet
para autenticarse y sincronizar (Firebase); la librería de Excel usada para exportar/importar
sigue viniendo incluida en el propio archivo. Dentro del panel, el botón "❓ Cómo usar" (arriba a
la derecha) tiene una guía rápida pensada para todo el equipo, sin pasos técnicos.

### Estructura de pestañas y Panel principal (dashboard)

La barra de pestañas va en tres grupos, siempre en este orden:

1. **Inicio**: 🏠 **Panel principal** (dashboard, la pestaña que se abre al entrar) y 🎓 **SEP** (lo que antes
   se llamaba "Panel principal": la tabla "Estado por RBD" con la regla 70/30; conserva todo su contenido).
2. **Fuentes de financiamiento** (una pestaña por fuente, sin selector): General, PIE, Mantenimiento,
   Pro-Retención, JUNJI, FAEP, Subt. 31, Recup. LLMM, Asig. Familiar, **💼 Fondos Fijos** (control operativo: no es una fuente de
   financiamiento, ver «Fondos Fijos»), FIGA, Aporte Educ., Aporte JUNJI y **🏫 Contingencia Infra.** Son **13 fuentes** más la pestaña de Fondos Fijos.
3. **Análisis**: 📉 % Ejecución y 📈 Reportes (siempre al final).

Los rótulos de las fuentes son cortos (General, PIE, Mantenimiento, Pro-Retención, JUNJI, FAEP, Subt. 31, Recup. LLMM, Asig. Familiar,
Fondos Fijos, FIGA, Aporte Educ., Aporte JUNJI y Contingencia Infra.; el nombre completo está en el `title` de cada botón y en el título de su pestaña). Con las 18
pestañas la barra ya no cabe en una sola fila a todos los anchos: envuelve por grupos y, de 760 px hacia abajo, hace scroll horizontal (ver abajo). En pantallas más angostas la barra
envuelve por grupos (y el grupo de fuentes se parte en varias líneas si hace falta) y, desde 760 px o menos,
pasa a una sola fila con scroll horizontal propio: el borde que tiene más pestañas ocultas se difumina para
indicarlo.

**Adaptación al ancho de la ventana.** El contenedor principal mide como máximo 1360 px y se contrae con la
ventana (se verifica a 1024, 1280, 1366 y 1440 px, y se degrada a tableta y móvil): no hay scroll horizontal
de la página, el encabezado deja "❓ Cómo usar" y "Cerrar sesión" siempre a la vista (el subtítulo cede ancho
antes de que bajen de fila) y las tablas anchas (SEP, fuentes, Reportes, "Ver datos en tabla" del Panel
principal) hacen scroll horizontal dentro de su propio contenedor, con el encabezado fijo al desplazarse
hacia abajo. A 1440 px o más el diseño es el mismo de siempre.

#### % Ejecución por fuente

La pestaña **% Ejecución** tiene una fila de botones para elegir la fuente: **SEP** (comportamiento de
siempre, contra la meta 70/30), las fuentes con gasto (12 de las 13: **Recuperación LLMM**, que es solo de ingresos, no tiene serie de ejecución) y **Consolidado** (SEP + las 13). Para las fuentes que no son
SEP no hay meta ni techo, así que el % de ejecución se define **sobre el Ingreso anual Total (Real+Proy)** de
la selección (suma de sus líneas de ingreso: 4 en JUNJI —Operación, Homologación, Carrera Docente Parvularia y BDL—, 2 en General y PIE —Ingreso + Ingreso Carrera Docente—):

- % Ejec. Remuneraciones acumulado = Σ gasto en Remuneraciones hasta el mes / Ingreso anual Total.
- % Ejec. B&S acumulado = Σ gasto en Bienes y Servicios hasta el mes / Ingreso anual Total.
- % Ejec. Total acumulado = (Remuneraciones + B&S) acumulado / Ingreso anual Total.
- Las tarjetas muestran cada % en **Real** (solo lo ejecutado) y **Real+Proy a diciembre**; el denominador
  es siempre el Ingreso anual Total, así que el % Real nunca supera al de diciembre.
- La tabla mensual marca cada mes **Real / Proy. / Mixto** según el corte real de lo que se está viendo: el
  "Real hasta" de cada entidad en las fuentes y, en SEP, el corte de ingresos y el de remuneraciones de cada RBD
  (las compras siempre son reales; ver "Rótulo Real / Proy. / Mixto" más abajo); en el gráfico la línea sólida
  llega hasta el menor corte y el resto va punteado. Sin ingreso cargado se muestra "—" y un aviso, nunca NaN.
- Las partes mensuales (`partesMensualesOtraFuente` / `partesMensualesSep`) son las mismas que usa el
  dashboard, así que "Consolidado" cuadra con el panel principal.

**Rótulo Real / Proy. / Mixto (L-09).** En **todas** las vistas de % Ejecución (SEP, cada fuente y Consolidado) el rótulo y el estilo de cada
mes (columna "Corte" de la tabla, tooltip del gráfico, tramo punteado y línea "Corte") salen del **corte real efectivo** de lo que se ve, y
**nunca** del selector "Ver resumen acumulado hasta el mes" de la pestaña SEP (ese selector solo decide hasta qué mes se acumulan las casillas
"a <mes>"). Antes, en SEP, todo mes ≤ el selector salía "Real": con el valor por defecto (diciembre) los 12 meses se veían "Real" aunque el corte
real fuera julio o septiembre. Los cortes que se consideran: ingresos de cada RBD (corte propio `ingreso_real_hasta_mes` > mes de cierre global
> `DATA.n_meses`), remuneraciones (`rem.real_hasta_mes`; `DATA.n_meses` si falta) y, en las fuentes, el "Real hasta" de cada entidad; las compras
siempre son reales y la proyección de B&S siempre proyectada (no tienen corte). Convención cuando hay varios cortes (la misma de las fuentes, del
Consolidado y del Visualizador; función `tipoMesPorCortes`): **Real** si TODOS los cortes cubren el mes (mes ≤ el menor corte), **Proy.** si
NINGUNO (mes > el mayor) y **Mixto** entre medio — es decir, cuando la selección agrega RBD con cortes distintos, o cuando los ingresos y las
remuneraciones de un mismo RBD tienen cortes distintos (p. ej. ingresos hasta agosto y remuneraciones hasta julio: agosto sale "Mixto"). El
Reporte personalizado, que colorea celda por celda, deja sin color la que mezcla ambos tipos.

El **Panel principal** resume SEP + las 13 fuentes de un vistazo (todo en tiempo real, sin cargar nada aparte):

- **Chips Total (Real+Proy) / Real / Proyectado**: cambian todas las cifras y gráficos de la pantalla.
- **Franja consolidada**: Ingreso, Gasto Remuneraciones, Gasto Bienes y Servicios, Gasto Total, Saldo y
  entidades en déficit (suma de SEP y las 13 fuentes; siempre sobre el Total, ver "Estado de una entidad"). La franja y los gráficos NO incluyen Fondos Fijos.
- **Una tarjeta por fuente** (14: SEP y las 13 fuentes): saldo destacado (verde/rojo con ▲/▼ y etiqueta, nunca solo color), Ingreso
  vs. Gasto en mini barras, % de ejecución (Gasto/Ingreso, con barra de progreso) y "N de M entidades en
  déficit". **Clic (o Enter/Espacio) en una tarjeta abre la pestaña de esa fuente.** Las cifras coinciden
  exactamente con las tarjetas KPI de la pestaña correspondiente en la misma vista (para SEP, "Ingreso" =
  Ingreso SEP + Carrera Docente, el mismo que usa su Saldo, y siguen el selector "Ver resumen hasta el mes").
  Cada tarjeta lleva además sus montos exactos en atributos `data-*`.
- **Ingreso vs. Gasto por fuente** y **Composición del gasto** (Remuneraciones vs. Bienes y Servicios, en %):
  barras con tooltip al pasar el cursor o enfocar y clic para abrir la pestaña. "Ver datos en tabla" muestra
  los mismos números como tabla.
- **Evolución mensual consolidada** (Ingreso vs. Gasto, enero–diciembre): se arma mes a mes con las mismas
  reglas real/proyectado de cada pestaña (corte "Real hasta" por entidad en las fuentes; en SEP, ingreso real
  hasta el corte de ingresos de cada RBD —ver "Corte de ingresos y mes de cierre" más abajo—, remuneraciones hasta
  el corte de cada RBD, compras siempre reales y proyección de B&S siempre proyectada). Es la serie del año completo: no depende del selector "Ver resumen hasta el mes" de SEP.
  Los tests verifican que su total cuadra con la franja consolidada en las 3 vistas.
- **Atención**: las 8 entidades **en Déficit** con el saldo más negativo (según la vista elegida) entre SEP y todas las
  fuentes; clic abre la pestaña y el detalle de esa entidad. Usa la misma noción de Déficit que el resto del panel (ver "Estado de una
  entidad"): en la vista Total son exactamente las entidades con Estado Déficit —las mismas que cuenta la franja— y, en JUNJI, las que lo están
  por el saldo de Operación para B&S llevan su causa; en las vistas Real y Proyectado, las de saldo negativo en esa vista (el Estado se
  calcula siempre sobre el Total).
- **💼 Fondos Fijos — control operativo** (recuadro, `renderDashFondosFijos`): gasto aceptado, pendiente de registrar en General y pendiente SIGFE de las 68 entidades, con un enlace a la pestaña. No suma
  a ninguna cifra del panel (ver «Fondos Fijos»).
- **Mes de cierre** (solo lectura): bajo el título hay una línea "📅 Mes de cierre: Septiembre · ⚠ N entidades con corte
  distinto al cierre global" con un enlace a la pestaña SEP, donde está el control (ver abajo).
- **🖨 Exportar PDF** del dashboard (mismo mecanismo de impresión del navegador; se ocultan la barra de
  pestañas y los controles).

Funciones: `computeTotalesSepParaDashboard()` (adaptador de SEP con la misma forma que
`computeTotalesOtraFuente`), `irAPestana(tabId)`, `renderDashboard()` y las de gráficos (`renderDashComparativo`,
`renderDashComposicion`, `renderDashMensual`, `renderDashAtencion`). Los gráficos usan la paleta del panel
(Ingreso azul `--series-1`, Gasto naranja `--series-2`, Bienes y Servicios violeta `#7c3aed`). El contraste de todo
el texto está verificado por `tests/specs/a11y_contraste.mjs`; la separación para daltonismo se revisó con el validador de paletas del skill
`dataviz` (esa revisión no se puede reproducir desde este repositorio).

### Paleta y formato

Usa la misma paleta y formato que el resto de los paneles de Finanzas SLEP Petorca (Control de
DC y Facturación, Panel Impresora de Pago Proveedores BancoEstado): fondo azul-gris claro,
tarjetas blancas con sombra suave, acento azul, y tarjetas KPI en tonos pastel según el tipo de
dato (azul = ingreso, ámbar = gasto, verde/rojo = saldo según el signo, gris = conteos neutros)
— para que cada número se identifique de un vistazo, pensado para que lo mire más de una persona
a la vez. Las variables de color viven en `:root` (no en una clase particular) justamente para
que tanto la pantalla de login como el panel interno compartan la misma paleta.

### Accesibilidad y teclado (WCAG 2.1 AA)

El panel se puede usar sin ratón y con lector de pantalla. Qué hay y cómo se comprueba:

- **Estructura de la página.** `<header>` (banner), `<nav aria-label="Secciones del panel">` con la barra de pestañas y un único `<main>` que
  contiene los 18 paneles. Los cuatro diálogos (detalle por RBD, detalle de una fuente, detalle de Fondos Fijos y "❓ Cómo usar") cuelgan fuera de la zona principal
  (si el de Fondos Fijos quedara dentro de ella, no se podría inertizar el fondo).
- **Pestañas** (patrón WAI-ARIA *tabs*). Los tres grupos (Inicio / Fuentes de financiamiento / Análisis) son `role="tablist"`; cada pestaña es
  `role="tab"` con `aria-selected` y `aria-controls`, y cada panel `role="tabpanel"` con `aria-labelledby`. Solo la pestaña activa está en el orden de
  **Tab** (las otras 17 tienen `tabindex="-1"`). Con el foco en la barra: **← / →** pasan a la pestaña vecina **y la abren** (las 18 forman una sola
  secuencia aunque estén en tres grupos; del final se vuelve al principio), **Inicio / Fin** van a la primera / última, **Enter** o **Espacio** también
  activan. Al abrir una pestaña desde una tarjeta del Panel principal, el foco pasa a esa pestaña (antes se perdía).
- **Diálogos modales.** Cada uno es `role="dialog" aria-modal="true"` con nombre (su título). Al abrirlo el foco entra al botón **✕ Cerrar**, **Tab /
  Shift+Tab** ciclan solo dentro del diálogo, el resto de la página queda `inert` (ni foco ni lectores de pantalla) y **Escape**, ✕ o un clic en el velo lo
  cierran. Al cerrar, el foco vuelve a lo que lo abrió (la fila o el botón ▸, o "❓ Cómo usar"); si esa fila se repintó por un cambio de otra persona se
  usa la fila vigente de la misma entidad, y si se abrió desde el panel "Atención" (que cambia de pestaña) vuelve a la fila de esa entidad. El contenido del
  diálogo se sigue reconciliando con cada cambio remoto sin mover el foco, el cursor ni lo tecleado.
- **Nombres accesibles.** Toda celda de monto se llama `<concepto>, <mes>, <entidad>` (p. ej. "Remuneraciones (Subt. 21), enero, RBD 1121"; en el modal de Fondos Fijos `<campo> <MES>`, p. ej.
  "Rendido por director(a) MARZO", y cada «Ver / editar» dice de qué entidad es); los
  buscadores, filtros y selectores tienen etiqueta; los botones solo-icono (✕, 🗑, ✏️, ⧉, 🖨, 📅, ▸) llevan `aria-label` y las acciones de cada fila dicen
  de qué entidad son ("Descargar PDF del RBD 1121"). Regla: ningún control depende de `title` o `placeholder` como único nombre.
- **Contraste.** Todo texto visible (también en estado *hover*, con foco y en los avisos de sincronización) cumple 4,5:1 (3:1 si mide ≥ 24 px, o ≥ 18,66 px
  en negrita). Los colores están en los tokens de `:root`: `--text-muted`, `--status-good`, `--status-critical`, `--tone-green-fg`, `--tone-amber-fg` y
  `--series-2-btn` (fondo de los botones naranjas con texto blanco) ya salen ≥ 4,5:1 sobre blanco, el fondo de página y las tarjetas tintadas; al agregar un
  color nuevo conviene probarlo con `node tests/run.mjs spec a11y_contraste`. Quedan exentos los controles deshabilitados (p. ej. el selector de entidad de
  % Ejecución cuando no aplica).
- **Foco visible.** Un único `:focus-visible` para todo el panel: contorno sólido de 2 px (`--focus-ring`, #1d4ed8) separado 2 px del control (dentro de las
  tablas con scroll se dibuja hacia adentro para que no lo recorten). Solo aparece al navegar con el teclado: el clic del ratón no lo muestra, y los estilos
  de *hover* no cambian.

Pruebas automáticas (Playwright): `a11y_modales` (los 4 diálogos, incluido el de Fondos Fijos), `a11y_pestanas`, `a11y_nombres`, `a11y_contraste` y `a11y_foco`, que también recorren la pestaña y el modal de Fondos Fijos y las pestañas de las fuentes nuevas (ver `tests/README.md`).

### Formato de números (presentación es-CL)

Todo lo que se **ve** en pantalla, en los modales y en lo que se imprime usa el mismo formato (funciones `fmtCLP`,
`fmtPct` y `fmtMillones` de `index.html`):

| Qué | Formato | Ejemplo |
|---|---|---|
| Pesos | `$` + miles con punto, sin decimales; el signo negativo va **antes** del `$` | `$1.234.567` · `-$1.234.567` · `$5.000` |
| Porcentaje | una decimal con **coma** (también los enteros) y miles con punto | `54,6%` · `100,0%` · `1.234,5%` |
| Millones (gráficos y tarjetas del Panel principal) | coma decimal y miles con punto | `22,1 M` · `5.061 M` |

Los **respaldos y las salidas de intercambio conservan su propio formato (es contrato y no cambia)**: los CSV y Excel
de respaldo (p. ej. el resumen SEP trae `54.6%` y montos sin separadores), el JSON y el CSV de compras para
SUPEREDUC. Las celdas editables de los meses muestran el monto tal como se teclea (`1500000`, con coma para decimales).

### Acceso: correo institucional + enlace mágico

El panel es de acceso restringido. Al abrirlo, ingresa tu correo institucional
(`nombre.apellido@sleppetorca.gob.cl`) y presiona "Enviar enlace de acceso": llega un correo con
un enlace de acceso sin contraseña (*passwordless*) que expira en 1 hora. Al hacer clic en ese
enlace quedas autenticado en el panel. Solo los correos de la whitelist (constante
`ALLOWED_EMAILS` en `index.html`, la misma lista usada en Firestore Rules) pueden entrar — si tu
correo no está autorizado verás "Acceso denegado" y deberás pedirle a Wilson Rojas que lo agregue
en ambos lugares. En el campo de correo, **Enter** envía el enlace (igual que el botón); si el correo no está
autorizado, la pantalla "Acceso denegado" cierra esa sesión y ofrece **"Usar otro correo"**, que vuelve al formulario
limpio sin recargar la página.

**A dónde vuelve el enlace del correo.** El enlace lleva de regreso a la URL **real de la página**
(origen + ruta, sin `?query` ni `#hash`) cuando el panel se sirve por `http`/`https` — en producción
`https://finanzas-slep-petorca.github.io/Monitoreo-Ingresos-y-Gastos-SLEP-Petorca-2026/` (GitHub
Pages). Si el panel se abre desde un archivo local (`file://`), el enlace usa esa URL de producción
como respaldo (constante `URL_PRODUCCION` en `index.html`). Así un cambio de nombre del repositorio
ya no deja el enlace apuntando a una página que da 404; si algún día cambia el dominio, además hay
que agregarlo en Firebase Console → Authentication → Settings → *Authorized domains*. Al completar el
acceso, el panel borra de la barra de direcciones los parámetros del enlace (`apiKey`, `oobCode`…).

### Impresión / PDF

Los botones "🖨 Exportar PDF" (Panel principal, SEP, cada fuente, % Ejecución, Reportes) y el 🖨 de cada fila usan el
diálogo de impresión del navegador (hoja horizontal Carta o A4). Al imprimir se ocultan las pestañas, los controles
(botones, filtros) y todo lo de sesión ("Cómo usar", "Cerrar sesión", "Conectado como" y el estado de
sincronización). La tabla SEP y la fila del PDF individual de un RBD se compactan (9 px, encabezados en varias líneas)
para que la columna **Estado** entre completa en la hoja, y el espacio sobrante al final del documento se elimina para
que no salga una última hoja en blanco. `tests/specs/impresion_paginas.mjs` lo verifica generando los PDF con Playwright.

### Edición colaborativa en tiempo real

Las tablas de Ingreso SEP y Remuneraciones son editables directo en el navegador, mes a mes. Bienes
y Servicios (Subt. 22 y 29) se carga distinto: en vez de escribir un total mensual a mano, cada RBD
tiene un "Registro de compras" con los mismos campos que exige SUPEREDUC al cargar los gastos
(código de cuenta oficial, tipo y número de documento, fechas, proveedor, montos, documento
original) más el **N° DC** de uso interno (ver abajo) — el ítem y el mes se calculan solos a partir de esas compras, agrupadas por código de
cuenta y por el mes de la Fecha Documento. Cada compra ya cargada se puede editar (✏️, corrige sus
datos sin duplicarla), duplicar (⧉, precarga el formulario con los mismos datos para una compra
parecida) o eliminar (🗑). El botón "⬇ Compras SUPEREDUC (CSV)" descarga todas las
compras de todos los RBD con las columnas de la plantilla de SUPEREDUC; en la columna
"Acciones" de cada fila, el botón "⬇ CSV SEP" descarga ese mismo formato pero solo con las compras
de ese RBD — útil para cargar los gastos de un establecimiento a la vez en la plataforma de
SUPEREDUC, que exige subir por RBD (por eso el archivo con todos los RBD no se puede subir tal cual).

**Cómo se arma el CSV de SUPEREDUC.** Sigue el Manual de Usuario de Rendición de Cuentas 2026
(Cap. III, columnas A–M y Tabla 02), sin cambiar lo que el panel guarda ni lo que muestra:
el *Tipo de documento* sale como **código** (`FACEL`, `BOL`, `NOTACRE`…; los documentos de honorarios,
`BOLH`/`BHE`/`BOLHE`/`BPST`/`BPSTE`, ya **no son una opción** del selector de compras: se registran en Honorarios, ver abajo); las fechas salen
**dd-mm-aaaa**; la descripción se recorta a **100** caracteres; el RUT sale **sin puntos y con
guion** (`76123456-7`); y *Documento Original* va **vacío** salvo en notas de crédito/débito, donde
debe ser `número-TIPO` (p. ej. `123-FAC`). Una misma función (`normalizaFilaCompraSupereduc`)
sirve a SEP y a las fuentes. Antes de descargar, el panel **avisa cuántas compras** traen datos que
la plataforma rechazaría y por qué (tipo sin código oficial, fecha inválida, fecha de pago anterior
a la del documento o fuera de 2026, monto gasto mayor que el del documento, descripción de más de
100 caracteres, nota de crédito/débito sin `número-TIPO`; y un aviso para las compras **antiguas** con un
tipo de documento de honorarios: «muévelo al registro de Honorarios», porque SUPEREDUC las recibe en su Libro de
Honorarios, Cap. IV, no en el de Compras); si cancelas el aviso no se descarga nada. El archivo, si se confirma, se descarga igual con los datos tal como están en el panel.

**N° DC (Documento Contable interno).** Cada compra tiene un campo propio **N° DC** (`documentoContable`, texto
libre de hasta 100 caracteres, p. ej. `DC_344`): el número del documento contable interno, es decir, la
carpeta/SET donde está el respaldo del gasto y la única pista de que ese gasto ya fue registrado. Está en el
formulario y en la tabla de compras (columna siempre visible, junto a *Doc. original*) del modal de SEP y del modal
de las 4 fuentes con registro de compras (General, PIE, Mantenimiento, Pro-Retención, incluida la entidad AC), y sigue
las mismas reglas que el resto de la compra (editar ✏️, duplicar ⧉, eliminar 🗑, guardado en tiempo real: la clave
`documentoContable` va en el mismo mapa de la compra y se fusiona celda a celda).

- **No va al CSV de SUPEREDUC** (las columnas A–M no cambian). Solo está en el Excel de respaldo/importación
  (columna **N° DC**, al final de la hoja COMPRAS; un archivo antiguo sin esa columna se importa igual y no borra los
  N° DC que ya tenían las compras) y en el XLS/PDF de cada fila.
- **Doc. original queda solo para notas de crédito/débito** (`número-TIPO`, p. ej. `123-FAC`), que es lo único que
  usa SUPEREDUC. Con cualquier otro tipo de documento el campo se *atenúa* (rótulo más suave, borde punteado) pero
  **no se deshabilita**: así no se ocultan ni se bloquean los valores que ya tienen las compras existentes.
- **Datos anteriores.** Mientras un DC siga escrito en *Doc. original* (`DC_344`, `DC-33`, `DC_22 - No hay PME`;
  se reconoce con `/^\s*DC[\s_-]*\d+/i`, que no calza con `123-FAC`), la columna N° DC lo **muestra** en cursiva
  (tomado de *Doc. original*) sin tocar lo guardado. En el CSV de SUPEREDUC ese valor **no sale como "Documento
  Original"** (sale vacío; si la compra es nota de crédito/débito cuenta en el aviso previo como "sin Documento
  Original").
- **Botón admin "🗂 Migrar DC (n)"** (junto a "Revisar duplicados", visible solo para `ADMIN_EMAILS`; el contador
  `(n)` aparece solo si hay algo que migrar). Pide confirmación mostrando cuántas compras se verán afectadas (SEP y
  fuentes con compras), mueve el valor **completo** de *Doc. original* a *N° DC* (sin interpretar el comentario) y deja
  *Doc. original* vacío. Solo toca compras con *N° DC* vacío y un DC en *Doc. original*, así que repetirlo no cambia
  nada. Escribe un `set` con `merge:true` por documento en lotes (`writeBatch`) de a lo más 400 operaciones (cada
  documento cuenta como 2: el `set` y la marca de hora de la auditoría; es decir, hasta 200 documentos por lote).
- N° DC es texto libre: se escapa siempre con `escHtml` y, en Excel, `neutralizaFormula` le antepone un apóstrofo si
  empieza con `=`, `+`, `-`, `@` (al importar se quita).

**Signo de las notas de crédito y de débito.** SUPEREDUC espera la nota de **crédito en negativo**, así que el signo ya no
depende de lo que escriba la persona: una **nota de crédito** (`NOTACRE`) siempre tiene `montoGasto` y `montoDocumento`
**negativos** (−|monto|), una **nota de débito** (`NOTADEB`) siempre **positivos** (+|monto|) y cualquier otro tipo se deja
**como se digitó** (una factura en negativo sigue en negativo; no se inventan signos). Una nota de crédito cargada en
positivo ya no suma gasto: lo resta. La regla se aplica en todo el flujo con las mismas funciones (`signoDeTipoDocumento`,
`montoGastoCompra` / `montoDocumentoCompra`, `conSignoDeNota`):
- **Lectura de Firestore** (`sanitizaCompra`): el signo se normaliza **en memoria**, así que tabla, cálculos y exportaciones
  ven siempre el signo correcto aunque en Firestore haya una NC guardada en positivo. Leer **no escribe nada**: el valor
  guardado se corrige solo la próxima vez que se edite esa compra (✏️ → "💾 Guardar cambios") o se vuelva a importar.
- **Formulario** (SEP y las 4 fuentes con compras, al agregar, editar y duplicar): se guarda ya normalizado. Con el tipo
  "Nota de crédito" / "Nota de débito" el formulario muestra una ayuda ("Las notas de crédito se registran con monto negativo;
  se ajusta automáticamente").
- **Importar Excel** (hoja COMPRAS de SEP y de las fuentes): igual (reemplazo total: ver «Cargar un Excel … = REEMPLAZO TOTAL»).
- **Cálculos y vistas**: `itemsFromCompras` (y por lo tanto el ítem/mes de cada RBD, Real/Proyectado, KPI, Visualizador, Reporte
  personalizado, Panel principal y % Ejecución) suma `montoGastoCompra(c)`; las tablas de compras, el CSV de SUPEREDUC y los
  Excel/PDF por fila muestran el valor normalizado. La comprobación "monto gasto mayor que el documento" del aviso previo al
  CSV sigue comparando en **valor absoluto**.

**Importar sin duplicar: ID vacío o "0".** *(Esta sección describe el modelo de IDs; la importación ya no «actualiza» ni «fusiona»: cada carga reemplaza por completo lo que trae el archivo, ver «REEMPLAZO TOTAL».)* En la hoja COMPRAS, una fila con un **ID real** conserva ese ID. Un ID **vacío**
(la celda vacía llega como el número `0`), `0`, `"0"`, `"00"` (cualquier cantidad de ceros), `"undefined"`, `"null"`, `"NaN"`, `"#N/A"`, `"#REF!"`,
`"#VALUE!"`, uno o más guiones (`-`) o solo espacios **cuenta como sin ID**: antes cada importación inventaba un ID nuevo (reimportar el mismo archivo duplicaba todas las compras) o, con el texto
`"0"`, todas las filas de un RBD colapsaban en una sola compra con la clave `"0"`. Ahora la compra recibe una **clave determinista
según su contenido** (`imp-<hash de 53 bits>`), de modo que reimportar el mismo archivo da las mismas claves (también en otra
sesión o al otro día) y compras distintas nunca se pisan. La **composición** (`firmaContenidoCompra`): código de cuenta + tipo de
documento (por código SUPEREDUC) + N° de documento + fecha documento + fecha pago + monto gasto y monto documento (ya con el signo
por tipo y redondeados a pesos, como los exporta el Excel) + RUT normalizado + descripción + nombre del proveedor (sin mayúsculas ni
espacios repetidos). Se incluyen descripción y proveedor porque dos boletas sin N° ni RUT del mismo día y monto pero de cosas
distintas son compras distintas; **no** entran N° DC ni Documento Original (anotaciones que pueden completarse después sin que la
compra deje de ser la misma). Decisiones: (1) filas **idénticas** sin ID (en el mismo archivo, o iguales a una compra ya guardada con
cualquier ID real) se tratan como **una sola** compra: la fila actualiza esa compra en vez de crear otra; si difieren en algo de lo
anterior, son compras distintas; (2) una compra guardada bajo la clave `"0"` (rastro del bug antiguo) nunca se une a una fila sin
ID: la fila se une a su copia con ID real o recibe una clave `imp-…` — esa entrada no se toca (la limpia la herramienta admin
"Revisar duplicados (ID "0")", que no cambió); (3) si la clave `imp-…` la ocupa **otra** compra (colisión de hash, o una compra que
se editó después de importarla), la fila nueva usa `imp-…-2`, `-3`… y no pisa nada. Aplica al importador de SEP y al de las fuentes
con compras.

**Avisos de fecha y de gasto "sin contabilizar" (solo avisos: no cambian ningún total).** El mes de un gasto se cuenta por la
**Fecha Documento** (no por la Fecha Pago). `itemsFromCompras` solo mira el mes de esa fecha, así que:
- **Quedan EXCLUIDAS de todos los totales** (por ítem, por mes, Real/Proyectado, Visualizador, Reportes, Panel principal, % Ejecución):
  (1) una compra cuyo **código de cuenta no está en el catálogo** (SEP: cuentas Subt. 22/29 de SEP; fuentes: plan de cuentas 2026), y
  (2) una compra cuya **Fecha Documento no empieza con `aaaa-mm-dd`** (`10/03/2026`, `10-03-2026`, `2026-3-5`, `marzo`, vacía) **o cuyo mes
  no existe** (`2026-13-01`, `2026-00-10`).
- **SÍ entran**, por su mes y **sin mirar el año**: `2025-12-30` (se suma en diciembre), `2027-01-15` (en enero), un día que no existe
  (`2026-02-31`, `2026-04-99`) y cualquier texto detrás de la fecha (`2026-05-10T00:00:00`). La Fecha Pago nunca se usa. Una compra
  con cuenta no habilitada para la subvención (⚠ del plan de cuentas) también entra: solo se marca.
- **Formulario** (SEP y fuentes): validación en vivo de las fechas (formato; "la fecha está fuera de 2026" si el año ≠ 2026; fecha de
  pago anterior a la del documento). **No impide guardar**, solo avisa.
- **Tabla de compras** (SEP y fuentes, no en los PDF): insignia por fila con `title` explicativo — "⚠ fecha fuera de 2026" (fecha
  de documento o de pago de otro año), "⚠ fecha no válida: no se contabiliza" (formato no reconocido o mes inexistente), "⚠ fecha no válida"
  (día que no existe: sí se cuenta) y "⚠ cuenta no reconocida: no se contabiliza" — y un resumen sobre la tabla: "N compras con avisos;
  $X sin contabilizar" (X es el monto neto, con el signo por tipo, de las compras que quedaron fuera de los totales).
- **"Datos a revisar"** (SEP) suma los RBD con compras con avisos a los de siempre (gasto B&S > 3 × el marco = "posible error de
  imputación"); la tarjeta aclara cuántos RBD se agregaron por esta causa, la fila del RBD muestra la marca "revisar" (con su motivo en el
  `title`) y la columna "Alerta" del Excel/CSV de resumen dice "Revisar". Las fuentes no tienen un contador "Datos a revisar": ahí los
  avisos se ven en las filas y en el resumen del registro de compras.

A diferencia de una planilla o de una sesión de navegador aislada, cada cambio (edición de celda,
compra agregada o eliminada) se guarda solo (con un pequeño retraso de ~400ms tras dejar de
escribir, o al instante al agregar/eliminar una compra o salir de una celda) en una base de datos
compartida (Cloud Firestore) y se propaga en segundos a todas las personas que tengan el panel
abierto — sin recargar la página.

**Cómo se escriben los montos.** Las celdas de monto aceptan lo que se teclea o se pega con formato
chileno: `1500000`, `1.500.000`, `1,5`, `1.234,5`, `$ 1.500.000`, `-2.500`. El punto es separador de
miles **solo** si calza con grupos de 3 dígitos (`1.500`, `12.345.678`); una coma, o un punto con otra
cantidad de dígitos detrás, es decimal (`1,5`, `1.5`, `1234.567`); vacío = 0 (sin valor). Un texto que no
es un número (`abc`, `1.2.3`) se **rechaza**: la celda se marca en rojo, no se guarda nada y, al salir de
la celda, vuelve al valor que estaba guardado. Un monto de valor absoluto igual o mayor a 10 billones (`1e13`) también se rechaza. Teclear letras no hace nada. Mientras la celda tiene el foco
se muestra exactamente lo que escribiste; al salir se normaliza (`1.500.000` → `1500000`).

**Lo que escribes no se altera por lo que hagan otras personas.** El panel recibe un cambio por cada
edición de cualquiera de las personas conectadas (hay 19 correos autorizados en `ALLOWED_EMAILS`; de cualquier RBD) y el eco de tu propio guardado.
Con el modal de detalle abierto esos cambios se **reconcilian** con lo que ya está en pantalla (no se
reconstruye el modal): la celda que estás tecleando conserva su texto, su cursor y su foco; el
formulario de compra (campos a medias y modo edición "💾 Guardar cambios") no se toca; y solo
aparecen o desaparecen las filas que realmente se agregaron o borraron. Lo que ya tecleaste y aún no
llegó a Firestore se superpone a lo recibido, así que nunca retrocede. El modal de las fuentes
(Otras Fuentes) funciona igual y además refleja los cambios y borrados que hacen otras personas.

### Carga masiva de compras por Excel

Si tienes muchas compras para cargar de una sola vez, no hace falta escribirlas una por una en el
formulario: el botón "⬇ Excel" incluye una hoja **COMPRAS** (una fila por compra, con las mismas
columnas del formulario — RBD, Código, Tipo y N° de documento, Fecha Documento, Fecha Pago,
Descripción, Proveedor, Montos, Documento original, N° DC — más una columna **ID**). Puedes editar esa
hoja o pegar filas nuevas y volver a subirla con "⬆ Importar Excel": las filas con **ID vacío (o `0`)**
se cargan como compras nuevas —con una clave calculada según su contenido, así que volver a subir el
mismo archivo no las duplica (ver arriba "Importar sin duplicar")—, y las filas con un **ID ya existente**
(el que trae el propio Excel exportado) actualizan esa misma compra en vez de duplicarla — por eso
conviene exportar primero, editar sobre esa base y volver a importar, en vez de partir de un Excel armado
desde cero. Las notas de crédito/débito se normalizan al importar (NC en negativo, ND en positivo). Las
fechas se pueden escribir como texto (`2026-03-15`) o como fecha de Excel, ambas se reconocen al
importar.

**Nombres válidos.** Un concepto de B&S, el ID de una compra o el nombre de un ítem de ingreso se usan
como *clave* dentro del documento del RBD, y Firestore rechaza el guardado **completo** de ese RBD si
una clave está vacía, es de la forma `__algo__` o pesa más de 1500 bytes (UTF-8). Por eso se validan
al crear el concepto (aviso claro, no se agrega) y al importar un Excel: las filas con un nombre
inválido se **omiten** y el resumen de la importación las lista (hoja, fila y motivo); el resto de la
importación sigue. La barra `/` es válida en un concepto (`Agua/Luz`); no lo es en el RBD (ID de
documento) de una fila de Excel, que también se valida.

Cada RBD muestra quién hizo la última edición y cuándo ("Última edición en este RBD: ..."), y la
barra bajo el título muestra el estado general de sincronización. El botón "⬇ Descargar carga
(JSON)" y "⬇ Excel" / "⬆ Importar Excel" siguen disponibles, ahora como respaldo manual — ya no
son necesarios para que los cambios queden guardados (la importación de Excel ya no trae hojas
SUBT22/SUBT29, esos gastos se cargan como compras; el Excel que se exporta todavía trae esas dos hojas, derivadas de las compras y solo de
consulta, y el importador las ignora).

El botón "⬇ Excel" descarga la carga completa (hojas `INGRESO`, `REMUNERACIONES`, `SUBT22` y `SUBT29` —estas dos solo de consulta—, `COMPRAS`,
`BYS_PROYECCION`, `HONORARIOS` y `HON_PROYECCION`) lista para reimportar; es distinto del botón "⬇ Excel (resumen general)", que descarga en una sola hoja el
mismo resumen que se ve en pantalla y que trae "🖨 Exportar PDF (general)" (Ingreso SEP, gastos,
% de ejecución, saldos, Estado) para todos los RBD que cumplan el filtro/búsqueda actual.

### Honorarios (Subt. 21) en SEP: registro por boleta

Los honorarios son **Subtítulo 21 pero no son remuneración**: SUPEREDUC los recibe en su propio libro (Libro de Honorarios, Cap. IV del
Manual de Usuario). En el detalle de cada RBD de **SEP**, justo debajo de «Remuneraciones (Subt. 21)», está el bloque **Honorarios (Subt. 21)**.
*En esta primera entrega solo existe en SEP; las demás fuentes y Administración Central llegan en una PR posterior.*

- **Una fila por boleta** («Registro de honorarios SEP»), como el registro de compras: cuenta, tipo de documento (solo los 5 de honorarios:
  `BOLH`, `BHE`, `BOLHE`, `BPST`, `BPSTE`), N° de documento, Fecha de Documento, Fecha de Pago, descripción, RUT y nombre del prestador, Monto Gasto,
  Monto Documento y **N° DC**. El formulario es el mismo para agregar, editar y duplicar; cada boleta se guarda por su id (`honorarios.{id}`) con
  `merge`, así que dos personas editando boletas distintas del mismo RBD no se pisan.
- **Solo el bruto de la boleta**: no hay retención ni líquido. Monto Gasto = Monto Documento salvo que se reparta una boleta entre varias cuentas
  (entonces el Gasto es menor). Las boletas son siempre **positivas** (no hay notas de crédito).
- **Cuentas**: solo las del catálogo de honorarios (36 cuentas del Plan de Cuentas 2026 cuyo recuadro «Documentos Habilitados» lista algún tipo de
  honorarios, cada una con los tipos que acepta; `410803` solo acepta honorarios y `411801` solo BHE). Cuáles se pueden usar en una subvención lo
  decide el Plan de Cuentas. El catálogo es un dato versionado (`data/honorarios_cuentas_2026.json`) que se regenera con
  `scripts/extract_honorarios_cuentas.py` (ver `data/honorarios_cuentas_2026_verificacion.md`).
- **Mes**: una boleta cuenta en el mes de su **Fecha de Documento**. La fila de solo lectura «Honorarios (Subt. 21)» del detalle por mes suma las boletas
  de cada mes. Una boleta **sin fecha de documento válida o de una cuenta fuera del catálogo no suma** (se marca con un aviso en la tabla y en un resumen
  sobre ella: no se descarta, se corrige o se borra a mano). Otros avisos **solo informan y no cambian ningún total**: fecha de documento o de pago de otro
  año o fuera de orden, cuenta no habilitada para SEP en el Plan de Cuentas, tipo que no es de honorarios o que la cuenta no acepta, y monto no positivo.
- **Honorarios (Proyección)**: tabla editable, una fila por cuenta, con los meses que faltan (igual que la proyección de Bienes y Servicios); siempre
  cuenta como proyectado. Si el selector «Ver resumen hasta el mes» está en un mes anterior, se cortan boletas y proyección.
- **Datos personales**: el RUT y el nombre del prestador los ven los correos autorizados (los mismos que acceden al panel).
- **Compras antiguas con tipo de honorarios**: siguen sumando en Bienes y Servicios (las cifras no cambian) y muestran «⚠ muévelo a Honorarios»; las mueve
  la persona a mano (no hay botón de migración): se carga la boleta en Honorarios y se borra la compra.
- **Excel**: las hojas `HONORARIOS` (una fila por boleta, con su **ID**, el tipo como código y N° DC) y `HON_PROYECCION` (formato de `BYS_PROYECCION`). Al
  importar, una fila con ID existente actualiza esa boleta; con ID vacío se crea con una clave calculada del contenido (volver a subir el archivo no
  duplica); el Excel no borra nunca boletas. Las filas que no se pueden importar (RBD inexistente, cuenta fuera del catálogo, tipo no permitido, sin fecha,
  monto ≤ 0, ID inválido) se listan en el resumen con hoja, fila y motivo. Un Excel antiguo sin estas hojas se importa igual. En el JSON de respaldo van
  como `honorarios_por_rbd` y `hon_proyeccion_por_rbd`.
- **Pendiente (PR-2)**: el CSV del Libro de Honorarios (formato y validaciones del manual) y sus botones. **No existe todavía**: el «⬇ CSV SEP» sigue
  siendo solo de compras.

### Honorarios (Subt. 21) en las fuentes de financiamiento (PR-3)

El mismo bloque «Honorarios (Subt. 21)» de SEP (fila mensual de boletas siempre Real, proyección, formulario único para agregar/editar/duplicar, registro con avisos
⚠) está en el modal de **cada entidad de cada fuente** —RBD, Administración Central y jardines (GESPARVU)—, debajo de Remuneraciones. Lo único que cambia entre fuentes es la
**clave** de la boleta y de la proyección:

| Fuentes | Clave | Selector de tipo |
|---|---|---|
| Subv. General, PIE, Mantenimiento, Pro-Retención | **cuenta** del catálogo de honorarios (36 cuentas); la habilita la columna del Plan de Cuentas de la subvención (la fila AC de General usa «Adm. Central General») | solo los tipos que acepta la cuenta |
| JUNJI, FAEP, Subtítulo 31, Asignación Familiar, FIGA, Aporte Fiscal Educación y Aporte Fiscal JUNJI | **concepto** (texto libre, con sugerencias; sin `__x__` ni más de 1400 bytes) | los 5 tipos de honorarios |
| Recuperación Licencias Médicas | **no lleva honorarios**: es una fuente exclusivamente de ingresos (sin gasto) | — |

- **No hay 70/30 en las fuentes**: `gasto total = remuneraciones + honorarios + B&S` (Asignación Familiar: remuneraciones + honorarios), y el saldo y el Estado (Déficit ⇔ saldo < 0)
  los incluyen. Las boletas son siempre **Real** (mes = Fecha Documento, sin importar el «Real hasta» de la entidad) y la proyección siempre **Proyectada**, y se SUMA a las boletas.
- **JUNJI**: los honorarios son gasto de personal; entran en el saldo total y el Estado pero **no** en el saldo de Operación para B&S (`saldo_operacion_bys`, ver «Gasto de Remuneraciones de JUNJI en 4 líneas»), igual que las
  Remuneraciones; el BDL, la Homologación y la Carrera Docente Parvularia tampoco se descuentan ahí. Desde la división del gasto de Remuneraciones en 4 líneas,
  `saldo_operacion_bys = ingreso de Operación − Gasto Rem. Operación − exceso de las líneas restringidas − B&S` (los honorarios siguen sin entrar).
- **Tipos de honorarios en las compras**: ya no son opción del selector de compras de ninguna fuente. Una compra antigua con esos tipos (por cuenta o por concepto) sigue sumando en B&S y
  muestra «⚠ muévelo a Honorarios»; no hay botón de migración.
- **Vistas**: tarjeta «Gasto Honorarios» (Real / Proyectado / Total) y columna «Gasto Honorarios (Subt. 21)» en la tabla de cada fuente (también Subt. 31 y Asignación Familiar); el Panel principal
  (tarjetas, franja, tabla por fuente, gráficos apilados con el segmento «Honorarios», evolución mensual y «Atención»), % Ejecución (tercera serie «Honorarios (Subt. 21)» para SEP, cada fuente y el
  Consolidado; Subt. 31 y Asignación Familiar tienen su chip), Visualizador (serie «Honorarios») y Reporte personalizado (`Honorarios — boletas`, `Honorarios — proyección` y una línea por cuenta o concepto).
  **Son los mismos números en todas las vistas.** Sin honorarios cargados las cifras no cambian.
- **Excel y PDF**: las hojas `HONORARIOS` y `HON_PROYECCION` (por cuenta con `Codigo` + `Item` en General/PIE/Mantenimiento/Pro-Retención; por concepto con `Concepto` en las demás) van antes de `META`; el
  Excel individual (XLS por fila) y el PDF de la entidad las traen; Recuperación LLMM no las exporta. Un Excel anterior sin estas hojas se importa igual y no toca ninguna boleta; si el Excel trae la hoja `HONORARIOS`, **reemplaza todas las boletas de la fuente** (reemplazo total).
- **Datos**: `otras_fuentes.{fuente}.honorarios.{id}` (boleta; con `codigo` o `concepto`) y `otras_fuentes.{fuente}.hon_proyeccion_items.{cuenta|concepto}` (`{ meses, total }`). Se escriben por boleta
  o por mes con `merge`; la lectura es tolerante (entradas que no son objetos, montos de texto o mapas de otro tipo se ignoran sin escribir) y valida las claves de mapa.

### Cargar un Excel en una fuente = REEMPLAZO TOTAL (el panel es un espejo exacto del Excel)

**Alcance:** las 13 fuentes de financiamiento (Subv. General, PIE, Mantenimiento, Pro-Retención, JUNJI, FAEP, Subt. 31, Recuperación LLMM, Asignación Familiar, FIGA y los dos Aportes
Fiscales), **el importador de SEP** («⬆ Importar Excel» de la pestaña principal) **y el de Fondos Fijos** («⬆ Importar Control Fondos Fijos»). Los tres usan la **misma maquinaria** (plan,
resumen de control, `writeBatch` con `mergeFields`, respaldo + «Deshacer», cuadratura, «Vaciar»); solo cambia el mapa «hoja → campos» (secciones siguientes).

**Qué hace «⬆ Importar Excel» ahora.** Cada carga de una fuente **reemplaza por completo, hoja por hoja, lo que el archivo trae**; el Excel es la única verdad:

- Para cada hoja que el archivo **sí** trae, el estado de esa hoja en **todas** las entidades de la fuente pasa a ser exactamente el del archivo: una fila que ya no
  está **desaparece** del panel y de Firestore; una fila modificada (otro código de cuenta, otra fecha de pago, otro N° de documento…) queda **una sola vez, con su valor
  nuevo**; una entidad que no aparece en la hoja queda **vacía (en $0 / sin filas) en esa hoja**. En `META`, una entidad ausente vuelve al corte «Real hasta» por defecto.
- Una hoja que el archivo **no** trae **se conserva** (un Excel antiguo sin `HONORARIOS` no borra boletas) y el resumen lo dice. Una hoja con el encabezado de otra
  fuente (`Codigo` en una fuente por concepto, o `Concepto` en una con cuenta) se **omite entera** y se avisa. En JUNJI la hoja antigua `REMUNERACIONES` pasa a Operación
  salvo que el archivo traiga `REM_OPERACION` (esa manda).
- **No se toca nada más**: ni SEP ni las demás fuentes ni campos de otra hoja que el archivo no trae.
- **Sin deduplicar ni «upsert»**: el ID del Excel se respeta tal cual; el mismo ID repetido dentro del archivo conserva ambas filas (la segunda recibe el sufijo `-dup2`;
  el resumen lo avisa); las filas sin ID reciben una clave determinista `imp-<hash>` (con sufijo `-2`, `-3`… si hay filas idénticas: **dos filas idénticas del Excel son
  dos filas en el panel**). El **N° DC** sale solo de la columna del archivo (un Excel sin esa columna deja las compras sin N° DC: no se hereda el anterior).
- **Nada se descarta en silencio.** Antes se omitían sin aviso las filas con una cuenta fuera del catálogo, sin fecha o con monto 0, y un monto escrito como texto
  («1.500.000») valía 0. Ahora esos montos se leen (miles con punto, coma decimal) y toda fila rechazada sale en el resumen con **hoja, número de fila de Excel y motivo**;
  siempre **filas leídas = filas que se cargan + rechazadas**. Si la fila rechazada ya estaba en el panel, **desaparece** (el panel refleja solo lo que el archivo puede cargar).

**Resumen de control antes de escribir.** Al elegir el archivo se abre un cuadro (no escribe nada todavía) con, por hoja, **filas y total del panel hoy vs. del archivo**, las
filas rechazadas, las entidades que quedarían en cero y las hojas del archivo que no se usan. Para `COMPRAS` además: **suma de MontoGasto**, **N° de DC distintos** y la
**diferencia por N° DC** (solo los que cambian; con tope visible y «…y N más»). Botones **Reemplazar** (confirma) y **Cancelar** / `Esc` (no cambia nada ni escribe a Firestore).
Si el archivo es idéntico a lo que ya hay, lo dice y confirmar no escribe nada (cargar dos veces el mismo Excel no cambia nada).

**Confirmación extra si el archivo dejaría vacías muchas entidades.** Si el archivo dejaría vacías (en $0 / sin datos) a muchas entidades que hoy tienen datos —el error típico es subir el «⬇ XLS» de **una sola** entidad—,
el resumen muestra un aviso rojo («Este archivo trae solo N de M entidades. Si confirmas, K entidades quedarán en $0 / sin datos en: …. ¿Subiste el Excel de una sola entidad por error?») con, por hoja, cuántas
entidades se afectan y cuántos pesos se perderían, y **«Reemplazar» queda deshabilitado hasta marcar la casilla** «Entiendo que K entidades quedarán vacías y que este archivo no trae sus datos» (el foco inicial va a
«Cancelar»; `Esc` sigue cancelando). **Regla** (constantes `UMBRAL_VACIADO_MASIVO = 50`, 50 % y universo mínimo 10, en `index.html`): se pide cuando, en alguna hoja —o sumando las entidades distintas de todas las hojas—,
quedarían vacías **≥ 50 entidades o ≥ 50 % del universo de la fuente** (este segundo criterio solo si el universo tiene ≥ 10 entidades: SEP 55 → 28, General 56 → 28, Aporte JUNJI 13 → 7, Fondos Fijos 68 → 34).
Solo cuentan las entidades que hoy **sí** tienen datos en esa hoja (las que ya estaban vacías no) y no se considera la hoja `META` (solo vuelve al corte por defecto; no se pierde ningún monto). Rige igual en las 12 fuentes, SEP,
Fondos Fijos y «↩ Deshacer última carga»; «🗑 Vaciar» no lo usa (ya pide escribir el nombre). Sin aviso, el flujo es el de siempre.

**Cuadratura posterior.** Tras escribir se vuelve a leer lo que quedó en el panel y se compara con el archivo (filas y suma por hoja). Si algo no cuadra aparece un **mensaje
rojo persistente** (cuadro y banner superior que solo se cierra con «Entendido») indicando hoja, esperado y obtenido. Si el servidor rechaza la escritura (sin permisos, sin
red) se avisa igual y el panel vuelve a mostrar lo que hay guardado.

**Respaldo y «↩ Deshacer última carga».** Antes de reemplazar se **descarga automáticamente** `respaldo_<fuente>_<fecha>.xlsx` (el estado anterior, en el mismo formato de
«⬇ Excel»: se puede volver a importar con el mismo botón) y se guarda una copia en la memoria de la sesión: el botón **↩ Deshacer última carga** (aparece en la pestaña solo
mientras exista) vuelve al estado anterior con su propio resumen y confirmación. *La copia en memoria se pierde al recargar la página; el archivo descargado, no.* El respaldo
no se guarda en Firestore porque `firestore.rules` solo permite la colección `sep_carga_rbd` (un documento por RBD) y guardarlo ahí lo mezclaría con los documentos de las entidades.

**🗑 Vaciar fuente** (solo administración: los correos de `ADMIN_EMAILS`): deja la fuente completamente vacía (ingresos, remuneraciones, compras, honorarios, conceptos y cortes de
todas sus entidades), con respaldo previo y doble confirmación (hay que escribir el nombre de la fuente). No toca SEP ni otras fuentes.

**Cómo limpiar datos que ya quedaron mezclados** (versión anterior + versión nueva): lo más simple es **volver a subir el Excel correcto** a la pestaña con este reemplazo total (la
versión mezclada queda reemplazada por completo, no hace falta borrar nada antes). Si no hay un Excel confiable, usa **🗑 Vaciar fuente** y luego sube el Excel correcto.

**Detalles técnicos.** La escritura usa `writeBatch` (≤ 400 documentos por lote; solo se escriben las entidades cuyo contenido cambia) con `setDoc/batch.set(..., { mergeFields })`,
que **reemplaza el campo completo** (a diferencia de `merge:true`, que fusiona mapas y nunca borra una clave), y `deleteField()` para `real_hasta_mes`. Una carga que dejaría el documento de
una entidad por sobre 1 MiB se bloquea antes de escribir. Las cifras en pantalla se actualizan al instante (Panel principal, Visualizador, % Ejecución, Reportes, modal abierto).
El resumen y los datos nuevos se calculan aparte, sin tocar los datos vivos hasta confirmar.

#### SEP: qué gestiona cada hoja del Excel («⬇ Excel» ⇄ «⬆ Importar Excel»)

Antes el importador de SEP escribía fila por fila con `merge:true`: una fila que ya no venía se **conservaba**, una fila sin ID con el contenido cambiado quedaba **duplicada** (clave `imp-<hash>`
distinta), `indiceComprasPorFirma` **fusionaba** las idénticas, el N° DC anterior se **heredaba** y varias filas se descartaban en silencio. Ahora cada hoja que el archivo trae reemplaza por
completo, **en los 55 RBD** (un RBD que no aparece en una hoja queda vacío en ella), exactamente estos campos del documento del RBD (`sep_carga_rbd/<rbd>`) y nada más:

| Hoja | Campos que reemplaza | Notas |
|---|---|---|
| `INGRESO` | `ingreso_items.<ítem>` de los 3 ítems fijos (Ingreso SEP Preferente / Prioritario / Carrera Docente) | un ítem en $0 queda sin el campo (equivale a no tenerlo y no cuenta como fila leída); una fila con otro nombre de ítem se **rechaza** con aviso (antes creaba un ítem invisible en la pantalla pero sumado al ingreso) |
| `REMUNERACIONES` | `rem.meses` y `rem.total` | **no** toca `rem.real_hasta_mes` (el corte Real/Proy de Remuneraciones; ninguna hoja lo trae) |
| `COMPRAS` | `compras` (mapa completo, una entrada por fila) | IDs como en las fuentes; N° DC solo de la columna del archivo |
| `BYS_PROYECCION` | `bys_proyeccion.items` (y borra los restos antiguos `bys_proyeccion.meses/total`) | acepta el ítem `_LEGACY_` que exporta un documento anterior a la proyección por ítem |
| `HONORARIOS` | `honorarios` (mapa completo) | |
| `HON_PROYECCION` | `hon_proyeccion.items` | |

**Quedan fuera de todo reemplazo** (ninguna hoja los trae): `ingreso_real_hasta_mes` y `rem.real_hasta_mes` (cortes Real/Proy por RBD), el **mes de cierre global** (`_meta.mes_cierre`, solo
administración: una importación jamás lo cambia), `fondos_fijos`, `otras_fuentes`, `nombre` y la auditoría. `SUBT22` / `SUBT29` son derivadas de COMPRAS y no se importan (el resumen avisa que se ignoran).
La hoja `META` no existe en SEP. Una hoja que el archivo no trae **se conserva** (un Excel antiguo sin `HONORARIOS` no borra boletas ni altera la parte de personal del 70/30). Exportar con
«⬇ Excel» y reimportar sin tocar nada es idempotente (el resumen dice «idéntico» y no se escribe nada; probado en todos los fixtures).
Limitación conocida: el Excel redondea los montos a pesos enteros; un monto con decimales guardado a mano se redondea al reimportar (se ve como un cambio en el resumen).

#### Fondos Fijos: qué gestiona la hoja «FONDOS FIJOS P02»

Fondos Fijos **no tiene Excel propio de exportación**: se carga desde la hoja **«FONDOS FIJOS P02»** del libro operativo (no se exporta desde la app; esa exportación sigue pendiente). La hoja
reemplaza, en **todos los RBD y GESPARVU** (68 entidades; una que no aparece queda en blanco en esto), solo: `fondos_fijos.cupo` y, por mes, `saldo_inicial`, `rendido`, `observado` y —de marzo a
septiembre, los únicos meses con columna de folio— `folio`. **No** toca `registrado_general`, `compensado_sigfe` ni `reposicion` (se registran a mano; antes también se conservaban).
Cada fila rechazada (monto negativo, texto, infinito, ≥ `MONTO_ABS_MAX`, id que no es RBD/GESPARVU —AC incluida—, id repetido: manda la última) sale en el resumen con hoja, fila y motivo; las filas
sin id (totales, separadores) no son entidades: se ignoran con aviso. Antes las filas fuera del universo se «omitían» contándolas y la confirmación era un `confirm()`; ahora es el mismo cuadro de
resumen que las demás cargas. El respaldo que se descarga antes de reemplazar (`respaldo_fondos_fijos_<fecha>.xlsx`) usa **el mismo formato de la hoja** (se puede volver a importar con el mismo botón);
no es un botón de exportación.

**Botones nuevos.** En SEP y en Fondos Fijos, junto al botón de importar: **↩ Deshacer última carga** (solo mientras exista el respaldo en memoria de la sesión) y **🗑 Vaciar SEP / 🗑 Vaciar Fondos Fijos**
(solo administración, con respaldo y escribiendo el nombre). «Vaciar SEP» deja en blanco las seis hojas de arriba en los 55 RBD; «Vaciar Fondos Fijos», lo que gestiona la hoja (no lo manual).
**Cómo limpiar datos ya mezclados en SEP o Fondos Fijos:** volver a subir el Excel correcto (se reemplaza todo lo que trae); si no hay un Excel confiable, «Vaciar» y luego subir el correcto.

### Real vs. proyectado

Cada tabla del detalle por RBD marca sus columnas de mes en verde ("Real") o naranja
("Proyectado"), con una regla distinta para cada una — no depende de un selector único:

- **Ingreso SEP**: enero-julio vienen de la Liquidación Web Subvenciones Mineduc;
  agosto-diciembre parten como una proyección editable (el promedio de esos 7 meses reales), que
  se puede corregir a mano en cualquier momento. Desde la auditoría L-01 ("Ingreso real de SEP clavado en julio;
  Saldo Real mezcla períodos") **el corte real/proyectado del ingreso ya no es fijo**: cada RBD tiene su propio
  selector **"Ingresos reales hasta: [mes]"**, arriba de la tabla de ingresos del detalle y con la misma apariencia que el
  de Remuneraciones (ver "Corte de ingresos y mes de cierre").
- **Remuneraciones**: no hay ninguna fuente automática que diga si una remuneración ya es real
  o es una estimación, así que cada RBD tiene su propio selector "Remuneraciones reales hasta:
  [mes]" — los meses hasta ahí se ven verdes, el resto naranjas, y siempre son editables. Se
  ajusta por establecimiento, a medida que se van confirmando los pagos reales de cada mes.
- **Honorarios (Subt. 21; SEP y todas las fuentes salvo Recuperación LLMM)**: las boletas del «Registro de honorarios» siempre son reales (gasto ya documentado, en el mes de su Fecha de
  Documento) y la «Honorarios (Proyección)» por cuenta siempre es proyectada y se SUMA a las boletas, igual que en Bienes y Servicios. En los chips
  Real/Proyectado y en las tarjetas del Panel principal y de SEP hay una tarjeta «Gasto Honorarios» (Real / Proyectado / total).
- **Bienes y Servicios**: las compras del "Registro de compras" siempre son reales — son gastos
  ya documentados, con proveedor y N° de documento. Para estimar meses que todavía no tienen
  compras cargadas, existe la sección **"Bienes y Servicios (Proyección) — por ítem"**: se puede
  agregar cualquier cantidad de ítems por RBD eligiéndolos de la misma lista desplegable de
  cuentas oficiales (Subt.22/29) que usa el Registro de compras, cada uno con su propia
  proyección editable mes a mes (siempre naranja) y su botón 🗑 para quitarlo. El total de todos
  los ítems se SUMA al total de compras reales de ese mes (nunca lo reemplaza), así que un mes
  puede tener compras reales y además una o varias proyecciones de gasto adicional sin documentar
  todavía, ya clasificadas por ítem igual que las compras. También se puede cargar/descargar de a
  granel en la hoja "BYS_PROYECCION" del Excel de carga masiva (columnas Código/Item + 12 meses).

#### Corte de ingresos y mes de cierre

- **Corte propio de ingresos por RBD** (`ingreso_real_hasta_mes`, entero 1–12, campo raíz del documento del RBD,
  igual que `rem.real_hasta_mes`). El selector del detalle cambia el color y la etiqueta Real / Proy. de las columnas de
  la tabla de ingresos y **todas las cifras de ingreso Real / Proyectado de ese RBD**: tarjetas KPI y Saldo Real de SEP,
  tarjeta SEP, serie mensual y "Atención" del Panel principal, Visualizador, Reporte personalizado, % Ejecución
  consolidado y el PDF de la fila (que dice "Ingresos reales hasta: …"). Una nota junto al selector dice si el corte es
  propio, si sigue al mes de cierre o si es el valor por defecto. El ingreso anual (Real + Proyectado) no cambia: solo se
  reparte distinto.
- **Mes de cierre global** (documento `sep_carga_rbd/_meta`, campos `mes_cierre` 1–12, `mes_cierre_por` y `mes_cierre_en`
  con la hora del servidor): es el mes hasta el que los datos son reales en todo el panel (lo fija un administrador; p. ej. Septiembre, y
  pasa a Octubre cuando termina el pago de remuneraciones de octubre; el valor vigente está en Firestore, no en el código). Se guarda con `merge`, así que no pisa los
  `items_22` / `items_29` que ese documento traía; un `_meta` ausente, sin el campo o con un valor dañado (`"x"`, `0`,
  `13`, `null`, `7,5`…) equivale a "sin definir".
- **Corte efectivo del ingreso de un RBD** = su `ingreso_real_hasta_mes` si es válido → el mes de cierre global si está
  definido → `DATA.n_meses` (hoy 7 = julio, constante embebida en `index.html`). **Mientras no se defina nada, las cifras son exactamente las de antes.**
  Remuneraciones y las 13 fuentes mantienen su propio corte (por defecto `DATA.n_meses`): el mes de cierre solo mueve el
  default de los **ingresos de SEP** sin corte propio.
- **Control en la pestaña SEP** (arriba de las tarjetas KPI): "📅 Mes de cierre: Septiembre · fijado por … el …" (o "sin definir" mientras nadie lo fije). Solo quien
  está en `ADMIN_EMAILS` ve además el selector **"Cambiar a:"** y el botón **"Aplicar a todas las entidades"**; el resto
  lo ve como texto de solo lectura. Cambiar el selector guarda en `_meta` y **no toca ningún corte explícito** de una entidad.
- **"Aplicar a todas las entidades"** (solo admin, como "Migrar DC"): pide confirmación mostrando cuántas entidades
  cambian y por origen (SEP — Ingresos, SEP — Remuneraciones y cada fuente) y fija el mes de cierre en todas: `ingreso_real_hasta_mes`
  y `rem.real_hasta_mes` de SEP y `otras_fuentes.{fuente}.real_hasta_mes` de las 13 fuentes (cada entidad en las fuentes de su
  universo: RBD + AC; GESPARVU en JUNJI y Aporte JUNJI; los tres en FAEP, Subt. 31, Recuperación LLMM y FIGA; RBD + GESPARVU en Asignación Familiar). Solo escribe lo que cambia (un ingreso sin corte propio ya sigue
  al cierre, así que no recibe campo), un `set` con `merge:true` por documento, en `writeBatch` de a lo más 400 operaciones
  (cada documento cuenta 2: el `set` y el `serverTimestamp` de la auditoría; hasta 200 documentos por lote); la pantalla se
  actualiza al instante; repetirlo no escribe nada; si un lote falla, se avisa y repetir solo reintenta lo que falta.
- **Aviso "N entidades con corte distinto al cierre global"** (visible para todos, bajo el control y en el Panel principal): cuenta los
  ingresos y remuneraciones de SEP y el "Real hasta" de cada fuente cuyo corte efectivo ≠ mes de cierre; es un desplegable con
  la lista (entidad, fuente, corte actual) y un enlace "Abrir detalle" a cada una; solo cuenta cuando hay mes de cierre
  definido y desaparece cuando todo coincide. N cuenta pares entidad × origen (un RBD con su ingreso y su remuneración distintos
  cuenta 2).
- **⚠ Riesgo residual — la restricción a administradores es solo del cliente.** `firestore.rules` (compartido con otras dos
  aplicaciones, no se modifica en esta PR) solo comprueba que el correo esté en la lista autorizada: no distingue administradores.
  Cualquier correo autorizado que use otro cliente (consola, script) podría escribir `_meta.mes_cierre` o los cortes. Es la misma
  situación que ya tenían "Revisar duplicados" y "Migrar DC". Decisión abierta: si se quiere una restricción real hay que
  añadir una regla específica para `sep_carga_rbd/_meta` (p. ej. con una lista de administradores en las reglas) o un
  backend. El spec `10_mes_cierre` del arnés contra el SDK real lo deja demostrado.
- **Excel de respaldo de SEP**: no cambia. Sus hojas nunca llevaron los cortes (ni `rem.real_hasta_mes`: al importar se conserva el
  que ya había), así que tampoco llevan `ingreso_real_hasta_mes`; los archivos antiguos se importan igual. El respaldo JSON sí
  trae `ingreso_items_por_rbd.{rbd}.real_hasta_mes` en los RBD que tienen corte propio. Las hojas `META` de las fuentes
  (`RealHastaMes`) siguen igual.

El selector "Ver resumen (KPI y % Ejecución) acumulado hasta el mes:" de arriba de la tabla
principal es un control aparte: solo dice hasta qué mes se suman los montos en las tarjetas KPI (y en la tarjeta SEP del Panel
principal) y en las casillas "a <mes>" de "% Ejecución" de SEP — no tiene ningún efecto sobre el real/proyectado del detalle por
RBD ni sobre cómo se rotula cada mes de "% Ejecución" (Real / Proy. / Mixto sale de los cortes reales; ver "Rótulo Real / Proy. / Mixto").

Ese mismo desglose real/proyectado se repite arriba de la tabla principal, en tres filas de
tarjetas KPI (sumando los 55 RBD de la tabla: 52 con marco SEP y 3 sin marco): **"Real (ejecutado)"** (borde verde — Ingreso SEP, Carrera
Docente, Gasto Remuneraciones y Gasto Bienes y Servicios ya ejecutados, con su Saldo), **"Proyectado"**
(borde naranja — las mismas 5 cifras pero solo la parte proyectada) y **"Total (Real +
Proyectado)"** (la tabla de siempre, con RBD en déficit, Datos a revisar y Gasto SEP sin marco).
Sumando la tarjeta de una columna en "Real" más la misma columna en "Proyectado" da exacto el
valor de "Total".

Cada una de esas tres filas de tarjetas se puede colapsar de forma independiente haciendo clic en
su título ("Real (ejecutado)", "Proyectado" o "Total (Real + Proyectado)") — así se puede dejar
solo la vista que interesa y liberar espacio para la tabla "Estado por RBD" de abajo. Por defecto
"Real" y "Proyectado" arrancan colapsadas y "Total" abierta; el estado de cada fila se recuerda en
este navegador (no se comparte con el resto del equipo). El PDF individual de cada RBD (botón 🖨 de
cada fila) incluye este mismo desglose Real / Proyectado / Total.

Las tablas de cada fuente (y la de Fondos Fijos) se ordenan haciendo clic en el título de la columna: el primer clic ordena de mayor a menor (Z→A en texto), el segundo invierte y el tercero vuelve a mayor a menor; «Acciones» no se ordena. El RBD se ordena como número (los códigos no numéricos, como «AC», quedan siempre al final), «Real hasta» por número de mes, «Estado» por severidad (Déficit primero) y los empates por RBD ascendente. El orden se recuerda por pestaña mientras la página está abierta, se conserva al llegar cambios y no altera totales ni exportaciones.

### Pestaña "Reportes"

Es la última pestaña de la barra y tiene dos vistas, que se eligen con los chips de arriba:
**📊 Visualizador** (por defecto) y **🧮 Reporte personalizado**.

**Visualizador (multi-fuente).** Consolida **todas las fuentes de financiamiento** al estilo del
Visualizador de la plataforma de Rendición de Cuentas de SUPEREDUC (Manual, Cap. VII): filtros por
Fuente (SEP + las 13 fuentes, chips con "Todas / Ninguna") y por Entidad (55 RBD, "AC" y los 13
GESPARVU —jardines infantiles—, con buscador; al elegir solo AC o solo GESPARVU quedan únicamente las fuentes
cuyo universo los incluye), un panel **Saldo disponible** (Ingresos − Gastos) y dos tablas
expandibles, **Ingresos** y **Gastos**, con columnas **Real / Proyectado / Total**:

- **Agrupar por fuente** (por defecto): una fila por fuente que se expande a sus subcategorías
  (Remuneraciones, Bienes y Servicios Subt. 22 / 29, Bienes y Servicios proyectados) y estas a
  sus cuentas/conceptos.
- **Agrupar por código / concepto (consolidado)**: una fila por cuenta (p. ej. 411601) que suma
  todas las fuentes y se expande para ver cuánto aporta cada una.
- Cada fila tiene el botón 📅 con el **detalle mensual** (Real / Proyectado / Total por mes). Las
  celdas se pintan verde (real) o naranja (proyectado) con el mismo criterio de corte de cada
  entidad; si en un mes se mezclan entidades con cortes distintos queda en degradé ("mixto").
- Descargas: **⬇ Excel** de Ingresos y de Gastos por separado (hojas Detalle, Mensual Real,
  Mensual Proyectado, Mensual Total, Filtros y, al agrupar por código, Consolidado), **⬇ CSV** y
  **🖨 Exportar PDF** (imprime el árbol completamente expandido, sin el detalle mensual).
- SEP se muestra por **año completo** (no depende del selector "Ver resumen acumulado hasta el
  mes" de la pestaña SEP); con ese selector en Diciembre (el valor por defecto) los totales por
  fuente coinciden con las tarjetas del Panel principal y de cada pestaña.

**Reporte personalizado.** Cruce **entidad × concepto × mes(es)** con coloreo real/proyectado por
celda, ahora para **SEP y las 13 fuentes de financiamiento**:

- **Entidades**: los 55 RBD + "AC — Administración Central" + los 13 GESPARVU, en la misma lista
  (agrupada con encabezados, con buscador y Todos/Ninguno; todas marcadas por defecto). Un par
  entidad × concepto que no corresponde (un GESPARVU con un concepto de SEP, un RBD con un concepto
  de JUNJI) simplemente no genera fila: RBD → SEP y todas las fuentes salvo JUNJI y Aporte Fiscal JUNJI; AC → las fuentes cuyo universo la incluye (General, PIE, Mantenimiento, Pro-Retención, FAEP, Subt. 31,
  Recuperación LLMM, FIGA y Aporte Educación; no SEP ni Asignación Familiar);
  GESPARVU → JUNJI, Aporte Fiscal JUNJI, FAEP, Subt. 31, Recuperación LLMM, Asignación Familiar y FIGA, y **Subv. General solo si tiene Fondos Fijos registrados en General**. El grupo de la lista se llama «GESPARVU (jardines infantiles)».
- **Conceptos agrupados por fuente** (un grupo plegable por fuente; SEP abierto por defecto) con
  chips de fuente encima del buscador (solo filtran qué grupos se ven, no lo seleccionado). Los de
  SEP conservan sus keys y etiquetas de siempre (3 ingresos SEP, Remuneraciones, cada ítem de
  compras Subt.22/29, la proyección de B&S total y por ítem). Los de las fuentes llevan prefijo
  `[Fuente]`: Ingreso (o las 4 líneas de JUNJI: Operación, Homologación, Carrera Docente Parvularia y «Ingreso Bono Desempeño Laboral (BDL)», más sus 4 líneas de Remuneración; «Ingreso Carrera Docente» en General y PIE; las 3 líneas de Recuperación LLMM,
  que no ofrece nada más), Remuneraciones, Bienes y Servicios total
  (Real+Proy) y, en las fuentes con compras, Proyección de B&S total; además, **dinámicos** (solo si
  hay datos): B&S por código de cuenta (compras), B&S por concepto libre y proyección de B&S por
  concepto, y «Fondos Fijos rendidos (control operativo)» en General cuando hay algo registrado (siempre Real; también entra en «B&S total»). Un mismo código en dos fuentes es un concepto distinto por fuente.
- **Real / proyectado por celda**: en SEP, las mismas reglas de siempre (Ingresos según el corte de
  ingresos de cada RBD y Remuneraciones según su corte propio, compras siempre reales, proyección
  siempre proyectada). En las fuentes,
  Ingreso / Remuneraciones / B&S por concepto: real hasta el "Real hasta" de ESA entidad en ESA
  fuente (por defecto `DATA.n_meses`, editable en cada pestaña y fijable en todas con el mes de cierre); B&S por código (compras):
  siempre real; proyección de B&S: siempre proyectada. "B&S total" suma ambos tipos: si en un mes
  hay monto real y proyectado, la celda es **mixta** y queda sin color (si el mes está en $0 rige
  el corte).
- **Subtotales**: en SEP, la fila "Subtotal" de Remuneraciones nunca se colorea (mezclaría cortes
  distintos) y la de Ingresos solo se colorea en los meses en que todos los RBD coinciden. En las fuentes se colorea solo si **todas** las entidades del subtotal coinciden en
  real/proyectado ese mes; si no, queda sin color. Los conceptos dinámicos se reconstruyen al volver
  a la pestaña Reportes.
- CSV, Excel y PDF incluyen las filas de las fuentes (columna RBD con el código de la entidad: AC o
  el código del GESPARVU); archivos `reporte_personalizado_AAAA-MM-DD.*`.

Este coloreado es independiente del selector "Ver resumen
acumulado hasta el mes" de la pestaña SEP, que solo afecta a las tarjetas KPI (y a las casillas "a <mes>" de % Ejecución).

### Pestaña "Otras Fuentes"

Primer paso de una ampliación mayor: hacer el seguimiento de fuentes de financiamiento distintas
de SEP. Hoy son 13: Subvención General, PIE, Subvención de Apoyo al Mantenimiento («Mantenimiento»), Subvención Pro-Retención,
JUNJI, FAEP, Subtítulo 31 (Proyectos), Recuperación Licencias Médicas, Asignación Familiar, FIGA, Aporte Fiscal Extraordinario Educación, Aporte Fiscal Extraordinario JUNJI y Contingencia para mantención y reparación de infraestructura Escolar
(estos dos últimos van como fuentes separadas a pedido del usuario; Subt. 31, Recuperación LLMM, Asignación Familiar y Contingencia Infra. se agregaron después, ver «Fuentes agregadas»). A diferencia de SEP, estas fuentes **no tienen marco anual ni meta 70/30** —
el seguimiento es simplemente Ingreso vs. Gasto por fuente, con un Estado de solo dos valores
(Superávit/Déficit; ver "Estado de una entidad").

- Cada fuente es su propia pestaña de primer nivel (entre SEP y % Ejecución/Reportes, ver
  "Estructura de pestañas") — sin selector desplegable intermedio, se presiona directo.
- Las fuentes con universo `rbd_ac` o `rbd_ac_gesparvu` incluyen una fila fija adicional, **"AC" (Administración Central)**, para gasto a
  nivel del sostenedor que no corresponde a un establecimiento puntual — no participa de SEP (no está en la tabla ni en los totales
  de SEP), pero sí cuenta en cada una de esas fuentes: en sus tarjetas del Panel principal ("N de 56 entidades"), en % Ejecución y en Reportes.
  Las fuentes con universo `gesparvu` (JUNJI y Aporte JUNJI) no tienen fila AC. FAEP y FIGA (universo `rbd_ac_gesparvu`) listan además los 13 jardines: ver más abajo.
- Todo se guarda en tiempo real vía Firestore (mismo documento `sep_carga_rbd/{rbd}` de SEP, bajo
  el campo nuevo `otras_fuentes`), sin requerir cambios en `firestore.rules`.

**Tres dimensiones independientes, combinables.** El catálogo `FUENTES_OTRAS` describe cada fuente
con tres campos en vez de un único flag binario (necesario desde que FAEP/FIGA y los Aportes
Fiscales agregaron combinaciones nuevas):

- `incomeShape`: `'single'` (1 línea de Ingreso), `'carrera2'` (2 líneas — `ingreso` e `ingreso_carrera_docente` — General y PIE), `'llmm3'` (3 líneas — Isapres, FONASA y SIL — Recuperación LLMM)
  o `'junji3'` (4 líneas — Operación, Homologación, Carrera Docente y Bono Desempeño Laboral (BDL) — hoy solo JUNJI). Solo decide cuántas líneas de ingreso hay (y si
  aplica el "Saldo Operación disponible para B&S"); ya no determina el universo de entidades (`lineasIngresoOtraFuente` las enumera).
- `universo`: `'rbd_ac'` (los 55 RBD + la fila fija "AC"), `'gesparvu'` (los 13 **GESPARVU** —
  jardín infantil / sala cuna —, sin AC), `'rbd_ac_gesparvu'` (los tres: 55 RBD + AC + 13 GESPARVU = 69 entidades; FAEP, FIGA, Subt. 31 y Recuperación LLMM) o `'rbd_gesparvu'` (55 RBD + 13 GESPARVU = 68, **sin AC**: Asignación Familiar).
  Lo guardado en `otras_fuentes.<fuente>` de una entidad que no es del universo de esa fuente **se ignora al leer** (`aplicarSnapshot`), y una fila de esa entidad en un Excel se rechaza («la entidad "AC" no es parte de Asignación Familiar»).
  Define qué filas lista la pestaña y de qué fuentes participa cada entidad (un mismo GESPARVU puede tener datos en JUNJI, Aporte Fiscal JUNJI,
  FAEP y FIGA, bajo claves distintas de `otras_fuentes`, sin pisarse). La participación se decide por el **tipo** de la entidad
  (`tipoEntidadDeRbd`: `rbd` / `ac` / `gesparvu`, con `universoIncluyeTipo`), no por la fuente; por la misma razón el rótulo
  («RBD 1121», «Administración Central», «GESPARVU 5402002») sale del tipo de entidad en todas las vistas.
- `bysMode`: `'compras'` (Bienes y Servicios como "Registro de compras" con código de cuenta
  SUPEREDUC + documento/proveedor — General/PIE/Mantenimiento/Pro-Retención), `'concepto'` (Bienes y
  Servicios por **concepto** libre, sin código de cuenta — JUNJI/FAEP/Subt. 31/FIGA/Aportes Fiscales, ninguna es parte
  del sistema de rendición de cuentas de SUPEREDUC; ver «Registro de compras por concepto» más abajo) o `'none'` (sin Bienes y Servicios: Recuperación LLMM y Asignación Familiar).

| Fuente | `incomeShape` | `bysMode` | `universo` | CSV SUPEREDUC |
|---|---|---|---|---|
| General / PIE | `carrera2` | `compras` | `rbd_ac` | Sí |
| Mantenimiento / Pro-Retención | `single` | `compras` | `rbd_ac` | Sí |
| FAEP / FIGA | `single` | `concepto` | `rbd_ac_gesparvu` | No |
| Subtítulo 31 (Proyectos) | `single` | `concepto` | `rbd_ac_gesparvu` | No |
| Recuperación Licencias Médicas (`sinGasto`) | `llmm3` | `none` | `rbd_ac_gesparvu` | No |
| Asignación Familiar (`soloRem`) | `single` | `none` | `rbd_gesparvu` | No |
| Aporte Fiscal Extraord. Educación | `single` | `concepto` | `rbd_ac` | No |
| JUNJI | `junji3` | `concepto` | `gesparvu` | No |
| Aporte Fiscal Extraord. JUNJI | `single` | `concepto` | `gesparvu` | No |

**Registro de compras por concepto (JUNJI, FAEP, Subt. 31, FIGA y los dos Aportes Fiscales).** Estas 6 fuentes (`bysMode:'concepto'`, todas sus entidades: RBD/AC/GESPARVU según su
`universo`) tienen, además de los montos mensuales por concepto, un **registro de compras por documento** (identificar a qué corresponde el gasto: tipo y N° de documento,
fechas de documento y de pago, proveedor, montos, pago). Es el mismo mapa `compras` de las fuentes con código de cuenta pero con **`concepto`** (texto libre, con lista de
sugerencias de los conceptos de esa entidad y fuente; un concepto nuevo pasa a existir como concepto de la entidad sin escribir nada más que la compra) en lugar de `codigo`:
`otras_fuentes.{fuente}.compras = { id: { concepto, tipoDocumento, nroDocumento, fechaDocumento, fechaPago, descripcion, rutProveedor, nombreProveedor, montoGasto, montoDocumento, documentoOriginal, documentoContable } }`.
Mismas reglas de las demás compras: mes del gasto = Fecha de Documento, nota de crédito en negativo (`conSignoDeNota`), Documento Original solo para NC/ND, N° DC interno (nunca en CSV), avisos
de fecha (el equivalente de «cuenta no reconocida» es «**concepto vacío**»: no se contabiliza), lectura tolerante a datos dañados (`sanitizaCompraConcepto`), escape XSS, ID de compra
(`generarCompraId`; el importador usa la clave determinista `imp-…` para IDs vacíos o «0») y guardado con `merge` por compra (un write que toca solo `otras_fuentes.<fuente>.compras.<id>`), con ✏️ editar,
⧉ duplicar y 🗑 borrar (esas tres solo en el registro por concepto; las fuentes con código de cuenta siguen igual).
**Documentado vs. sin documento:** los montos mensuales por concepto ya cargados (`bys_items`) se **mantienen** como «sin documento» (Real hasta el corte «Real hasta», Proyectado después) y lo documentado
(`bys_doc_items`, derivado de las compras, **siempre Real**) se suma **aparte**: B&S = sin documento + documentado en todas las vistas (tabla, tarjetas, Panel principal, % Ejecución, Visualizador, Reporte personalizado,
Estado y saldo de Operación de JUNJI), mostrados por separado como «Documentado $X · Sin documento $Y» (resumen y subtítulo del modal, nota de las tarjetas KPI, desglose «Doc. · S/doc.» bajo el B&S de la fila cuando
hay algo documentado, PDF por fila). En el Visualizador hay un grupo «documentado (compras por concepto)» y en el Reporte personalizado los conceptos `bys_doc`, `bys_sindoc` y `bys_doc_item|<concepto>`.
Exportaciones: el Excel trae la hoja `COMPRAS` con la columna `Concepto` en vez de `Codigo` (antes de `BYS_ITEMS`, que sigue siendo lo «sin documento»; un archivo antiguo sin la hoja no borra nada, y una hoja con
`Codigo` se rechaza entera); el XLS y el PDF por fila llevan el registro; el CSV por fila sigue siendo el de detalle mensual (con líneas `B&S documentado - <concepto>`); **no hay CSV de SUPEREDUC** para estas fuentes.
⚠ Riesgo de uso: si se registra un documento por un gasto que ya estaba como «sin documento» sin restar ese monto, el gasto se cuenta dos veces (el panel lo advierte en el modal). El diseño usa un contexto
(`ctxComprasOtraFuente`) para que Honorarios (PR-3) reutilice el formulario y la tabla en estas fuentes.

**JUNJI** (`incomeShape:'junji3'`, `bysMode:'concepto'`): Operación financia Remuneraciones y
Bienes y Servicios; Homologación, Carrera Docente Parvularia y Bono Desempeño Laboral (BDL) financian solo Remuneraciones — el modal
muestra un "Saldo Operación disponible para B&S" (ver «Gasto de Remuneraciones en 4 líneas»; no bloquea la carga si se excede) y **ese saldo entra al Estado**: una
entidad de JUNJI está en Déficit si su saldo total es negativo **o** si su saldo de Operación para B&S es negativo (B&S no puede pagarse con
fondos solo-remuneraciones). La fila, el modal, "Atención" y el tooltip dicen la causa (ver "Estado de una entidad").

**Gasto de Remuneraciones de JUNJI en 4 líneas** (a pedido del usuario, igual que los Ingresos): «Gasto Remuneraciones Operación», «…Homologación», «…Carrera Docente Parvularia» y «…BDL»
(`JUNJI_REM_LINEAS`). Campos nuevos de `otras_fuentes.junji`, cada uno `{meses, total}`: `gasto_rem_operacion`, `gasto_rem_homologacion`, `gasto_rem_carrera_docente`, `gasto_rem_bdl` (claves de celda
`of_gasto_rem_*`; los nombres siguen el patrón `ingreso_*`). La línea de ingreso `ingreso_carrera_docente` se **rotula «Ingreso Carrera Docente Parvularia»** solo en JUNJI (la clave interna no cambia; General y PIE
conservan su «Ingreso Carrera Docente»).
- **`of.gasto_rem` en memoria de JUNJI es DERIVADO**: la suma mensual de las 4 líneas (`sincronizarRemJunji`, al inicio de `computeRealProyOtraFuente`), así que todo lo que ya consumía `gasto_rem` (tarjetas, tabla,
  Panel principal, % Ejecución, Visualizador, Reporte, «Atención») cuadra solo; Real/Proy se calcula por línea (redondeada a pesos) con el corte «Real hasta» de la entidad y se suma.
- **Destino del campo `gasto_rem` antiguo (compatibilidad entre clientes)**: se conserva en Firestore como **respaldo de lectura de Operación, mes a mes**, y **ya no se escribe**. Al leer, cada mes de Operación
  es el de `gasto_rem_operacion` si es un número válido y, si no, el de `gasto_rem`; **nunca se suman los dos** (no se dobla el gasto) y leer no escribe nada. Las otras 3 líneas parten en $0. Al guardar se
  escribe solo la celda editada de su línea (`merge`): un 0 escrito en Operación gana al valor antiguo. Un cliente viejo en caché que siga escribiendo `gasto_rem` ve solo ese campo (no ve las líneas
  nuevas); sus meses aparecen en Operación mientras `gasto_rem_operacion` no los tenga; si el mes ya está en el campo nuevo, manda este (el valor del cliente viejo se ignora). Un valor dañado vale 0 (o cae al mes antiguo en Operación) y no tumba el documento.
- **Saldos** (`saldosLineasJunji`, sobre el Total Real+Proy): saldo propio de cada línea = ingreso − gasto de Remuneraciones de esa línea. Una línea restringida (Homologación, Carrera Docente Parvularia, BDL) que gasta
  **más** que su ingreso carga el **exceso** a Operación (cada exceso se suma entero; no se reparte). **Saldo de Operación para B&S = Ingreso Operación − Gasto Rem. Operación − exceso de las restringidas − B&S
  (sin documento + documentado)**. Los **honorarios no entran** (decisión de la PR #67, sin cambio): son gasto de personal, bajan el saldo total y el Estado, pero no se pagan con el saldo de Operación para B&S.
  Como (saldo total − saldo de Operación) = Σ max(0, ingreso − gasto) de las restringidas − honorarios, un Déficit «solo por el saldo total» solo ocurre con honorarios.
- **Estado** (regla única `estadoDeEntidad` + `causasDeficitOtraFuente`): Déficit si saldo total < 0 **o** saldo de Operación < 0. La causa (fila, tooltip, modal, «Atención», CSV de detalle y PDF) nombra las líneas que se
  exceden («· exceso en Homologación, BDL»). El modal trae el cuadro «Saldos por línea» (ingreso, gasto, saldo propio y exceso cargado a Operación, con refresco en vivo).
- **Excel de JUNJI**: hojas `ING_OPERACION`, `ING_HOMOLOGACION`, `ING_CARRERA_DOCENTE_PARVULARIA` (antes `ING_CARRERA_DOCENTE`), `ING_BDL`, `REM_OPERACION`, `REM_HOMOLOGACION`, `REM_CARRERA_DOCENTE_PARVULARIA`, `REM_BDL`
  (ya no hay `REMUNERACIONES`). Importación con compatibilidad hacia atrás: un Excel anterior con `REMUNERACIONES` la lleva a Operación (si trae también `REM_*`, mandan estas) y uno con `ING_CARRERA_DOCENTE` se importa como
  Carrera Docente Parvularia (si trae la hoja nueva, manda la nueva). CSV de detalle: 4 filas de Remuneración (sin la fila única) y filas «Saldo propio …» y «Saldo Operación para B&S». Reporte personalizado: el concepto
  `[JUNJI] Remuneraciones — total (suma de las 4 líneas)` (`of|junji|rem`) más un concepto por línea (`of|junji|gasto_rem_*`); Visualizador: una línea de gasto por línea (grupo `rem`).

**Línea «Ingreso Bono Desempeño Laboral (BDL)» de JUNJI** (cuarta línea de ingreso, a pedido del usuario): campo `otras_fuentes.junji.ingreso_bdl` (`{meses, total}`, como las otras
tres), clave de la celda `of_ingreso_bdl`, hoja `ING_BDL` del Excel, fila «Ingreso Bono Desempeño Laboral (BDL)» del CSV de detalle y del PDF por entidad, y concepto
`[JUNJI] Ingreso Bono Desempeño Laboral (BDL)` (`of|junji|ingreso_bdl`) del Reporte personalizado y línea del Visualizador. **Decisión del usuario:** el BDL financia
solo Remuneraciones, igual que Homologación y Carrera Docente; por eso **no** entra en `saldo_operacion_bys` (que sigue siendo Ingreso Operación − B&S) y **sí** en el ingreso
total, en Real/Proyectado según el corte «Real hasta el mes» de la entidad (`computeRealProyOtraFuente`), en el saldo, en el Estado (regla de la PR #63: Déficit si el saldo total < 0
o el saldo de Operación para B&S < 0), en las series mensuales del Panel principal y de % Ejecución (el «Ingreso anual Total» incluye el BDL). El Aporte Fiscal Extraord. JUNJI
(una sola línea) no cambia. Un documento anterior sin `ingreso_bdl` se lee como ceros **sin escribir nada**; un `ingreso_bdl` dañado (texto, nulo, arreglo, meses con basura) se lee
con la misma tolerancia que las demás líneas (`mesesDesde` / `num`) y no tumba el documento; un Excel anterior sin la hoja `ING_BDL` se importa sin error y no borra el BDL guardado.

**FAEP y FIGA** (`incomeShape:'single'`, `bysMode:'concepto'`): quedaron pendientes de la PR
anterior porque, igual que JUNJI, ninguna de las dos aparece en los manuales SUPEREDUC revisados
— de hecho, el propio Manual de Cuentas 2026 confirma que los convenios FAEP quedaron excluidos
del sistema de rendición de cuentas desde el periodo 2024 (dictamen N°67 de 2023 de la
Superintendencia de Educación). Su universo de entidades es el combinado `rbd_ac_gesparvu`: los 55 RBD + "AC" + los 13 GESPARVU, porque
los jardines infantiles también tienen ingresos y gastos de FAEP y de FIGA (ajuste de fuentes: antes solo listaban 55 RBD + "AC"; las
demás fuentes conservan su universo). Orden de las filas: los RBD (en el orden de `DATA.registros`), luego "AC" y luego los jardines
(en el orden de `GESPARVU_REGISTROS`, el mismo que usa JUNJI): se respeta cada lista que ya existía y la entidad nueva queda al
final; el primer encabezado de la tabla dice «RBD / GESPARVU». Los jardines **parten en $0** en FAEP y FIGA: ninguna cifra existente cambia,
solo aparecen 13 filas nuevas por fuente y los conteos pasan de «N de 56» a «N de 69» (tarjetas de las pestañas, del Panel principal y franja
consolidada). Los documentos de los jardines **ya existen** en Firestore (los creó JUNJI): no se vuelven a sembrar ni se pisan
(`ensureRbdsFaltantesEnFirestore` solo crea RBD de `DATA.registros` faltantes); cuando alguien edita FAEP o FIGA de un jardín el write es un
`setDoc` con `merge:true` que solo toca `otras_fuentes.faep` (o `.figa`), así que `otras_fuentes.junji` y `.aporte_junji` del mismo documento
quedan intactos. El Excel de respaldo de FAEP/FIGA exporta las 69 filas (los jardines al final, con su código numérico); el importador acepta
los códigos de los jardines y un archivo antiguo, solo con RBD y AC, se importa igual sin tocar a los jardines.

**Aporte Fiscal Extraordinario Educación y Aporte Fiscal Extraordinario JUNJI**
(`incomeShape:'single'`, `bysMode:'concepto'`): ingresos aparte, que se gastan en Remuneraciones y
Bienes y Servicios y no se rinden por el libro de compras de SUPEREDUC. El de Educación usa el
universo `rbd_ac` (55 RBD + "AC"); el de JUNJI usa el universo `gesparvu` (los 13 GESPARVU, sin
AC) y tiene una sola línea de Ingreso (a diferencia de la fuente JUNJI, que tiene 4).

**Fuentes agregadas: Subtítulo 31, Recuperación LLMM, Asignación Familiar y el Ingreso Carrera Docente de General / PIE.** Se agregaron directamente a `main` (PR K las endureció y las cubrió con pruebas):

- **Subtítulo 31 (Proyectos)** — clave `subt31_proyectos`, `single` / `concepto` / `rbd_ac_gesparvu` (69 entidades, igual que FAEP): Ingreso vs. Gasto de proyectos, sin meta 70/30, con Remuneraciones, Honorarios (PR-3),
  registro de compras por concepto y B&S «sin documento». Hojas del Excel: `INGRESO`, `REMUNERACIONES`, `COMPRAS`, `BYS_ITEMS`, `HONORARIOS`, `HON_PROYECCION`, `META`.
- **Recuperación Licencias Médicas** — clave `recuperacion_llmm`, `llmm3` / `none` / `rbd_ac_gesparvu` (69 entidades), `sinGasto`: **solo ingresos**, tres líneas (`ingreso_llmm_isapres`, `ingreso_llmm_fonasa`, `ingreso_llmm_sil`; celdas
  `of_ingreso_llmm_*`; hojas `ING_LLMM_ISAPRES`, `ING_LLMM_FONASA`, `ING_LLMM_SIL` y `META`). No tiene Remuneraciones, B&S ni honorarios (una boleta guardada en su documento no cuenta y su modal no trae el bloque; su Excel no trae
  `REMUNERACIONES` ni `HONORARIOS`, y si el archivo las trae se ignoran). Su saldo es el ingreso recuperado («Sin gastos asociados $0»). No tiene serie de % Ejecución (no hay gasto que ejecutar), pero sí tarjeta en el Panel principal,
  fila en el Visualizador (3 líneas de ingreso) y los 3 conceptos de ingreso en el Reporte personalizado (sin «Remuneraciones»).
- **Asignación Familiar** — clave `asignacion_familiar`, `single` / `none` / `rbd_gesparvu` (**68 entidades, sin AC**), `soloRem`: «Ingreso Percibido» y gasto **solo en Remuneraciones y Honorarios** (sin B&S ni compras). Hojas del Excel: `INGRESO`,
  `REMUNERACIONES`, `HONORARIOS`, `HON_PROYECCION` y `META`.
- **Honorarios (PR-3 / PR #67)**: Subt. 31 y Asignación Familiar los llevan (por concepto); **Recuperación LLMM no** (fuente solo de ingresos).
- **Ingreso Carrera Docente de General y PIE** (`incomeShape:'carrera2'`): una segunda línea de ingreso, `otras_fuentes.{general|pie}.ingreso_carrera_docente` (`{meses, total}`; celda `of_ingreso_carrera_docente`; hoja `ING_CARRERA_DOCENTE` del Excel,
  entre `INGRESO` y `REMUNERACIONES`; un Excel anterior sin la hoja se importa sin tocar la Carrera Docente guardada). El ingreso de la fuente es **Ingreso + Ingreso Carrera Docente** en todas las vistas (tarjetas, Estado, Panel principal, % Ejecución,
  Visualizador —línea «Ingreso Carrera Docente»—, Reporte personalizado —concepto `of|<fuente>|ingreso_carrera_docente`—, PDF por fila). No confundir con el «Ingreso Carrera Docente SEP», que sigue dentro del ingreso de SEP.
- **Lectura tolerante**: todos esos campos se leen con `mesesDesde` / `num` / `objetoPlano` (texto numérico → número; nulos, objetos, arreglos y textos → 0) y no tumban el documento ni escriben nada.
- **Universo**: lo guardado fuera del universo de la fuente se ignora al leer y una fila fuera de él en un Excel se rechaza con aviso (ver `universo`).

### Contingencia para mantención y reparación de infraestructura Escolar (Plan de Reactivación Educativa)

Fuente número 13 (`contingencia_infra`, pestaña **🏫 Contingencia Infra.**, tarjeta «Contingencia Infra.» en el Panel principal). Es una transferencia de la
Dirección de Educación Pública: Partida 09, Capítulo 17, Programa 02, Subtítulo 24, Ítem 03, Asignación 062 «Contingencia para mantención y reparación de infraestructura
escolar (Plan de Reactivación Educativa)», glosas 06 y 07 (Solicitud N° 862). Decisiones que se tomaron al agregarla (cámbialas en `FUENTES_OTRAS` / `DASH_META` / `EJEC_FUENTES` si no calzan):

- **Nombre**: el nombre oficial completo («Contingencia para mantención y reparación de infraestructura Escolar (Plan de Reactivación Educativa)») va en el título del panel, en el
  tooltip de la pestaña y de la tarjeta, y en los textos largos; en la barra de pestañas y en los espacios cortos (chips de % Ejecución, Visualizador, Reportes, tarjeta del Panel
  principal) se usa el nombre corto **«Contingencia Infra.»** con el ícono 🏫.
- **Ingreso**: una sola línea (`incomeShape: 'single'`). **Bienes y Servicios por concepto** (`bysMode: 'concepto'`): montos mensuales «sin documento» por concepto y «Registro de compras»
  por documento con un concepto en vez del código de cuenta, como Subt. 31 / FAEP / Aportes. Sin código SUPEREDUC (`codigoSupereduc: null`): no se rinde por el libro de compras.
- **Universo `rbd_ac_gesparvu`**: los 55 RBD + la fila AC + los 13 jardines infantiles (69 entidades), a pedido del usuario (como FAEP, Subt. 31 y FIGA).
- **Honorarios por concepto** (como las demás fuentes sin Plan de Cuentas) y Remuneraciones con la línea estándar de las fuentes por concepto (puede quedar en $0).
- Estado, KPIs, % Ejecución, Visualizador, Reporte personalizado, Atención, consolidado y exportaciones: igual que las otras fuentes `single` + `concepto`. Parte en $0: ninguna cifra
  existente cambia. Los datos viven en el mismo documento de cada entidad, `otras_fuentes.contingencia_infra.{…}` (no cambia `firestore.rules`).
- Excel de la fuente: hojas `INGRESO`, `REMUNERACIONES`, `COMPRAS`, `BYS_ITEMS`, `HONORARIOS`, `HON_PROYECCION` y `META`; carga con reemplazo total como el resto.

### Fondos Fijos (control operativo)

Pestaña 💼 **Fondos Fijos** (entre Asig. Familiar y FIGA): **no es una fuente de financiamiento ni genera ingreso**; controla los anticipos de cada RBD y GESPARVU (68 entidades; **AC no es entidad de Fondos Fijos**) y concilia su rendición con
Subvención General y con SIGFE. Es un control operativo separado: **no entra en `FUENTES_OTRAS`, ni en el saldo consolidado, ni en el déficit, ni en el CSV de compras de SUPEREDUC**. Lo único que sale de ahí hacia las cifras es lo que
se escribe en **«Registrado en General»**.

- **Modelo** (campo `fondos_fijos` del documento de cada RBD / GESPARVU): `{ cupo, meses: { <MES>: { saldo_inicial, rendido, observado, registrado_general, compensado_sigfe, reposicion, folio } } }`. Cada celda se guarda con `merge:true`
  y solo ese campo (`fondos_fijos.meses.<MES>.<campo>`, o `fondos_fijos.cupo`); `scheduleRbdSave` los junta con el resto de las ediciones del RBD y el indicador de sincronización / errores permanentes (PR #57) los cubre igual que a cualquier celda.
  Lectura (`aplicarSnapshot`): tolerante (`montoFondoFijoLeido`: texto numérico → número; nulos, objetos, negativos y ≥ `MONTO_ABS_MAX` → 0; `recortarFolioFondoFijo`: el folio que no es texto se convierte, los espacios de los bordes se quitan y se recorta a
  **40 caracteres**); un `fondos_fijos` dañado no tumba el documento ni escribe nada. Se ignora el de cualquier documento que no sea RBD / GESPARVU (AC).
- **Cálculo**: gasto aceptado = Rendido − Observado (≥ 0); Pendiente en General = aceptado − Registrado en General (≥ 0); Pendiente SIGFE = aceptado − Compensado SIGFE (≥ 0); saldo final de caja = saldo inicial − aceptado + reposición (solo informativo). Estado de cada
  entidad: «Sin datos» (sin cupo, rendido ni aceptado) → «Con observaciones» (observado > 0) → «Pendiente General» → «Pendiente SIGFE» → «Conciliado».
- **Validación de lo tecleado** (`guardarCampoFondoFijo`): los montos deben ser números **finitos, no negativos y menores que `MONTO_ABS_MAX`** (1e13); vacío = 0. Un valor inválido (negativo, ≥ tope, texto a medias como «1e») NO se guarda, avisa con un mensaje claro
  («Monto observado de Abril: no puede ser negativo. No se guardó…») y la celda vuelve a lo guardado. El folio de más de 40 caracteres se guarda recortado y se avisa. Solo se guardan entidades de Fondos Fijos y campos / meses conocidos: un `data-ff-*` manipulado no
  escribe ni crea documentos. Los atributos `data-ff-*` se escapan con `escHtml`.
- **Vínculo con General** (`mesesFondosFijosRegistradosEnGeneral`): lo registrado se suma **una sola vez** al B&S **Real** de Subvención General de la **misma entidad y mes** (siempre Real, sin importar el «Real hasta»; Compensado SIGFE no interviene). Un GESPARVU con algo
  registrado es además **fila de General** (`filasOtrasFuentes`); los demás jardines no. La misma cifra sale en la pestaña General (tarjetas, fila, modal —bloque de solo lectura «Fondos Fijos rendidos — B&S General»— y PDF de la fila), el Panel principal, % Ejecución,
  el Visualizador (grupo «Bienes y Servicios — Fondos Fijos rendidos», también en el CSV y el Excel) y el Reporte personalizado (concepto «Fondos Fijos rendidos (control operativo)» y dentro de «B&S total»). No aparece en el Excel de General ni en su CSV SUPEREDUC (el libro
  de compras no cambia).
- **Importador** («⬆ Importar Control Fondos Fijos», hoja **«FONDOS FIJOS P02»**): **reemplazo total** con el resumen de control, respaldo, «Deshacer» y «Vaciar» de las demás cargas (ver «Fondos Fijos: qué gestiona la hoja»). Lee cupo (columna G) y, de marzo a diciembre, saldo inicial, rendido, observado y —de marzo a septiembre— folio (`MAPA_COLUMNAS_FONDOS_FIJOS`); **nunca** infiere ni toca Reposición, Registrado en General ni Compensado SIGFE. Valida todo el archivo antes de escribir; un folio vacío queda vacío (no «0») y uno de más de 40 caracteres se recorta con aviso. Reimportar el mismo libro no escribe nada. La escritura es un `writeBatch` con `mergeFields` (un solo guardado atómico por lote de ≤ 400 entidades) en vez de un guardado por entidad.
- **Modal** (accesible como los otros tres: `role="dialog"`, foco al abrir, fondo `inert`, Escape, foco de vuelta, aviso de sincronización roja con «Reintentar» dentro del modal): se reconcilia con cada cambio remoto sin mover la celda en edición, y Tab pasa de una celda a la siguiente.
- **Pruebas**: `fondos_fijos_modelo`, `fondos_fijos_validacion`, `fondos_fijos_importador`, `fondos_fijos_general` y los `a11y_*` (ver `tests/README.md`).

**Real / Proyectado / Total.** Cada pestaña de fuente distingue lo ejecutado de lo proyectado,
con el mismo criterio que las remuneraciones de SEP:

- Cada entidad × fuente tiene un corte **"Real hasta el mes"** (`otras_fuentes.{fuente}.real_hasta_mes`,
  por defecto `DATA.n_meses`, el último mes con datos reales de Mineduc; el botón "Aplicar a todas las entidades" del mes
  de cierre de SEP también lo fija en todas). Los meses hasta el corte son **Real** y los
  siguientes **Proyectado**, para el/los ingreso/s, las remuneraciones y — en las fuentes con
  Bienes y Servicios por concepto (JUNJI, FAEP, FIGA, Aportes) — los ítems de B&S. El corte se
  cambia por entidad en el modal, o para todas las entidades de la fuente con el control "Real
  hasta el mes → Aplicar a todas las entidades" de la pestaña.
- En las fuentes con **registro de compras** (General, PIE, Mantenimiento, Pro-Retención) las compras
  son **siempre Real** (gasto ya documentado, no depende del corte) y la proyección de Bienes y
  Servicios se carga aparte en la sección "Proyección Bienes y Servicios (por concepto)" del modal
  (`otras_fuentes.{fuente}.bys_proy_items`, concepto libre, siempre Proyectada).
- Cada pestaña muestra 3 filas de tarjetas KPI colapsables — **Real (ejecutado)**, **Proyectado** y
  **Total (Real + Proyectado)** — con Ingreso, Gasto Remuneraciones, Gasto Bienes y Servicios,
  Gasto Total y Saldo (por defecto solo Total abierta, igual que la pestaña SEP; el estado de cada
  fila se recuerda en este navegador). Los chips "Total / Real / Proyectado" sobre la tabla cambian
  la base de sus columnas numéricas; la columna **Estado** siempre es sobre el Total.
- En el modal, los encabezados de mes llevan la etiqueta Real/Proy. según el corte de esa entidad y
  el subtítulo muestra Saldo Total, Saldo Real y Saldo Proy.
- Para otros módulos (Dashboard, % Ejecución, Reportes) está `computeTotalesOtraFuente(fuenteKey)`,
  que devuelve `{ real, proy, total }` (cada uno `{ ingreso, rem, bys, gasto, saldo }`) más
  `nEntidades / nDeficit / nSuperavit`; por entidad el desglose es `of.rp`.

**Importar / exportar.** Cada una de las 13 pestañas de fuente tiene su propia fila de botones, igual
criterio que la pestaña SEP pero leyendo/escribiendo `otras_fuentes` en vez de los datos de SEP:

- **⬇ Compras SUPEREDUC (CSV)** — solo en las 4 fuentes `bysMode:'compras'` (no en JUNJI/FAEP/Subt. 31/
  FIGA, que no son parte de ese sistema de rendición): mismas 13 columnas y misma normalización
  (tipo por código, fechas dd-mm-aaaa, descripción ≤ 100, RUT con guion, Documento Original solo en
  NC/ND, aviso previo de filas que se rechazarían) que el de SEP, con el código de Subvención
  oficial de cada una en la columna "Subvencion" (`GENERAL`, `PIE`, `MANTENIMIENTO`, `PRORETENCION`).
- **⬇ Excel / ⬆ Importar Excel** — (⬆ = **reemplazo total**, ver «Cargar un Excel en una fuente = REEMPLAZO TOTAL») carga completa de la fuente en hojas (Ingreso, Remuneraciones,
  Compras + `BYS_PROY_ITEMS` para las `bysMode:'compras'`; hojas de Ingreso + Remuneraciones +
  `COMPRAS` (con `Concepto`) + `BYS_ITEMS` —lo «sin documento»— para las `bysMode:'concepto'`; `ING_CARRERA_DOCENTE` en General y PIE; `ING_LLMM_*` en Recuperación LLMM; sin B&S en Asignación Familiar) y una hoja `META` con el corte "Real hasta
  el mes" de cada entidad, reimportable tal cual se exporta (el corte y la proyección de B&S
  sobreviven al round-trip; si una hoja falta en el archivo, el import no toca esos datos; si la hoja viene, reemplaza por completo lo que había).
- **🖨 Exportar PDF** — mismo mecanismo de impresión del navegador que ya usa la pestaña SEP;
  imprime la pestaña de fuente actualmente activa.
- **⬇ Descargar carga (JSON)** — respaldo manual, igual criterio que el de la pestaña SEP.

**Con el teclado.** Cada fila de las tablas de fuente es focusable (Tab; el foco se ve con un anillo azul):
**Enter** o **Espacio** sobre la fila abren el detalle de la entidad (como el botón ▸ de la tabla SEP; Espacio no
desplaza la página), el foco entra al modal, **Escape** lo cierra y devuelve el foco a la fila. En los botones
de **Acciones** de la fila, Enter/Espacio siguen siendo de ese botón (no abren el detalle). Si otra persona guarda
mientras tanto y la tabla se repinta, el foco vuelve a la fila equivalente.

**Acciones por fila.** Cada tabla de fuente tiene al final una columna **Acciones** (igual que la
de SEP) con descargas individuales de esa entidad (RBD, "AC" o GESPARVU), que no salen en el PDF
general:

- **⬇ XLS** — Excel solo de esa entidad, con el mismo formato que el "⬇ Excel" de la pestaña (hojas
  de ingreso, remuneraciones, compras o ítems de B&S, proyección y `META` con el corte), así que se
  puede volver a cargar con "⬆ Importar Excel" de la misma pestaña sin tocar a las demás entidades.
- **⬇ CSV SUPEREDUC** (General, PIE, Mantenimiento, Pro-Retención) — las compras de esa entidad en la
  plantilla de 13 columnas de SUPEREDUC (con la misma normalización y el mismo aviso previo). En las fuentes que no son parte de ese sistema (JUNJI,
  FAEP, Subt. 31, Recuperación LLMM, Asignación Familiar, FIGA y los dos Aportes Fiscales) el botón es **⬇ CSV** y baja el **detalle mensual** de la
  entidad: una fila por línea (ingresos, remuneraciones, ítems de B&S) con su tipo
  (Real / Proyectado / Mixto), seguida de los totales Real, Proyectado y Total, el Estado y el mes
  de corte "Real hasta".
- **🖨** — PDF individual de esa entidad: encabezado con la fuente y la entidad, las tarjetas Real /
  Proyectado / Total, las tablas mensuales con etiquetas Real/Proy y el registro de compras (o los
  ítems por concepto), en texto de solo lectura; usa el mismo mecanismo que el PDF individual de SEP.

#### Plan de Cuentas SUPEREDUC 2026 en el registro de compras

El selector de **Código de cuenta** del "Registro de compras" de **Subv. General, PIE, Mantenimiento y
Pro-Retención** ya no usa el catálogo completo de SEP: ofrece solo las cuentas que el Manual de
Cuentas SUPEREDUC 2026 (sección 11, matriz «Plan de Cuentas Rendición Recursos 2026») habilita para
esa subvención. Lo que se ve y cómo funciona:

- **Selector acotado** por subvención (Subt. 22 y 29): Subv. General 77 cuentas, PIE 28,
  Mantenimiento 28, Pro-Retención 23 (SEP, que no cambia, sigue con sus 51). Las cuentas **●**
  (habilitadas *sujetas a exigencias de pertinencia*, secciones 9 y 10 del manual) llevan el punto
  junto al nombre: se pueden usar, pero hay que poder justificar la pertinencia.
- **Fila AC (Administración Central)**: en **Subv. General** usa la columna «Adm. Central Subv.
  Gral.» del manual (52 cuentas). El manual no trae columna de Adm. Central para PIE, Mantenimiento ni
  Pro-Retención, así que ahí la fila AC usa la misma columna de la fuente (decisión de producto, no
  del manual).
- **Nota del registro**: bajo el título dice cuántas cuentas están habilitadas y, si la subvención
  no admite personal (Mantenimiento: ninguna cuenta 4101xx-4104xx), lo avisa — y marca con ⚠ si ya hay
  Remuneraciones cargadas.
- **Validación al agregar**: una cuenta no habilitada para esa subvención (o inexistente) se
  rechaza con un aviso, sin guardar nada.
- **⚠ en compras ya cargadas**: las compras que se registraron con el catálogo antiguo, o que
  entran por Excel, con una cuenta no habilitada **no se borran ni se pierden** (siguen sumando en
  Bienes y Servicios): quedan con la fila resaltada en ⚠, un resumen sobre la tabla y una línea en el
  mensaje de importación, porque SUPEREDUC las rechazaría al rendir. Se corrigen reclasificando la
  cuenta o eliminando la compra.
- Los códigos de cuenta que no estaban en el catálogo SEP (p. ej. 410801 Uniformes, 411001-411008
  servicios básicos, 411605 instalaciones de gas) se agregaron al libro de compras; como el manual no
  indica el subtítulo en esa tabla, **se infirió por categoría**: 4107xx y 4118xx → Subt. 29, el
  resto → Subt. 22 (supuesto documentado en `data/plan_cuentas_2026_verificacion.md`).

La matriz está embebida en `index.html` (bloque `PLAN_CUENTAS_2026`, 239 cuentas × 9 columnas) y se
extrajo del PDF —la tabla es una imagen— con `scripts/extract_plan_cuentas.py`; la comparación contra
el catálogo SEP, la coherencia de Adm. Central y la revisión visual de las 8 páginas están en
`data/plan_cuentas_2026_verificacion.md`. Para regenerarla:
`python3 scripts/extract_plan_cuentas.py --debug-dir /tmp/pc --inyectar index.html`.

**Pendiente**: el tipo de documento por código de cuenta (Manual de Cuentas, sección 12, págs.
120-124) todavía no restringe el selector «Tipo de documento».

## Fuentes de datos

- **Ingreso SEP (Preferente y Prioritario)**: Excel "Listado de Establecimientos" de
  Liquidación Web Subvenciones (Mineduc), por RBD y por mes — columna "Total a Pago" en ambos
  reportes (Preferente y Prioritario).
- **Carrera Docente**: ingreso de uso exclusivo en remuneraciones; no se carga automáticamente,
  se completa a mano mes a mes.
- **Gasto Remuneraciones (Subt. 21)**, **Gasto Honorarios (Subt. 21, boletas; en SEP y en las fuentes con gasto)** y **Gasto Bienes y Servicios (Subt. 22 / 29)**: se
  completan a mano en el panel; no vienen precargados desde ningún sistema.

## Regla 70/30

- Meta remuneraciones (personal) = 70% de (Ingreso SEP Preferente + Prioritario) + 100% de Carrera Docente
  (ese ingreso solo puede gastarse en remuneraciones).
- Meta bienes y servicios = 30% de (Ingreso SEP Preferente + Prioritario) — Carrera Docente no
  cuenta para este 30%.
- **Honorarios cuentan del lado del personal (decisión del usuario, «opción B»).** Todos los honorarios de SEP (boletas + proyección) se suman a las
  remuneraciones contra la meta del 70%: **Gasto Personal = Gasto Remuneraciones + Gasto Honorarios**. Se muestran en su propia columna/tarjeta/línea, pero
  los encabezados dicen «% Ejec. Personal (Rem.+Hon.)». El 30% (B&S) no cambia. No se usan los 4 gastos manuales de personal ni hay indicador de 50%
  de contrataciones ni tope de 10% de Administración Central SEP.
- Saldo post Personal (`saldo_rem`) = meta remuneraciones (70%) − (gasto remuneraciones + gasto honorarios).
- Saldo final = (Ingreso SEP + Carrera Docente) − gasto remuneraciones − gasto honorarios − gasto bienes y
  servicios. Gasto Total = Remuneraciones + Honorarios + Bienes y Servicios.
- **Un solo número en todas las vistas**: el gasto total y el saldo de SEP son idénticos en la pestaña SEP, el Panel principal (tarjeta, franja, serie mensual
  y «Atención»), % Ejecución (SEP y Consolidado) y Reportes/Visualizador. Los honorarios de SEP y de las fuentes (PR-3) tienen columna, tarjeta o serie propia en todas esas vistas y suman en el Consolidado.

### Estado de una entidad: una sola regla (L-07 / L-08)

Una única función, `estadoDeEntidad(recurso, gasto, conRiesgo)`, decide el Estado de **SEP y de las 13 fuentes** (antes SEP lo decidía con el % ya
redondeado a 1 decimal y las fuentes con el signo del saldo, así que un mismo caso salía distinto). Trabaja con montos en pesos enteros y **sin
redondear ningún porcentaje**: los % que se muestran siguen redondeados a 1 decimal, pero no deciden nada.

| Estado | Regla | Dónde existe |
|---|---|---|
| **Déficit** | el saldo es negativo (gasto total > recurso total). Un saldo de exactamente $0 **no** es déficit; recurso $0 con gasto > $0 sí | SEP y las 13 fuentes |
| **Riesgo** | no es déficit y gasto / recurso ≥ 90 % **exacto** (se compara `gasto × 10 ≥ recurso × 9`, sin punto flotante); sin recurso no hay cociente | solo SEP |
| **Superávit** | todo lo demás (también recurso $0 sin gasto) | SEP y las 13 fuentes |

- **SEP**: recurso = Ingreso SEP (Preferente + Prioritario) + Carrera Docente; gasto = remuneraciones + Bienes y Servicios (compras + proyección), año completo
  (Real + Proy). Un 99,996 % se muestra "100,0 %" pero es **Riesgo** (no Déficit); un 89,999 % se muestra "90,0 %" y es **Superávit**; un 100 % exacto (saldo $0)
  es **Riesgo**; saldo -$1 es **Déficit**. Un RBD sin marco SEP con gasto SEP tiene recurso $0, así que su Estado es Déficit (la etiqueta sigue diciendo
  "⚠ Sin marco SEP") y cuenta como tal en el filtro, la tarjeta "RBD en déficit" ("de 53 (52 con marco SEP activo + 1 sin marco con gasto SEP)") y el Panel principal.
- **Fuentes**: solo Superávit / Déficit, siempre sobre el Total (Real + Proy). Saldo $0 → Superávit; ingreso $0 con gasto → Déficit.
- **JUNJI (L-08)**: `incomeShape:'junji3'` tiene 4 líneas de ingreso. Operación puede financiar Bienes y Servicios y Remuneraciones; Homologación, Carrera
  Docente y Bono Desempeño Laboral (BDL) financian **solo** Remuneraciones (decisión de negocio). Por eso JUNJI es Déficit si el saldo total < 0 **o** si `saldo_operacion_bys` =
  Operación − gasto de B&S < 0 (el BDL suma al ingreso y al saldo total, pero **no** a `saldo_operacion_bys`: un BDL alto no saca de Déficit a un jardín cuyo B&S supera a Operación), y la fila (aviso visible + tooltip), el subtítulo del modal, "Atención" y el PDF de la entidad dicen cuál es la causa (saldo total,
  saldo de Operación para B&S, o ambas). La regla vive en `causasDeficitOtraFuente` y está atada a `incomeShape:'junji3'`, así que cualquier fuente futura
  con líneas restringidas la hereda; hoy **ninguna otra fuente** tiene líneas de ingreso restringidas (las otras 8 son `single`).
- **Todo lugar que cuenta o lista "entidades en déficit" lee el mismo Estado**: tarjetas KPI de SEP y de cada fuente, tarjetas por fuente y franja del Panel principal,
  la lista "Atención" (vista Total), el filtro por Estado de la tabla SEP, el CSV y el Excel de resumen, el PDF general y los PDF por fila, y el CSV de detalle de las fuentes
  ("Estado (Total)"). Lo derivado (Estado, causa, saldo de Operación) nunca se guarda en Firestore. El spec `estado_unico` lo comprueba contra un cálculo independiente.
- Fuera de alcance (hallazgo L-17, sin cambios): en SEP la Carrera Docente también es de uso exclusivo en remuneraciones, pero hoy solo se suma a la meta de
  remuneraciones y el Estado usa el saldo total; no existe un equivalente al "saldo de Operación para B&S".

### Dos familias de columnas "%" — no confundir

La tabla tiene tres grupos de columnas de porcentaje:

- **% Ejec. Personal (Rem.+Hon.) / % Ejec. B&S** (fondo blanco; en la tabla de SEP «% Ejec. Personal»): gasto de personal (remuneraciones + honorarios) / **meta** del 70%, y gasto de B&S / meta del 30%. 100% = gastó justo lo que la regla le permite. Pueden pasar de 100% (indican
  que ese RBD ya superó su tope) aunque el establecimiento gaste poco en términos absolutos, si
  su ingreso SEP también es bajo. Son solo informativos: no definen el Estado.
- **% Personal / Ingreso, % B&S / Ingreso** (fondo celeste claro, "% sobre Ingreso Total
  (informativo)"): gasto / **Ingreso Total** (SEP + Carrera Docente) — la fracción real del
  ingreso ya gastada, sin pasar por el filtro del 70/30. También son solo informativos.
- **Saldo Final (Real+Proy) y % Ejec. Total (Real+Proy)** (fondo celeste oscuro y en negrita,
  justo al lado de "Estado"): Ingreso Total − Gasto Total y (Gasto Remuneraciones + Gasto Honorarios + Gasto B&S) /
  Ingreso Total respectivamente — ambos ya incluyen tanto lo ejecutado como lo proyectado para lo
  que falta del año, así se ve cómo quedaría ese RBD si las proyecciones cargadas (Remuneraciones
  futuras y Bienes y Servicios Proyección) se cumplen tal cual. El Estado de cada RBD se lee con
  estas dos columnas (Déficit = Saldo Final negativo; Riesgo = % Ejec. Total de 90 % o más sin ser déficit; el resto, Superávit), pero se decide con el
  saldo y el cociente **exactos**, no con el % redondeado que se ve (ver "Estado de una entidad") — ambas se destacan aparte de las demás para que quede
  claro de un vistazo por qué un RBD quedó en ese estado.

## Alerta: establecimientos sin marco SEP con gasto SEP

Tres establecimientos no tienen marco SEP asignado (Preferente/Prioritario/Carrera Docente =
$0), pero de todas formas pueden registrar gasto SEP por error de imputación:

- RBD 1120 — Centro de Educación de Adultos La Ligua
- RBD 11196 — Ctro.Rec.Atenc.Divers.CRAD Paul Percy Harris
- RBD 1126 — Escuela Especial Sol Naciente

Se incluyen en el panel igual que cualquier otro RBD (mismas tablas editables, mismo
exportar/importar Excel), pero si alguna vez registran gasto en remuneraciones, Subt. 22/29 o
Carrera Docente, el panel los marca con una alerta crítica bien visible: fila resaltada en rojo,
tag "⚠ GASTO SEP INDEBIDO" junto al nombre, la etiqueta de "Estado" pasa a "⚠ Sin marco SEP" (su Estado real es Déficit: recurso $0 y gasto > 0), un banner rojo en
su detalle explicando el problema, y se suman a la tarjeta KPI "⚠ Gasto SEP sin marco" en la
parte superior. Esto es siempre un error a corregir o justificar, nunca un estado normal.

## Estructura del repositorio

```
index.html           Panel autocontenido (HTML + CSS + JS), listo para publicar o abrir local.
firestore.rules       Reglas de seguridad de Firestore (pegar manualmente en Firebase Console).
scripts/              Pipeline en Python usado para armar los datos que alimentan el panel
                       a partir de los Excel de origen (Estado_RBD_2026.xlsx, remuneraciones
                       SIGFE/CasChile, Liquidación Web Subvenciones, Carrera Docente/CPEIP), y
                       extract_plan_cuentas.py (matriz del Plan de Cuentas 2026 desde el PDF) y
                       extract_honorarios_cuentas.py (catálogo de cuentas de honorarios; reinyecta el bloque
                       de index.html con --inyectar y se comprueba con --check).
data/                 plan_cuentas_2026.json (matriz de cuentas por subvención, dato normativo
                       sin cifras) y plan_cuentas_2026_verificacion.md (cómo se verificó);
                       honorarios_cuentas_2026.json (36 cuentas que aceptan honorarios y sus tipos)
                       y honorarios_cuentas_2026_verificacion.md (extracción y cotejo con la matriz).
docs/                 honorarios_spec.md: especificación del Libro de Honorarios, decisiones del
                       usuario y plan en 3 PR (PR-1 hecha: SEP; PR-2: CSV; PR-3: otras fuentes y analítica).
tests/                Arnés de pruebas (Playwright + mock local de Firebase): specs, golden master
                       y fixtures sintéticos (default, cierre, compras, estado, honorarios, jardines, compras_conceptos, honorarios_fuentes, fondos_fijos). Ver tests/README.md.
                       Se corre con `node tests/run.mjs` (≈ 20 min la suite completa).
tests/e2e-real/       Arnés opcional contra el SDK real de Firestore y su emulador (ver tests/e2e-real/README.md).
*.pdf (raíz)          Manuales oficiales de SUPEREDUC 2026 de referencia (Manual de Cuentas y capítulos del Manual de
                       Usuario de Rendición de Cuentas); el panel no los lee.
```

Los scripts de `scripts/` esperan los Excel de origen en una carpeta `CARGA/` local (no
incluida en este repositorio: son datos internos de SLEP Petorca). No se publican Excel, CSV
ni JSON con cifras reales por establecimiento — solo el código, el dashboard ya armado y la
matrices normativas del Plan de Cuentas y del catálogo de honorarios (excepciones puntuales en `.gitignore`).

## Firebase (acceso y sincronización en tiempo real)

El panel usa el mismo proyecto Firebase que
[Calendariopermisos](https://github.com/Finanzas-SLEP-Petorca/Calendariopermisos)
(`slep-petorca-finanzas-permisos`): Authentication (correo + enlace mágico) y Cloud Firestore,
en una colección propia y separada (`sep_carga_rbd`) que no comparte datos con la colección
`events` de Calendariopermisos.

- **Modelo de datos**: un documento por entidad en `sep_carga_rbd/{id}` —cada RBD de `DATA.registros` (55), `AC` (Administración Central) y cada GESPARVU
  (13)— con los campos `rbd`, `nombre`, `ingreso_items` (Preferente / Prioritario / Carrera Docente, cada uno `{item, meses, total}`),
  `ingreso_real_hasta_mes` (corte propio de ingresos, opcional), `rem` (`meses`, `total`, `real_hasta_mes`), `bys_proyeccion.items.{código}`
  (proyección de B&S por cuenta), `compras.{id}` (Subt. 22/29 de SEP), `otras_fuentes.{fuente}` (las 13 fuentes: ingreso/s —`ingreso`, `ingreso_carrera_docente` en General / PIE, `ingreso_llmm_*` en Recuperación LLMM—, `gasto_rem`, `compras` (con `codigo`, o con `concepto` en las 5 fuentes por concepto, donde conviven con `bys_items`),
  `bys_proy_items`, `real_hasta_mes`), `fondos_fijos` (control operativo de los RBD y GESPARVU, ver «Fondos Fijos»), `lastModifiedBy` y `lastModifiedAt`. El antiguo `agregado.items` ya no se guarda (el B&S por ítem y mes se deriva de
  las compras); los totales nunca se leen de Firestore, siempre se recalculan. Más un documento `sep_carga_rbd/_meta`
  con la lista compartida de conceptos de gasto (`items_22`, `items_29`, que el panel ignora) y el **mes de cierre global**
  (`mes_cierre`, `mes_cierre_por`, `mes_cierre_en`; ver "Corte de ingresos y mes de cierre"). `_meta` solo se escribe con `merge`
  y únicamente cuando un administrador mueve el mes de cierre; la siembra inicial y la creación de RBD que faltan nunca lo tocan.
- **Reglas de seguridad**: ver [`firestore.rules`](./firestore.rules) — debe pegarse
  manualmente en Firebase Console → Firestore Database → Reglas → Publicar (esto no se puede
  automatizar desde el repositorio). Solo los correos de la whitelist (la lista de `isAllowed()`, igual a `ALLOWED_EMAILS`) pueden leer/escribir, y
  ningún RBD puede borrarse desde el cliente.
- **Migración inicial (una sola vez)**: la primera vez que alguien entra al panel con la
  colección `sep_carga_rbd` vacía, el propio `index.html` sube automáticamente los datos que hoy
  vienen embebidos en el archivo (el ingreso real Preferente/Prioritario de cada RBD, con su proyección de agosto a diciembre = promedio de los meses reales, Carrera
  Docente en $0 y las remuneraciones en $0 con su `real_hasta_mes`) — un `batch.set` con `merge:true` por cada RBD de `DATA.registros`, todos en un solo `writeBatch`. Esa migración está en una función claramente
  marcada como "EJECUTAR UNA SOLA VEZ" dentro de `index.html`; una vez confirmada la carga de
  los 55 RBD (52 con marco y 3 sin marco) en Firebase Console, ese bloque puede eliminarse del código con seguridad. Está
  protegido para no pisar datos: **solo se dispara con un snapshot vacío confirmado por el
  servidor** (`fromCache = false`); un snapshot vacío que viene del caché local (navegador sin caché
  o sin conexión) **no escribe nada**. Ni la siembra ni la creación de RBD que faltan envían mapas
  vacíos (`{}`): con `merge:true` el SDK los usaría para reemplazar lo que ya existe en el servidor.
  Un RBD que falta se crea solo con `{rbd, nombre, lastModifiedBy, lastModifiedAt}`, y únicamente
  con un snapshot de servidor.

### Estado de sincronización y fallos de escritura

El indicador bajo el título (y, cuando hay un problema, una réplica dentro del modal abierto, que es
donde se edita) refleja la verdad, usando `snapshot.metadata.hasPendingWrites` / `fromCache`
(el listener usa `includeMetadataChanges`) y el resultado de cada guardado:

| Color | Texto | Cuándo |
|---|---|---|
| Verde | `Sincronizado · última edición por …` | el servidor confirmó todo y hay conexión |
| Amarillo | `Guardando…` | hay escrituras sin confirmar, o se está reintentando tras un error transitorio |
| Amarillo | `Sin conexión: los cambios se guardan en este navegador y se enviarán al reconectar` | el snapshot viene del caché (`fromCache`) o el navegador no tiene red; lo editado se envía al reconectar |
| Amarillo | `Sin conexión con el servidor — esperando datos (no se escribió nada)` | el primer snapshot vino vacío del caché y el servidor todavía no confirmó qué hay: no se siembra ni se crea nada |
| Rojo (persistente) | `N cambios sin guardar — <motivo>` + **Reintentar** | error **permanente** del servidor |

- **Errores transitorios** (`unavailable`, `deadline-exceeded`, `resource-exhausted`, `aborted`): se
  reintenta solo con espera creciente (2, 4, 8, 16 y 30 s como tope) y el estado queda amarillo.
- **Errores permanentes** (`permission-denied`, `unauthenticated`, `invalid-argument`,
  `failed-precondition` y cualquier error desconocido): **no** se reintenta en bucle. El indicador queda
  rojo con un mensaje claro (p. ej. "No tienes permiso para guardar estos cambios…"), el cambio se
  conserva en memoria y **se sigue viendo en pantalla**, y el botón *Reintentar* lo reenvía (también lo
  reenvía cualquier edición posterior del mismo RBD).
- Un evento del listener que solo cambia metadatos (p. ej. `fromCache` pasa a `false`) actualiza el
  indicador **sin repintar** y, si el servidor ya confirmó, crea los RBD que falten (antes eso solo
  ocurría si llegaba otro snapshot con cambios de documentos).
- **Aviso al cerrar o recargar** (`beforeunload`): solo si hay cambios que no están a salvo (sin
  enviar, a la espera de un reintento o rechazados por el servidor). Lo enviado y pendiente de
  confirmar sin conexión vive en la cola persistente de IndexedDB y no dispara el aviso (salvo que el
  navegador no haya podido activar esa persistencia). "Cerrar sesión" con cambios sin guardar también
  pide confirmación y, si se acepta, los descarta para que nunca se reenvíen bajo otra sesión.

### Robustez ante datos dañados y cierre de la pestaña

- **Documentos "envenenados".** Firestore no valida tipos: un valor nulo, de otro tipo o no numérico
  en un documento (editado a mano en la consola, un script, otro panel del mismo proyecto) no puede
  romper a los demás. Los montos se leen con una conversión tolerante (`num()`: números y textos
  numéricos valen su valor; `null`, `NaN`, `true`, `"abc"` valen 0), cada documento se procesa dentro
  de su propio `try/catch`, y si uno no se puede leer se omite, el indicador de sincronización queda
  en **rojo** nombrando el RBD, y nunca se recrea ni se pisa ese documento.
- **Ediciones pendientes al cerrar.** El guardado sigue siendo con ~400 ms de retraso tras dejar de
  escribir, pero al ocultarse o cerrarse la pestaña (`visibilitychange` oculto, `pagehide`) se envía
  de inmediato todo lo pendiente, para no perder la última edición al cerrar o recargar.

## Seguridad del texto libre y de los archivos exportados

- **Escape de HTML.** Todo texto que escribe una persona, que llega de Firestore o que viene de un
  Excel importado (descripción, nombre y RUT del proveedor o del prestador de honorarios, N° de documento, N° DC, documento original,
  conceptos de B&S y de proyección, correo de quien editó…) se inserta con un único helper
  (`escHtml`, que escapa `&`, `<`, `>`, las comillas dobles y simples y el acento grave) en tablas, modales, Reportes, % Ejecución e impresión/PDF.
  Un `&` o un `<` se ven tal cual, una sola vez escapados, y nada se interpreta como HTML (se cierra
  el XSS almacenado). Los `id`/`data-*` construidos con texto libre usan un identificador seguro
  (`idSeguro`) y los selectores no concatenan texto.
- **Inyección de fórmulas en CSV/Excel.** En las columnas de **texto libre** (descripción, proveedor o prestador,
  N° DC, concepto) un texto que empieza con `=`, `+`, `-`, `@` (o tabulador/CR) se exporta con un
  apóstrofo (`'`) delante para que Excel no lo evalúe como fórmula. Nunca se toca un monto, una fecha,
  un código, un RUT ni un N° de documento, y tampoco un texto que ya es un número (`-1500`). Al
  **importar** un Excel se quita ese único apóstrofo inicial, así que exportar y reimportar no altera
  los datos. Nota: en el CSV de SUPEREDUC ese apóstrofo solo aparecería en Descripción o Nombre del
  proveedor de una compra cuyo texto empieza con uno de esos caracteres (caso excepcional); está
  pendiente confirmar con SUPEREDUC que su plataforma lo acepta.

## Precisión de los datos

Este es un panel de apoyo a la gestión, no un reemplazo del proceso de aprobación presupuestaria
vigente. Los montos y proyecciones deben verificarse contra SIGFE/CasChile y la Liquidación Web
de Subvenciones antes de usarse para decisiones. Cualquier corrección se hace directo en las
celdas editables del panel.
