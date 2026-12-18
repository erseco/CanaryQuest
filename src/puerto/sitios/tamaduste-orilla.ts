import * as T from 'three';
import { TAMADUSTE as sitio } from '../../data/dialogos';
import type { Sitio, Taller } from '../maqueta';
import { ANCHO, BORDE, CALLE, ESCALERAS, RIO, TARIMA, ribera } from './tamaduste-plano';

type Punto = [number, number, number];
type Hitos = NonNullable<Sitio['hitos']>;
const azul = '#1f63b4', metal = '#e0eddf';
const { PI, sin, cos, hypot, atan2 } = Math;

export function barra(t: Taller, color: string, r: number, [x, y, z]: Punto, [a, b, c]: Punto) {
  t.pieza(t.formas.caja, color, (x + a) / 2, (y + b) / 2, (z + c) / 2,
    hypot(a - x, b - y, c - z) + r / 3, r, r, 0, -atan2(c - z, a - x), atan2(b - y, hypot(a - x, c - z)));
}

/** Cuerpo prismático entre dos perfiles de la orilla. Se corta también
 * en cada quiebro del paseo para que casen la piedra, el entablado y la cuerda. */
function franja(x0: number, x1: number, dentro: (x: number) => number, fuera: (x: number) => number,
  base: number, techo: number) {
  const pos: number[] = [];
  const perfil = (x: number): Punto[] => [
    [x, techo, dentro(x)], [x, techo, fuera(x)], [x, base, fuera(x)], [x, base, dentro(x)],
  ];
  const cara = (a: Punto, b: Punto, c: Punto, d: Punto) => pos.push(...a, ...b, ...d, ...b, ...c, ...d);
  let u = perfil(x0);
  cara(u[3], u[2], u[1], u[0]);
  for (const [x] of [...TARIMA, [x1]]) {
    if (x !== x1 && (x <= x0 || x >= x1)) continue;
    const v = perfil(x);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      cara(u[i], u[j], v[j], v[i]);
    }
    u = v;
    if (x === x1) break;
  }
  cara(u[0], u[1], u[2], u[3]);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/** Postes cortos y cabos combados. Los intervalos abiertos coinciden
 * con las gradas, las escalas metálicas y el arranque del trampolín. */
function cabos(t: Taller, x0: number, x1: number) {
  const { caja, poste } = t.formas;
  const n = Math.ceil((x1 - x0) / 1.94);
  for (let j = 0; j <= n; j++) {
    const x = x0 + (x1 - x0) * j / n, z = ribera(x) - 0.162;
    t.pieza(caja, '#b48450', x, RIO + 0.396, z, 0.112, 0.793, 0.118);
    t.pieza(poste, '#693f2a', x, RIO + 0.054, z, 0.158, 0.107, 0.163);
    t.pieza(caja, '#dfba84', x, RIO + 0.808, z, 0.137, 0.051, 0.13);
    if (!j) continue;
    const a = x - (x1 - x0) / n, b = ribera(a) - 0.162;
    for (const y of [RIO + 0.4, RIO + 0.723]) {
      let inicio: Punto = [a, y, b];
      for (let i = 1; i <= 4; i++) {
        const u = i / 4;
        const fin: Punto = [a + u * (x - a), y - 0.079 * sin(PI * u), b + u * (z - b)];
        barra(t, '#f9ebc8', 0.042, inicio, fin);
        inicio = fin;
      }
    }
  }
}

function escala(t: Taller, x: number, z: number, este = false) {
  const p = (a: number, y: number, b: number): Punto =>
    [x + (este ? b : a), y + RIO, z + (este ? a : b)];
  for (let j = 0; j < 8; j++) {
    const y = 0.46 - 0.291 * j;
    barra(t, metal, 0.064, p(-0.355, y, 0.195), p(0.355, y, 0.195));
  }
  for (const a of [-0.355, 0.355]) {
    barra(t, metal, 0.059, p(a, -0.02, -0.269), p(a, 0.552, -0.269));
    let antes = p(a, 0.552, -0.269);
    for (let j = 1; j <= 7; j++) {
      const v = j * PI / 7;
      const fin = p(a, 0.552 + 0.232 * sin(v), -0.037 - 0.232 * cos(v));
      barra(t, metal, 0.059, antes, fin);
      antes = fin;
    }
    barra(t, metal, 0.059, antes, p(a, -1.61, 0.195));
  }
}

function trampolin(t: Taller, hitos: Hitos) {
  const { caja } = t.formas;
  // Los dos ojos del apoyo se ven de perfil, incluso al nivel del agua.
  const roca = new T.Shape();
  roca.moveTo(3.12, -1.9);
  for (const z of [4.34, 6.56]) {
    roca.lineTo(z - 0.89, -1.9);
    roca.lineTo(z - 0.89, -0.866);
    for (let j = 1; j <= 12; j++) {
      const a = j * PI / 12;
      roca.lineTo(z - 0.89 * cos(a), -0.866 + 0.701 * sin(a));
    }
    roca.lineTo(z + 0.89, -1.9);
  }
  roca.lineTo(7.685, -1.9);
  roca.lineTo(7.685, RIO - 0.139);
  roca.lineTo(3.12, RIO - 0.139);
  roca.closePath();
  const g = new T.ExtrudeGeometry(roca, { depth: 2.3, bevelEnabled: false });
  g.rotateY(-PI / 2);
  const soporte = t.superficie(g, t.materiales.basalto, 1.15, 0, 0, 1, 1, 1, 2.3);
  g.dispose();
  const tapa = t.superficie(caja, t.materiales.adoquin, 0, RIO - 0.068, 5.464, 2.514, 0.143, 4.586, 3.1);
  hitos.push({ nombre: sitio.rio.nombre, superficies: [soporte, tapa] });
  for (const lado of [-1, 1]) {
    t.pieza(caja, '#afa897', lado * 1.226, RIO - 0.048, 5.472, 0.115, 0.112, 4.573);
  }
  const gradas: T.Mesh[] = [];
  for (let j = 0; j < 7; j++) {
    const y = RIO - 0.181 * (j + 1), z = 3.33 + j * 0.286;
    gradas.push(t.superficie(caja, t.materiales.basalto, -4.43, y - 0.428, z, 6.16, 0.856, 0.317, 2.2));
    t.pieza(caja, j > 1 ? '#576661' : '#9a9682', -4.43, y, z + 0.127, 6.134, 0.033, 0.052);
  }
  for (const x of [-2.49, -1.57]) {
    barra(t, metal, 0.057, [x, RIO - 0.018, 2.99], [x, RIO + 0.777, 2.99]);
    barra(t, metal, 0.06, [x, RIO + 0.777, 2.99], [x, -0.48, 5.029]);
    barra(t, metal, 0.057, [x, -0.48, 5.029], [x, -1.411, 5.029]);
  }
  hitos.push({ nombre: sitio.gradas.nombre, superficies: gradas });
}

/** Tres tramos de piedra con pasamanos de tubo azul. */
function escaleras(t: Taller, hitos: Hitos) {
  const { pieza, formas: { caja }, materiales: { basalto } } = t;
  const canto = (x: number) => ribera(x) - ANCHO;
  let desde = -25.97;
  function jardin(a: number, b: number) {
    const y = b < -10 ? 2.388 : 1.732;
    const g = franja(a, b, () => BORDE - 0.1, canto, -1.16, y);
    t.superficie(g, basalto, 0, 0, 0, 1, 1, 1, 2.11);
    g.dispose();
    const picon = franja(a + 0.13, b - 0.13, () => BORDE + 0.051, x => canto(x) - 0.15, y - 0.1, y + 0.048);
    pieza(picon, '#65544c', 0, 0, 0, 1, 1, 1);
    picon.dispose();
  }
  for (const { x, z0, z1 } of ESCALERAS) {
    jardin(desde, x - 1.454);
    desde = x + 1.454;
    const n = 21, largo = (z1 - z0) / n, salto = (CALLE - RIO) / n;
    const g = new T.BoxGeometry(2.917, 1, largo + 0.007);
    const geo = g.toNonIndexed();
    const caras: number[] = [], cajaPeldaño = geo.attributes.position;
    for (let j = 0; j < n; j++) {
      const y = CALLE - salto * (j + 0.5), z = z0 + largo * (j + 0.5);
      for (let k = 0; k < cajaPeldaño.count; k++)
        caras.push(x + cajaPeldaño.getX(k), cajaPeldaño.getY(k) > 0 ? y : -1.12, z + cajaPeldaño.getZ(k));
      pieza(caja, '#a39986', x, y - 0.004, z + largo / 2, 2.723, 0.022, 0.037);
    }
    g.dispose();
    geo.dispose();
    const pasos = new T.BufferGeometry();
    pasos.setAttribute('position', new T.Float32BufferAttribute(caras, 3));
    pasos.computeVertexNormals();
    const m = t.superficie(pasos, basalto, 0, 0, 0, 1, 1, 1, 2.23);
    pasos.dispose();
    if (x === 21) hitos.push({ nombre: sitio.escalera.nombre, superficies: [m] });
    for (const lado of [-1, 1]) {
      const h = x + lado * 1.373;
      barra(t, '#827b6b', 0.185, [h, CALLE + 0.085, z0], [h, RIO + 0.085, z1]);
      barra(t, azul, 0.091, [h, CALLE + 0.96, z0], [h, RIO + 0.96, z1]);
      for (let i = 0; i <= 4; i++) {
        const y = CALLE - (CALLE - RIO) * i / 4;
        pieza(caja, azul, h, y + 0.516, z0 + 0.25 * i * (z1 - z0), 0.063, 0.899, 0.06);
      }
    }
  }
  jardin(desde, 24.871);
}

export function paseoDelRio(t: Taller, hitos: Hitos) {
  const { caja } = t.formas;
  const { basalto, adoquin } = t.materiales;
  // El borde de piedra se ensancha en los entrantes entre los jardines.
  const tabla = franja(-25, 24.5, x => ribera(x) - ANCHO - 0.057, ribera, -1.675, RIO);
  t.superficie(tabla, basalto, 0, 0, 0, 1, 1, 1, 2.64);
  tabla.dispose();
  const firme = franja(-24.95, 24.49, x => ribera(x) - ANCHO, x => ribera(x) - 0.31, RIO - 0.05, RIO + 0.008);
  t.superficie(firme, adoquin, 0, 0, 0, 1, 1, 1, 2.72);
  firme.dispose();
  for (const [a, b] of [[-22.69, -7.76], [1.451, 23.88]]) {
    const n = Math.ceil((b - a) / 0.231);
    for (let j = 0; j < n; j++) {
      const x = a + j * (b - a) / n;
      const madera = franja(x, x + (b - a) / n - 0.012, u => ribera(u) - 2.14, u => ribera(u) - 0.324,
        RIO, RIO + 0.039);
      t.pieza(madera, ['#d29d6c', '#d2a471', '#cd9560', '#dbac79'][j % 4], 0, 0, 0, 1, 1, 1);
      madera.dispose();
    }
  }
  cabos(t, -22.68, -7.709);
  cabos(t, 1.418, 15.58);
  cabos(t, 16.8, 24.15);
  escala(t, 16.15, ribera(16.15));
  escala(t, -22.496, 15.63, true);
  // Fondo acodado de la ensenada y extremo del sendero de La Caleta.
  t.superficie(caja, basalto, -24.24, RIO - 1.032, 12.935, 3.49, 2.064, 14.272, 2.53);
  t.superficie(caja, adoquin, -24.24, RIO - 0.045, 14.72, 3.194, 0.11, 10.281, 2.5);
  t.superficie(caja, basalto, -28.15, RIO - 1.076, 18.19, 4.45, 2.152, 3.744, 2.41);
  t.superficie(caja, adoquin, -28.17, RIO - 0.046, 18.171, 4.646, 0.109, 3.431, 2.5);
  trampolin(t, hitos);
  escaleras(t, hitos);
}
