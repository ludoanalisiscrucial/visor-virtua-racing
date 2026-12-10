// Lee los modelos 3D de las dos ROMs que pone el usuario (nada de los juegos viaja con el visor).
// Mega Drive: Virtua Racing (USA), CRC32 7E1A324A. Super Nintendo: Super Virtua Racing de Retro Lab Conversion
// (NTSC, update3), CRC32 B82DE768. Las ROMs se guardan en este navegador (IndexedDB) para no pedirlas cada vez.
(function () {
'use strict';
const CRC = { md: 0x7E1A324A, sn: 0xB82DE768 };
const NOMBRE = { md: 'Virtua Racing (USA) de Mega Drive', sn: 'Super Virtua Racing (NTSC) de Super Nintendo' };

let tablaCrc = null;
function crc32(b) {
  if (!tablaCrc) { tablaCrc = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; tablaCrc[n] = c >>> 0; } }
  let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = tablaCrc[(c ^ b[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
const h6 = a => a.toString(16).toUpperCase().padStart(6, '0');
const miles = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

// ======================= construir los datos del visor =======================
function construirDatos(md, sn) {
  const u16 = o => md[o] << 8 | md[o + 1];
  const s16 = o => { const v = u16(o); return v & 0x8000 ? v - 0x10000 : v; };
  const u32 = o => (md[o] * 0x1000000) + (md[o + 1] << 16 | md[o + 2] << 8 | md[o + 3]);

  // cara de Mega Drive = [colores (nibble alto y bajo), flags, x,y,z × 3 o 4], tal cual en la ROM (big-endian)
  const cacheMD = new Map();
  function mdmodelo(o) {
    if (cacheMD.has(o)) return cacheMD.get(o).map(c => c.slice());
    const n = u16(o) + 1, caras = []; let p = o + 2;
    for (let i = 0; i < n; i++) {
      const col = md[p], fl = md[p + 1]; p += 2;
      const nv = fl & 0x10 ? 3 : 4, c = [col, fl];
      for (let k = 0; k < 3 * nv; k++) { c.push(s16(p)); p += 2; }
      caras.push(c);
    }
    cacheMD.set(o, caras);
    return caras.map(c => c.slice());
  }
  function tabla(o, fin = 0x1C2214) {
    const t = [];
    for (;;) {
      const a = u32(o);
      if (a === fin || !(a >= 0x100000 && a < 0x200000) || (t.length && a <= t[t.length - 1]) || u16(a) === 0xFFFF) break;
      t.push(a); o += 4;
    }
    return t;
  }
  const hexCol = (r, g, b) => '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
  const mdColor = w => hexCol(Math.floor((w & 0xE) * 255 / 14), Math.floor(((w >> 4) & 0xE) * 255 / 14), Math.floor(((w >> 8) & 0xE) * 255 / 14));
  function paleta(o) {
    const out = [];
    for (let l = 0; l < 4; l++) { const f = []; for (let i = 0; i < 16; i++) f.push(mdColor(u16(o + l * 32 + i * 2))); out.push(f); }
    return out;
  }

  const M = [];
  const md_ = (id, nombre, grupo, partes, dir, extra = {}) => M.push(Object.assign({ id, nombre, grupo, plat: 'md', dir, partes }, extra));
  const nvDe = f => f[1] & 0x10 ? 3 : 4;
  function mover(caras, dy, dz) { // las parejas de ruedas vienen centradas en su eje
    return caras.map(f => {
      const nv = nvDe(f), g = f.slice(0, 2);
      for (let k = 2; k < 2 + 3 * nv; k += 3) g.push(f[k], f[k + 1] + dy, f[k + 2] + dz);
      return g.concat(f.slice(2 + 3 * nv));
    });
  }
  // «Pintado soñado»: detrás de los vértices va una clase (1 goma, 2 llanta, 3 escape, 4 llama, 5 polvo)
  const clase = (caras, fn) => caras.map(c => { const v = fn(c); return v ? c.concat([v]) : c; });
  const rueda = o => clase(mdmodelo(o), c => {
    let m = 0; for (let k = 2; k < 2 + 3 * nvDe(c); k += 3) m = Math.max(m, Math.max(Math.abs(c[k + 1]), Math.abs(c[k + 2])));
    return m <= 140 ? 2 : 1;
  });
  const xyz = c => { const v = []; for (let k = 2; k < 2 + 3 * nvDe(c); k += 3) v.push([c[k], c[k + 1], c[k + 2]]); return v; };
  // el coche escondido con la librea del coche de carrera: cada cara toma el color de la más parecida del de carrera
  function libreaCarrera(cuerpo, coche = 0x1099CA) {
    const rc = mdmodelo(coche).filter(c => xyz(c).some(v => v[1]));
    const caja = m => { const vs = m.flatMap(xyz); return [0, 1, 2].map(i => [Math.min(...vs.map(v => v[i])), Math.max(...vs.map(v => v[i]))]); };
    const cn = (c, b) => {
      const vs = xyz(c), m = [0, 1, 2].map(i => vs.reduce((s, v) => s + v[i], 0) / vs.length);
      const p = [Math.abs(m[0]) / Math.max(1, 2 * b[0][1])].concat([1, 2].map(i => (m[i] - b[i][0]) / Math.max(1, b[i][1] - b[i][0])));
      const a = vs[0], bb = vs[1], d = vs[2], u = [0, 1, 2].map(i => bb[i] - a[i]), w = [0, 1, 2].map(i => d[i] - a[i]);
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const l = Math.sqrt(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]) || 1;
      return [p, [Math.abs(n[0]) / l, n[1] / l, n[2] / l]];
    };
    const b1 = caja(rc), b2 = caja(cuerpo), R = rc.map(c => cn(c, b1).concat([c[0]]));
    return cuerpo.map(c => {
      const [p, n] = cn(c, b2); let mejor = null;
      for (const [q, m, k] of R) {
        let d = 0; for (let i = 0; i < 3; i++) d += (p[i] - q[i]) ** 2;
        const dot = n[0] * m[0] + n[1] * m[1] + n[2] * m[2];
        const v = d + 0.08 * (1 - Math.abs(dot));
        if (!mejor || v < mejor[0] || (v === mejor[0] && k < mejor[1])) mejor = [v, k];
      }
      return mejor[1];
    });
  }
  function carroceria279() {
    const cuerpo = mdmodelo(0x1296F2), lib = libreaCarrera(cuerpo);
    return cuerpo.map((c, i) => c.concat([c[0] === 0x9A ? 3 : 0, lib[i]]));
  }
  const efecto = (o, n) => clase(mdmodelo(o), () => n);

  md_('md_coche', 'Coche de 279 caras (no sale en carrera)', 'Coche',
    [carroceria279(), mover(rueda(0x12BD62), 284, 1433), mover(rueda(0x12D1B8), 284, -1505)],
    '1296F2 + 12BD62 + 12D1B8', { piezas: ['carrocería', 'ruedas delanteras', 'ruedas traseras'],
      nota: 'Cambiarle el color en la ROM no cambia el coche de la carrera: es otro modelo. Índices 9-14 sin la librea del equipo; ruedas en los extremos de la suspensión' });
  md_('md_carroceria', 'Solo carrocería', 'Coche', [mdmodelo(0x1296F2)], '1296F2');
  const LLAMAS_279 = [0x12DB12, 0x12DDDC, 0x12E0A6, 0x12E3B8], POLVO_279 = [0x12E63A, 0x12ED0C, 0x12F3DE, 0x12FB10];
  const coche279 = [carroceria279(), mover(rueda(0x12BD62), 284, 1433), mover(rueda(0x12D1B8), 284, -1505)];
  const junta = (base, a) => base.flat().concat(efecto(a, LLAMAS_279.includes(a) ? 4 : 5));
  const dirs = l => l.map(h6).join(' ');
  md_('md_coche279_llamas', 'Coche de 279 caras con sus llamas del escape (4 fotogramas)', 'Coche',
    LLAMAS_279.map(a => junta(coche279, a)), dirs(LLAMAS_279), { animacion: true, nota: 'Llamaradas guardadas justo detrás del coche de 279 caras, en sus unidades' });
  md_('md_coche279_polvo', 'Coche de 279 caras con su polvo (4 fotogramas)', 'Coche',
    POLVO_279.map(a => junta(coche279, a)), dirs(POLVO_279), { animacion: true, nota: 'Nubes de las ruedas traseras que suben, guardadas tras las llamas' });
  const LLAMAS_C = [0x1128DC, 0x112BA6, 0x112E70, 0x113182], CHISPAS_C = [0x1101D8, 0x11045A, 0x1106DC, 0x11095E, 0x110BE0, 0x110E62, 0x1110E4, 0x111366];
  md_('md_coche_carrera_llamas', 'Coche en carrera con llamas del escape (4 fotogramas)', 'Coche',
    LLAMAS_C.map(a => mdmodelo(0x1099CA).concat(mdmodelo(a))), dirs(LLAMAS_C), { animacion: true });
  md_('md_coche_carrera_chispas', 'Coche en carrera con chispas (8 fotogramas)', 'Coche',
    CHISPAS_C.map(a => mdmodelo(0x1099CA).concat(mdmodelo(a))), dirs(CHISPAS_C), { animacion: true });
  const LETRAS = [0x12716E, 0x127834, 0x127EFA, 0x1283CC, 0x128832, 0x128DD4, 0x1291C4, 0x1294BE];
  md_('md_letras_sega', 'Letras de SEGA de la intro (8 modelos)', 'Menús y textos', [], '12716E…1294BE',
    { niveles: LETRAS.map(a => [mdmodelo(a)]), etiquetas: LETRAS.map(a => `${mdmodelo(a).length} caras · ${h6(a)}`), nota: 'S, E, G y A en 3D, con versiones de menos caras' });

  // el coche de la carrera (48 caras, librea ya pintada); las ruedas van aparte y aquí se colocan a ojo
  const mover3 = (caras, dx, dy, dz) => caras.map(f => { const g = f.slice(0, 2); for (let k = 2; k < f.length; k += 3) g.push(f[k] + dx, f[k + 1] + dy, f[k + 2] + dz); return g; });
  const ruedasCarrera = [mover3(mdmodelo(0x10A31E), -690, 236, 520), mover3(mdmodelo(0x10A48C), 690, 236, 520), mover3(mdmodelo(0x10A5FA), 0, 283, -2150)];
  md_('md_coche_carrera', 'Coche en carrera (el del jugador)', 'Coche', [mdmodelo(0x1099CA)].concat(ruedasCarrera),
    '1099CA + 10A31E + 10A48C + 10A5FA', { colores: 'CRAM en carrera|0', nota: 'El que se ve al correr: 48 caras con la librea ya pintada; ruedas aparte, colocadas a ojo' });
  const cochesCarrera = [0x108756, 0x108C1A, 0x1090AA, 0x109554, 0x1099CA, 0x109E8E, 0x10B024, 0x10B4DA, 0x10B95C, 0x10BDF8,
    0x10C260, 0x10C716, 0x10CFE0, 0x10D4A2, 0x10D930, 0x10DDD8, 0x10E24C, 0x10E70E,
    0x10EEE0, 0x10F0C4, 0x10F2E8, 0x10F4D4, 0x10F6D4, 0x10F8C0, 0x10FAC0, 0x10FCAC];
  function masComun(valores, nombres, fuera = []) { // como Counter.most_common(1): a igualdad, el primero que apareció
    const n = new Map(); for (const v of valores) if (v in nombres && !fuera.includes(v)) n.set(v, (n.get(v) || 0) + 1);
    let mejor = null; for (const [v, k] of n) if (!mejor || k > mejor[1]) mejor = [v, k];
    return mejor ? nombres[mejor[0]] : 'sin color';
  }
  const NOMBRE_MD = { 2: 'blanca', 3: 'roja', 4: 'azul', 5: 'amarilla', 6: 'gris', 7: 'gris', 8: 'gris', 10: 'verde', 11: 'verde', 12: 'verde', 13: 'crema', 15: 'granate' };
  const libreaMD = caras => masComun(caras.map(c => c[0] & 15), NOMBRE_MD, [6, 7, 8]);
  md_('md_coches_carrera', 'Coches en carrera: libreas y versiones (26)', 'Coche', [], '108756…10FCAC',
    { colores: 'CRAM en carrera|0', niveles: cochesCarrera.map(a => [mdmodelo(a)]),
      etiquetas: cochesCarrera.map(a => `librea ${libreaMD(mdmodelo(a))} · ${mdmodelo(a).length} caras · ${h6(a)}`),
      nota: 'Sin ruedas (van aparte). Por equipo, tres parejas de 48 y 46 caras; las de 19-20, para los coches lejanos' });
  for (const a of [0x12B266, 0x12B7E4, 0x12C85C, 0x12CD0A]) md_('md_rueda_' + h6(a), 'Rueda de menos detalle ' + h6(a), 'Coche', [mdmodelo(a)], h6(a));

  for (const [nom, t, p] of [['Big Forest', 0x138000, 0x1D3020], ['Bay Bridge', 0x14C000, 0x1D30A0], ['Acropolis', 0x164000, 0x1D3120]])
    md_('md_' + nom.toLowerCase().replace(' ', '_'), nom, 'Circuitos', tabla(t).map(mdmodelo), h6(t), { circuito: true, paleta: paleta(p) });

  const objs = tabla(0x113408);
  md_('md_pitstop', 'Pit stop (28 fotogramas)', 'Pit stop', objs.slice(0, 28).map(mdmodelo), '113408', { animacion: true, dirs: objs.slice(0, 28).map(h6) });
  objs.slice(28).forEach((a, i) => { const k = i + 28; md_('md_objeto_' + String(k).padStart(2, '0'), 'Objeto ' + k, 'Pit stop', [mdmodelo(a)], h6(a)); });
  for (const [nom, a] of [['Menú Free Run', 0x12319A], ['Menú Options', 0x123820], ['Menú Records', 0x123FC8],
    ['Título Virtua Racing', 0x12487C], ['PRODUCED BY SEGA', 0x125450], ['GAME OVER', 0x120878], ['GOAL', 0x120090]])
    md_('md_' + nom.toLowerCase().replace(/ /g, '_'), nom, 'Menús y textos', [mdmodelo(a)], h6(a));
  for (const m of M) if (m.plat === 'md' && !m.circuito) m.colores = 'CRAM en carrera|0';

  // ======================= Super Nintendo =======================
  // Modelo: vértices s16 little-endian (x, y, z) y detrás la lista de caras; cara = [lados 3/4][color][00 00]
  // [desplazamientos u16 dentro de la lista de vértices, múltiplos de 6]. Se busca por toda la ROM.
  const su16 = o => sn[o] | sn[o + 1] << 8;
  const ss16 = o => { const v = su16(o); return v & 0x8000 ? v - 0x10000 : v; };
  function cara(o) {
    if (o + 4 > sn.length) return null;
    const n = sn[o];
    if ((n !== 3 && n !== 4) || sn[o + 3] !== 0 || sn[o + 2] > 8) return null;
    if (o + 4 + 2 * n > sn.length) return null;
    const offs = []; for (let k = 0; k < n; k++) offs.push(su16(o + 4 + 2 * k));
    if (offs.some(x => x % 6) || new Set(offs).size < 3) return null;
    return [sn[o + 1], offs, o + 4 + 2 * n];
  }
  const sms = new Map();
  for (let o = 0; o < sn.length - 8;) {
    if (!cara(o)) { o++; continue; }
    const caras = []; let p = o;
    for (;;) { const r = cara(p); if (!r) break; caras.push([r[0], r[1]]); p = r[2]; }
    if (caras.length >= 3) {
      let mx = 0; for (const c of caras) for (const x of c[1]) mx = Math.max(mx, x);
      const nv = Math.floor(mx / 6) + 1, vb = o - nv * 6;
      if (vb >= 0) {
        const v = []; for (let i = 0; i < nv; i++) v.push([ss16(vb + 6 * i), ss16(vb + 6 * i + 2), ss16(vb + 6 * i + 4)]);
        sms.set(o, { caras_ini: o, nc: caras.length, v, c: caras.map(([c, offs]) => [c, offs.map(x => x / 6)]) });
      }
      o = p;
    } else o++;
  }
  const snm = a => { const m = sms.get(a); if (!m) throw new Error('No encuentro el modelo ' + h6(a) + ' en la ROM de Super Nintendo'); return m; };
  const snd = a => { const m = snm(a); return { v: m.v.flat(), c: m.c.map(([c, idx]) => [c].concat(idx)) }; };
  const sn_item = (id, nombre, grupo, ds, extra) => M.push(Object.assign({ id, nombre, grupo, plat: 'sn', dir: ds.map(h6).join(' ') }, extra));
  const NOMBRE_COLOR = { 3: 'roja', 4: 'azul', 5: 'amarilla', 10: 'verde', 11: 'verde oscura', 13: 'crema', 15: 'granate' };
  const libreaSN = a => masComun(snm(a).c.map(([c]) => c & 15), NOMBRE_COLOR);

  sn_item('sn_coche_156', 'Coche de 156 caras (el más completo)', 'Coche', [0x0D0EB8], { partes: [snd(0x0D0EB8)] });
  sn_item('sn_coche_109', 'Coche de 109 caras', 'Coche', [0x0D047A], { partes: [snd(0x0D047A)] });
  const niveles = [0x0C8D2E, 0x0CC94E, 0x0CB77E, 0x0CBDE2, 0x0CDA80, 0x0CC368, 0x0C9488, 0x0C84A4, 0x0C97BE, 0x0C9A6E, 0x0C9C9E, 0x0C9DB2];
  sn_item('sn_coche', 'Coche de 121 caras y versiones de menos detalle', 'Coche', niveles,
    { niveles: niveles.map(snd), etiquetas: niveles.map(a => `${snm(a).nc} caras · ${h6(a)}`) });
  const rivales = [0xC5E4A, 0xC62FA, 0xC65A4, 0xC6974, 0xC6E3A, 0xC70FC, 0xC74B4, 0xC7964, 0xC7C0E, 0xC7FDE, 0xC8766, 0xC9F50,
    0xCA1EE, 0xCA410, 0xCA522, 0xCA6D8, 0xCA988, 0xCABB8, 0xCACCC, 0xCAE6A, 0xCB108, 0xCB32A, 0xCB43C, 0xCCEBC,
    0xCD156, 0xCD390, 0xCD612, 0xCE10C, 0xCE76C, 0xCEDF8, 0xCF458];
  sn_item('sn_rivales', 'Coches con librea de equipo (31 modelos)', 'Coche', rivales,
    { niveles: rivales.map(snd), etiquetas: rivales.map(a => `librea ${libreaSN(a)} · ${snm(a).nc} caras · ${h6(a)}`),
      nota: 'Cada equipo es un modelo aparte, con sus colores ya puestos (en Mega Drive el mismo modelo se repinta)' });

  // Big Forest: los trozos de Super Nintendo que comparten vértices con el de Mega Drive; cada cara, una vez
  const bfmd = new Set();
  for (const p of M.find(x => x.id === 'md_big_forest').partes) for (const f of p) for (let i = 0; i < nvDe(f); i++) bfmd.add(f.slice(2 + 3 * i, 5 + 3 * i).join(','));
  const vistas = new Set(), trozos = [], dirsPista = []; let carasRom = 0;
  for (const m of [...sms.values()].sort((a, b) => a.caras_ini - b.caras_ini)) {
    const vs = m.v.map(v => v.join(','));
    if (vs.filter(v => bfmd.has(v)).length / Math.max(1, vs.length) <= 0.8) continue;
    carasRom += m.nc; dirsPista.push(m.caras_ini);
    const nuevas = [];
    for (const [c, idx] of m.c) {
      const k = [...new Set(idx.map(i => vs[i]))].sort().join('|');
      if (vistas.has(k)) continue;
      vistas.add(k); nuevas.push([c].concat(idx));
    }
    if (nuevas.length) trozos.push({ v: m.v.flat(), c: nuevas });
  }
  sn_item('sn_big_forest', 'Big Forest', 'Circuitos', [dirsPista[0], dirsPista[dirsPista.length - 1]],
    { partes: trozos, circuito: true, nota: `En la ROM: ${dirsPista.length} trozos y ${miles(carasRom)} caras con repeticiones; aquí, cada cara una vez` });
  const pitSn = [0x1CA57E, 0x1CAD46, 0x1CB508, 0x1CBCD0, 0x1CC498, 0x1CCC60, 0x1CD428, 0x1CDC50, 0x1CE514, 0x1CEDE4, 0x1CF6E4,
    0x1E358C, 0x1E3F1C, 0x1E488E, 0x1E51EE, 0x1E5B4E, 0x1E64D8, 0x1E6E68, 0x1E77AA, 0x1E802C, 0x1E8806, 0x1E8FC8,
    0x1E978A, 0x1E9F4C, 0x1EA70E, 0x1EAED0, 0x1EB692, 0x1EBE5A];
  sn_item('sn_pitstop', 'Pit stop (28 fotogramas)', 'Pit stop', [pitSn[0], pitSn[pitSn.length - 1]],
    { partes: pitSn.map(snd), animacion: true, nota: 'Dos tandas en la ROM (1CA57E… y 1E358C…); el orden es el de la ROM, por comprobar en el juego' });
  for (const a of [0x1CFB94, 0x1CFCB4, 0x1CFE64, 0x1EC292, 0x1EC3FA]) sn_item('sn_pieza_' + h6(a), 'Pieza del pit stop ' + h6(a), 'Pit stop', [a], { partes: [snd(a)] });
  sn_item('sn_goal', 'GOAL', 'Menús y textos', [0x1E1B66], { partes: [snd(0x1E1B66)] });
  sn_item('sn_game_over', 'GAME OVER', 'Menús y textos', [0x1E2730], { partes: [snd(0x1E2730)] });

  // Colores: en Mega Drive, la CRAM en carrera es la paleta de Big Forest de la ROM. En Super Nintendo, las filas de
  // la CGRAM en carrera están en la ROM (la 0, desde su segundo color: el primero es el fondo que pone el juego).
  const snColor = w => { const f = c => (c << 3) | (c >> 2); return hexCol(f(w & 31), f((w >> 5) & 31), f((w >> 10) & 31)); };
  const fila = o => { const r = []; for (let i = 0; i < 16; i++) r.push(snColor(o == null ? 0 : su16(o + 2 * i))); return r; };
  const FILAS = [0x2800, 0x2C820, 0x2C800, 0x1D6CE0, 0x1D6D00, 0x1D6D20, 0x1D6D40, 0x1D6D60, 0x2C840, 0x2C860, null, null, 0x2D274, null, null, null];
  const cgram = FILAS.map(fila); cgram[0][0] = snColor(0x11A5);
  return { paletas_md: { 'CRAM en carrera': paleta(0x1D3020), 'Big Forest': paleta(0x1D3020), 'Bay Bridge': paleta(0x1D30A0), 'Acropolis': paleta(0x1D3120) },
           paletas_sn: { 'CGRAM en carrera': cgram }, modelos: M };
}

// ======================= pedir las ROMs (y recordarlas) =======================
const BD = 'visor-virtua-racing', ALMACEN = 'roms';
function abrirBD() {
  return new Promise((ok, mal) => { const r = indexedDB.open(BD, 1); r.onupgradeneeded = () => r.result.createObjectStore(ALMACEN); r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); });
}
async function leerBD(clave) {
  try { const bd = await abrirBD(); return await new Promise(ok => { const r = bd.transaction(ALMACEN).objectStore(ALMACEN).get(clave); r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null); }); }
  catch (e) { return null; }
}
async function escribirBD(clave, valor) {
  try { const bd = await abrirBD(); await new Promise(ok => { const t = bd.transaction(ALMACEN, 'readwrite'); t.objectStore(ALMACEN).put(valor, clave); t.oncomplete = ok; t.onerror = ok; }); } catch (e) {}
}
async function borrarRoms() {
  try { const bd = await abrirBD(); await new Promise(ok => { const t = bd.transaction(ALMACEN, 'readwrite'); t.objectStore(ALMACEN).clear(); t.oncomplete = ok; t.onerror = ok; }); } catch (e) {}
}
// .smd intercalado no; .bin/.md/.gen en crudo sí. Una .sfc/.smc con cabecera de copión (512 bytes) se limpia.
function normalizar(b) { return b.length % 0x8000 === 512 ? b.subarray(512) : b; }
function cual(b) { const c = crc32(b); return c === CRC.md ? 'md' : c === CRC.sn ? 'sn' : null; }

function pantalla() {
  const css = `#cargaRoms{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;background:#0d1420;color:#dfe7f3;font:14px/1.5 system-ui,Segoe UI,sans-serif;padding:16px}
  #cargaRoms .caja{max-width:620px;width:100%;background:#151f30;border:1px solid #2a3a55;border-radius:10px;padding:22px}
  #cargaRoms h1{font-size:19px;margin:0 0 6px;color:#3fd0ff} #cargaRoms p{margin:6px 0;color:#b8c4d8}
  #cargaRoms .zona{margin-top:14px;border:2px dashed #2a3a55;border-radius:10px;padding:22px;text-align:center;cursor:pointer}
  #cargaRoms .zona.encima{border-color:#3fd0ff;background:#163049}
  #cargaRoms .roms{display:flex;gap:10px;margin-top:14px} #cargaRoms .rom{flex:1;border:1px solid #2a3a55;border-radius:8px;padding:10px}
  #cargaRoms .rom b{display:block;color:#ffd23f} #cargaRoms .rom.ok{border-color:#3fbf6f} #cargaRoms .rom.ok span{color:#7fe0a0}
  #cargaRoms .error{color:#ff8080;min-height:1.5em;margin-top:8px} #cargaRoms small{color:#8a9ab3}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const div = document.createElement('div'); div.id = 'cargaRoms';
  div.innerHTML = `<div class="caja"><h1>Visor de Virtua Racing</h1>
    <p>El visor lee los modelos 3D directamente de tus ROMs. No incluye nada de los juegos: necesitas las dos.</p>
    <div class="roms"><div class="rom" id="romMd"><b>Mega Drive</b>Virtua Racing (USA)<br><span>falta</span></div>
      <div class="rom" id="romSn"><b>Super Nintendo</b>Super Virtua Racing (NTSC)<br><span>falta</span></div></div>
    <div class="zona" id="zonaRoms">Arrastra aquí las dos ROMs<br><small>o haz clic para elegirlas (.md, .bin, .gen, .sfc, .smc)</small>
      <input type="file" id="fichRoms" multiple style="display:none"></div>
    <div class="error" id="errRoms"></div>
    <small>Se quedan guardadas en este navegador, en tu PC, para la próxima vez. No se suben a ningún sitio.</small></div>`;
  document.body.appendChild(div);
  return div;
}

async function cargarDatos() {
  let md = await leerBD('md'), sn = await leerBD('sn');
  if (md && sn) {
    try { return construirDatos(new Uint8Array(md), new Uint8Array(sn)); } catch (e) { console.error(e); await borrarRoms(); md = sn = null; }
  }
  const div = pantalla(), $ = id => document.getElementById(id);
  const marcar = () => {
    for (const [k, id] of [['md', 'romMd'], ['sn', 'romSn']]) { const ok = k === 'md' ? md : sn; $(id).classList.toggle('ok', !!ok); $(id).querySelector('span').textContent = ok ? '✔ lista' : 'falta'; }
  };
  marcar();
  return new Promise(resolver => {
    async function recibir(ficheros) {
      $('errRoms').textContent = '';
      for (const f of ficheros) {
        const b = normalizar(new Uint8Array(await f.arrayBuffer())), q = cual(b);
        if (!q) { $('errRoms').textContent = `«${f.name}» no es ninguna de las dos ROMs que lee el visor (o es otra versión). Mira el README: Virtua Racing (USA) de Mega Drive y Super Virtua Racing NTSC (update3).`; continue; }
        const copia = b.slice().buffer;
        if (q === 'md') md = copia; else sn = copia;
        await escribirBD(q, copia);
      }
      marcar();
      if (md && sn) {
        try { const d = construirDatos(new Uint8Array(md), new Uint8Array(sn)); div.remove(); resolver(d); }
        catch (e) { $('errRoms').textContent = 'No he podido leer los modelos: ' + e.message; }
      }
    }
    const z = $('zonaRoms'), inp = $('fichRoms');
    z.onclick = () => inp.click();
    inp.onchange = () => recibir([...inp.files]);
    z.ondragover = e => { e.preventDefault(); z.classList.add('encima'); };
    z.ondragleave = () => z.classList.remove('encima');
    z.ondrop = e => { e.preventDefault(); z.classList.remove('encima'); recibir([...e.dataTransfer.files]); };
    window.addEventListener('dragover', e => e.preventDefault());
    window.addEventListener('drop', e => e.preventDefault());
  });
}

if (typeof window !== 'undefined') { window.cargarDatos = cargarDatos; window.olvidarRoms = borrarRoms; }
if (typeof module !== 'undefined') module.exports = { construirDatos, crc32 };
})();
