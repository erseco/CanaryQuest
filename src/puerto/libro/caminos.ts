import * as T from 'three';
import { ABRIR, PAGINAS, rueda, type Rueda, type PaseoDePapel } from '../../sistemas/Libro';
import { tallerDePiezas } from '../piezas';
import { cartulina } from './tapas';

const { PI, sin, cos } = Math;
const tinta = '#355353',
  bronce = '#a05525',
  oro = '#f1a62d';
const fondo = '#f9de9a',
  cal = '#fff2ca',
  rojo = '#9b3540',
  indigo = '#284878';
export const BORDE = 0.597;
export const NORMAL = 2.042,
  VERTICAL = 3.506;
const circular = new T.CylinderGeometry(0.5, 0.5, 1, 24);

/** La hendidura entre dos baldosas mide lo mismo que las dos hojas
 * juntas. En La Paz cada calle desciende entre dos descansillos. */
export function punto(pagina: number, i: number, separacion = NORMAL) {
  const x = ((i % 4) - 1.5) * 2.223,
    z = (Math.floor(i / 4) - 1) * separacion;
  const y = 0.216 + (pagina === 1 ? (2 - Math.floor(i / 4)) * 0.273 : 0);
  return new T.Vector3(x, y, z);
}

type Dibujo = ReturnType<typeof tallerDePiezas>['pieza'];
function emblema(pieza: Dibujo, tipo: Rueda, x: number, y: number, z: number, r: number) {
  if (tipo === 1) {
    for (let k = 0; k < 8; k++) {
      const a = (k * PI) / 4;
      pieza('#fff0a0', x + 0.723 * r * sin(a), y, z + 0.723 * r * cos(a), 0.171 * r, 0.038, 0.458 * r, undefined, 0, a);
    }
    pieza('#ffe260', x, y, z, 0.839 * r, 0.054, 0.839 * r, circular);
  } else {
    // Recorte de luna creciente. El cielo asoma entre las dos puntas.
    const forma = new T.Shape();
    forma.moveTo(0.428, 0.716);
    forma.bezierCurveTo(-1.122, 1.421, -1.364, -0.942, 0.213, -0.871);
    forma.quadraticCurveTo(0.731, -0.844, 0.888, -0.361);
    forma.bezierCurveTo(-0.262, -0.651, -0.441, 0.415, 0.428, 0.716);
    const luna = new T.ExtrudeGeometry(forma, { depth: 0.034, bevelEnabled: false, curveSegments: 7 }).rotateX(-PI / 2);
    pieza('#e8f7ff', x, y, z, r, 1, r, luna);
    luna.dispose();
    for (let i = 0; i < 2; i++)
      pieza(cal, x + 0.534 * r, y + 0.023, z - 0.229 * r, r * 0.371, 0.017, r * 0.082, undefined, 0, (i * PI) / 2);
  }
}

/** Sobre el eje de cada rueda se distingue el símbolo aunque la pieza
 * esté en el centro. Los dientes del aro hacen visible el medio giro. */
function engranaje(tipo: Rueda, p: T.Vector3) {
  const g = new T.Group();
  const { pieza, reunir } = tallerDePiezas();
  const color = tipo === 1 ? rojo : indigo;
  pieza(bronce, 0, -0.043, 0, 1.337, 0.073, 1.337, circular);
  pieza(oro, 0, 0.001, 0, 1.259, 0.053, 1.259, circular);
  pieza(color, 0, 0.022, 0, 1.101, 0.043, 1.101, circular);
  for (let i = 0; i < 16; i++) {
    const a = (PI * i) / 8;
    pieza(i % 4 ? oro : '#ffe59a', sin(a) * 0.661, -0.011, cos(a) * 0.661, 0.145, 0.064, 0.115, undefined, 0, a);
  }
  emblema(pieza, tipo, 0, 0.054, 0, 0.492);
  reunir(g);
  g.position.copy(p);
  return g;
}

export function caminos(pagina: number, separacion = NORMAL) {
  const grupo = new T.Group(),
    hoja = PAGINAS[pagina];
  const { pieza, reunir } = tallerDePiezas();
  const loseta = cartulina(1.206, 1.206, 0.108, 0.163);
  const recorte = cartulina(1.123, 1.123, 0.046, 0.151);
  const ruedas: { tipo: Rueda; g: T.Group }[] = [];
  const hojas: { grupo: T.Group; doblez?: T.Group; f: number }[] = [];
  const lugares = [...new Set(hoja.caminos.flatMap(([a, b]) => [a, b]))];
  for (const i of lugares) {
    const p = punto(pagina, i, separacion),
      r = hoja.ruedas[i];
    const { x, y, z } = p;
    const c = i === hoja.destino ? '#52834d' : i === hoja.pluma ? '#b65330' : tinta;
    pieza(c, x, y / 2 - 0.057, z, 1.066, y, 1.066);
    pieza(c, x, y - 0.091, z, 1, 1, 1, loseta);
    if (r) {
      const g = engranaje(r, p);
      ruedas.push({ tipo: r, g });
      grupo.add(g);
    } else {
      pieza(i === hoja.destino ? '#7fa748' : i === hoja.pluma ? '#f5a640' : '#6da69a', x, y - 0.019, z, 1, 1, 1, recorte);
      pieza(
        i === hoja.destino ? '#a7c456' : i === hoja.pluma ? '#ffd65e' : '#a9cfac',
        x,
        y - 0.001,
        z,
        0.925,
        0.031,
        0.925,
        circular,
      );
      for (let a = 0; a < 4; a++) {
        const b = PI / 4 + (a * PI) / 2;
        pieza(fondo, x + sin(b) * 0.627, y + 0.012, z + cos(b) * 0.627, 0.086, 0.022, 0.086, circular);
      }
    }
  }
  loseta.dispose();
  recorte.dispose();
  for (const c of hoja.caminos) {
    const [a, b, f] = c;
    const p = punto(pagina, a, separacion),
      q = punto(pagina, b, separacion);
    // Eje local +Z, desde el borde de una loseta hasta la siguiente.
    const dx = q.x - p.x,
      dz = q.z - p.z,
      dy = q.y - p.y;
    const largo = Math.hypot(dx, dz) - BORDE * 2;
    const u = Math.hypot(largo, dy) / 2;
    for (const s of [1, -1]) {
      const base = s === 1 ? p : q;
      const giro = Math.atan2(s * dx, s * dz);
      const eje = new T.Group(),
        ala = new T.Group();
      eje.position.set(base.x + BORDE * sin(giro), base.y + 0.018, base.z + BORDE * cos(giro));
      eje.rotation.set(-Math.atan2(s * dy, largo), giro, 0, 'YXZ');
      eje.add(ala);
      grupo.add(eje);
      const partes = tallerDePiezas(),
        placa = partes.pieza;
      if (f) {
        const tipo = Math.abs(f) as Rueda;
        // La tira extra del formato vertical se pliega hacia fuera
        // en acordeón. Abierta llega al centro y cerrada no tapa la rueda.
        const doblez = u > 0.71 ? new T.Group() : undefined;
        const tramo = doblez ? u / 2 : u;
        if (doblez) {
          ala.add(doblez);
          doblez.position.z = tramo;
        }
        hojas.push({ grupo: ala, doblez, f });
        for (const hoja of doblez ? [ala, doblez] : [ala]) {
          placa(tipo === 1 ? rojo : indigo, 0, -0.036, tramo / 2, 0.853, 0.076, tramo);
          placa(oro, 0, 0.006, 0.014, 0.072, 0.911, 0.071, circular, 0, 0, PI / 2);
          emblema(placa, tipo, 0, 0.018, tramo / 2, Math.min(0.223, tramo * 0.427));
          for (const l of [-1, 1]) {
            placa(fondo, 0.387 * l, 0.008, tramo / 2, 0.035, 0.018, tramo);
            placa(bronce, 0.477 * l, 0.004, 0, 0.133, 0.146, 0.134, circular, 0, 0, PI / 2);
          }
          partes.reunir(hoja);
        }
      } else {
        placa(tinta, 0, -0.046, u / 2, 0.69, 0.085, u + 0.008);
        placa('#7db293', 0, -0.007, u / 2, 0.592, 0.038, u + 0.007);
        for (const l of [-1, 1]) placa(fondo, 0.289 * l, 0.014, u / 2, 0.029, 0.018, u);
        const n = Math.max(3, Math.round(u * 5.7));
        for (let k = 0; k < n; k++) placa('#a3c59e', 0, 0.013, ((k + 0.5) * u) / n, 0.52, 0.011, 0.061);
        partes.reunir(ala);
      }
    }
  }
  reunir(grupo);
  function actualizar(j: PaseoDePapel) {
    const ahora = j.j.vueltas;
    const t = j.hacia === ABRIR ? T.MathUtils.smoothstep(j.fraccion, 0, 1) : 0;
    const cambio = ahora ^ (rueda(j.j) ?? 0);
    const estado = (tipo: number) => T.MathUtils.lerp(Number(!!(ahora & tipo)), Number(!!(cambio & tipo)), t);
    for (const r of ruedas) r.g.rotation.y = estado(r.tipo) * PI;
    for (const h of hojas) {
      const u = estado(Math.abs(h.f));
      h.grupo.rotation.x = -1.349 * (h.f < 0 ? u : 1 - u);
      if (h.doblez) h.doblez.rotation.x = -2 * h.grupo.rotation.x;
    }
  }
  return { grupo, lugares, actualizar };
}
