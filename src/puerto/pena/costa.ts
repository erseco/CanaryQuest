import * as T from 'three';
import { CHARCOS, type Punto } from '../../data/charcos';
import type { Obras as Jardin } from '../sitios/pinar-taller';
import { SOLARIUM } from '../sitios/maceta-plano';
import { EJE_SENDERO, MIRADORES } from '../sitios/sendero-plano';
import { MAR, HOTEL, enMaceta, enCamino, paseo, type Punto3 } from './litoral';

export type Obras = {
  t: Pick<Jardin['t'], 'azar' | 'escena' | 'pieza'> & {
    formas: Pick<Jardin['t']['formas'], 'caja' | 'esfera' | 'poste'>;
  };
  bloque: Jardin['bloque'];
};

const { hypot, PI } = Math;
const madera = '#c48549',
  veta = '#855235',
  lava = '#3d3437',
  cal = '#fff5d8',
  arena = '#d8ac71';
const alto = (p: Punto3, h: number): Punto3 => [p[0], p[1] + h, p[2]];

function taller(o: Obras) {
  const { t, bloque } = o;
  const { caja } = t.formas;
  const esfera = new T.IcosahedronGeometry(0.563);
  // El azar del caserío no debe desplazar las olas ni los vehículos.
  let semilla = 361917;
  const azar = () => (semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0) / 4294967296;
  function barra(color: string, [x, y, z]: Punto3, [a, b, c]: Punto3, w: number, h: number = w) {
    const u = a - x,
      v = b - y,
      d = c - z;
    t.pieza(
      caja,
      color,
      (x + a) / 2,
      (y + b) / 2,
      (z + c) / 2,
      w,
      h,
      hypot(u, v, d) + 0.019,
      -Math.atan2(v, hypot(u, d)),
      Math.atan2(u, d),
    );
  }
  function piedra([x, y, z]: Punto3, w: number, h: number, d: number) {
    t.pieza(
      esfera,
      [lava, '#4e4442', '#39333b', '#46393a', '#59433e'][Math.floor(azar() * 5)],
      x,
      y,
      z,
      w,
      h,
      d,
      azar() * 0.451,
      azar() * PI,
      0.123,
    );
  }
  function poste(p: Punto3, h = 0.313) {
    bloque(veta, p[0], p[1] + h * 0.5, p[2], 0.053, h, 0.053);
  }
  function valla(a: Punto3, b: Punto3, h = 0.278) {
    poste(a, h);
    barra(madera, alto(a, h), alto(b, h), 0.045);
    barra(veta, alto(a, h * 0.526), alto(b, h * 0.526), 0.023);
  }
  return { bloque, t, azar, barra, piedra, poste, valla, esfera };
}
type Taller = ReturnType<typeof taller>;

function piscinas(r: Taller) {
  const { t, barra, piedra, azar, bloque } = r;
  function losa(contorno: Punto[], y: number, tono: string) {
    const forma = new T.Shape(
      contorno.map(p => {
        const [x, , z] = enMaceta(p);
        return new T.Vector2(x, -z);
      }),
    );
    const g = new T.ShapeGeometry(forma).rotateX(-PI * 0.5);
    t.pieza(g, tono, 0, enMaceta(contorno[0], y)[1], 0, 1, 1, 1);
    g.dispose();
  }
  for (const [j, p] of SOLARIUM.entries()) {
    const q = SOLARIUM[(j + 1) % SOLARIUM.length];
    const a = enMaceta(p),
      b = enMaceta(q);
    barra('#845f44', alto(a, -0.761), alto(b, -0.761), 0.239, 1.492);
    barra(arena, alto(a, 0.013), alto(b, 0.013), 0.149, 0.075);
    const d = hypot(b[0] - a[0], b[2] - a[2]),
      n = Math.ceil(d / 0.317);
    for (let i = 0; i < n; i++) {
      const u = i / n;
      piedra(
        [a[0] + (b[0] - a[0]) * u + 0.164, MAR + 0.428 + azar() * 0.309, a[2] + (b[2] - a[2]) * u - 0.236],
        0.361 + azar() * 0.611,
        0.687 + azar() * 0.574,
        0.528 + azar() * 0.623,
      );
    }
  }
  losa(SOLARIUM, 0, '#e5bf89');
  for (const [i, vaso] of CHARCOS.entries()) {
    losa(vaso, 0.028, ['#169eaf', '#268799', '#39c3ba'][i]);
    for (const [j, v] of vaso.entries()) {
      const a = enMaceta(v, 0.046),
        b = enMaceta(vaso[(j + 1) % vaso.length], 0.046);
      barra(i === 0 && j < 7 ? '#41515b' : '#f9d99b', a, b, 0.081, 0.11);
      if (j % 2 === 0) {
        const centro = [
          [-82.89, -0.641],
          [-86.439, 4.647],
          [-80.74, 5.483],
        ][i];
        const mitad = enMaceta([v[0] * 0.561 + centro[0] * 0.439, v[1] * 0.561 + centro[1] * 0.439], 0.045);
        bloque('#b4fff3', ...mitad, 0.076 + azar() * 0.227, 0.008, 0.024);
      }
    }
  }
  // Columnata negra de la punta y el pasillo de sol y sombra
  // que bordea los vasos del lado de tierra.
  const prisma = new T.CylinderGeometry(0.52, 0.56, 1, 6);
  for (let i = 0; i < 27; i++) {
    const u = i % 9,
      v = Math.floor(i / 9);
    const [x, y, z] = enMaceta([
      -90.148 - v * 0.643 + 0.236 * azar() + 0.52 * Math.abs(u - 4) * 0.337,
      -0.36 + 0.721 * u + 0.296 * v,
    ]);
    const h = 0.432 + Math.sin((u + 1) * 0.349) * (0.54 + v * 0.268) + azar() * 0.427;
    t.pieza(
      prisma,
      [lava, '#4e4143', '#665052'][i % 3],
      x,
      y + (h - 1.837) * 0.5,
      z,
      0.367,
      h + 1.837,
      0.361,
      0,
      0.139,
      0.043,
    );
  }
  prisma.dispose();
  const extremo = (x: number, z: number, y: number) => enMaceta([x, z], y);
  const a = -86.73,
    b = -77.578;
  for (const z of [8.463, 9.899]) {
    barra(veta, extremo(a, z, 0.687), extremo(b, z, 0.687), 0.107, 0.127);
    for (let i = 0; i < 5; i++) {
      const p = extremo(a + ((b - a) * i) / 4, z, -0.784);
      r.poste(p, 1.506);
    }
  }
  barra('#89725f', extremo(a - 0.42, 9.921, -0.129), extremo(b + 0.86, 9.921, -0.129), 1.081, 0.256);
  for (let i = 0; i < 29; i++) {
    const x = a - 0.21 + ((b - a + 0.42) * i) / 28;
    barra(i % 3 ? '#ae723e' : '#c1854e', extremo(x, 8.096, 0.806), extremo(x, 10.12, 0.806), 0.078, 0.101);
  }
  // Descansillo de las hamacas. Tras él el paseo gira hasta el hotel.
  barra('#ad9173', extremo(-75.21, -2.681, -0.096), extremo(-75.21, 4.63, -0.096), 1.062, 0.422);
  for (const z of [-1.22, 2.52]) {
    const p = enMaceta([-75.831, z], 0.127);
    bloque('#c48549', ...alto(p, 0.198), 0.044, 0.487, 0.044);
    t.pieza(t.formas.esfera, z > 2 ? '#ee6d35' : cal, ...alto(p, 0.487), 0.534, 0.176, 0.497);
    barra(z > 2 ? cal : '#e45b2d', extremo(-75.236, z - 0.726, 0.14), extremo(-75.236, z + 0.611, 0.14), 0.197, 0.038);
  }
  for (const [x, z] of [
    [-88.865, 2.268],
    [-83.331, 3.54],
    [-77.842, 3.38],
    [-77.84, 8.047],
  ]) {
    const p = enMaceta([x, z], 0.081);
    r.piedra(p, 0.431, 0.237, 0.416);
    t.pieza(r.esfera, '#789738', ...alto(p, 0.126), 0.33, 0.361, 0.332);
  }
  for (let i = 0; i < 3; i++) {
    const z = 4.874 + i * 0.893;
    barra(i % 2 ? cal : '#e45b2d', extremo(-76.341, z, 0.056), extremo(-75.004, z, 0.056), 0.206, 0.061);
  }
}

function palmera(r: Taller, x: number, y: number, z: number, h: number) {
  const u = h * 0.068;
  r.barra('#74503e', [x, y - 0.247, z], [x + u, y + h, z], 0.085);
  for (let i = 0; i < 11; i++) {
    const a = 2.39 * i,
      f = h * (0.324 + 0.195 * r.azar()),
      phi = i < 6 ? 0.369 : -0.228;
    r.t.pieza(
      r.esfera,
      i % 3 ? '#47763a' : '#7a9838',
      x + u + 0.38 * f * Math.sin(a),
      y + h - 0.32 * phi,
      z + 0.38 * f * Math.cos(a),
      0.146,
      0.084,
      f * 1.14,
      phi,
      a,
      0,
    );
  }
}
function pasarela(r: Taller) {
  const { barra, poste, piedra, azar, valla } = r;
  const tramo = (a: Punto3, b: Punto3, ancho = 0.588) => {
    barra(veta, alto(a, -0.076), alto(b, -0.076), ancho + 0.045, 0.119);
    barra(madera, alto(a, -0.014), alto(b, -0.014), ancho, 0.036);
  };
  for (let k = 1; k < EJE_SENDERO.length; k++) {
    const inicio = EJE_SENDERO[k - 1][0],
      fin = EJE_SENDERO[k][0];
    const n = Math.ceil((fin - inicio) * 0.527);
    for (let j = 0; j < n; j++) {
      const x = inicio + (j * (fin - inicio)) / n,
        u = inicio + ((j + 1) * (fin - inicio)) / n;
      tramo(paseo(x), paseo(u));
      barra(arena, paseo(x, -1.479), paseo(x, 1.479), 0.023, 0.014);
      for (const s of [-1, 1]) {
        const a = paseo(x, s * 1.586),
          b = paseo(u, s * 1.586);
        const hueco = s < 0 && MIRADORES.some(m => Math.abs(m.x - (x + u) / 2) < 1.893);
        if (!hueco) valla(a, b);
        poste(alto(a, -0.889), 0.893);
        const [px, , pz] = paseo(x, s * (2.643 + 0.63 * azar()));
        piedra([px, MAR + 0.693, pz], 0.586 + azar() * 0.28, 1.073 + azar() * 0.46, 0.631 + azar() * 0.279);
      }
    }
  }
  for (const m of MIRADORES) {
    const lado = (m.suelo.r[2] - m.suelo.r[0]) * 0.5;
    const a = m.borde + 0.698,
      b = m.borde - m.fondo;
    const p = (u: number, z: number) => enCamino(u, z, m.y);
    const x = m.x;
    tramo(p(x, a), p(x, b), 0.373 * lado);
    const iz = p(x - lado, b),
      de = p(x + lado, b);
    valla(iz, de);
    for (const s of [-1, 1]) {
      const u = x + lado * s,
        frente = p(u, b),
        detras = p(u, a);
      valla(frente, detras);
      poste(alto(frente, -1.517), 1.526);
      if (m.sombra) {
        poste(frente, 0.709);
        poste(detras, 0.709);
      }
    }
    if (m.sombra) barra('#72442c', alto(p(x, a), 0.742), alto(p(x, b), 0.742), 0.417 * lado, 0.067);
    else barra('#f2e7b1', alto(iz, 0.332), alto(de, 0.332), 0.099, 0.042);
  }
  const acceso = enMaceta([-74.111, 6.686]);
  const fin = paseo(-62);
  tramo(acceso, fin, 0.629);
  for (const s of [-1, 1]) {
    const a = alto(enMaceta([-74.111, 6.686 + s * 0.678]), 0.03),
      b = paseo(-62, s * 1.52);
    valla(a, b);
    poste(alto(a, -0.736), 0.842);
  }
  const origen = paseo(20),
    ermita = enCamino(49, 2.17, 0.4);
  const plaza = enCamino(36, 2.3, 0.4);
  tramo(origen, plaza, 0.922);
  tramo(plaza, ermita, 1.143);
  tramo(ermita, [HOTEL.x, MAR + 1.236, HOTEL.z + 5.293], 1.393);
  valla(enCamino(32, -0.22, 0.4), enCamino(40, -0.22, 0.4));
  const [x, y, z] = enCamino(48, 6.032, 0.4);
  r.bloque(cal, x, y + 0.086, z, 1.213, 0.886, 0.716);
  for (const [u, v, h] of [
    [43, 6.634, 1.272],
    [38, 6.324, 1.067],
    [26, 5.947, 1.389],
  ]) {
    const [x0, , z0] = enCamino(u, v, 0.4);
    palmera(r, x0, MAR + 1.316, z0, h);
  }
  // Matorral bajo entre el paseo y la carretera.
  for (let i = 0; i < 64; i++) {
    const j = -59.47 + i * 1.297;
    if (j > -34.7 && j < -31.3) continue;
    const [px, , pz] = enCamino(j, 7.23 + 2.914 * azar(), 0.4);
    const radio = 0.315 + azar() * 0.254;
    r.t.pieza(
      r.esfera,
      i % 3 ? '#607135' : '#95a445',
      px,
      MAR + 1.513,
      pz,
      radio,
      0.268 + azar() * 0.296,
      radio * 0.819,
    );
    piedra([px + 0.196, MAR + 1.342, pz + 0.106], 0.573, 0.378, 0.463);
  }
  for (const s of [-1, 1])
    r.t.pieza(r.t.formas.caja, '#c15131', x, y + 0.577, z + s * 0.196, 1.321, 0.077, 0.467, 0.378 * s);
  r.bloque(azul, x + 0.224, y + 0.177, z + 0.361, 0.23, 0.364, 0.051);
  r.bloque(cal, x - 0.447, y + 0.739, z + 0.16, 0.184, 0.546, 0.273);
  r.bloque('#e28627', x - 0.447, y + 0.798, z + 0.303, 0.107, 0.174, 0.046);
}

const azul = '#225b71';
function muelle(r: Taller) {
  const { x, z } = HOTEL;
  const { bloque, barra, poste, t } = r;
  const y = MAR + 1.481;
  for (let i = 0; i < 8; i++) {
    const h = 0.058 * (8 - i);
    bloque('#bd9c81', x, y - 0.45 + h * 0.5, z + 1.616 + i * 0.131, 0.873, h, 0.137);
    bloque('#f8dfbf', x, y - 0.448 + h, z + 1.616 + i * 0.131, 0.891, 0.012, 0.143);
  }
  for (const a of [-1, 1]) {
    const px = x + a * 0.467;
    const b: Punto3 = [px, y + 0.036, z + 1.511],
      e: Punto3 = [px, y - 0.421, z + 2.581];
    poste(b, 0.414);
    poste(e, 0.414);
    barra('#fff0d3', alto(b, 0.405), alto(e, 0.405), 0.037);
    for (let i = 0; i < 5; i++) {
      const p: Punto3 = [x + a * 0.978, y - 0.428 + 0.029 * i, z + 2.718 + i * 0.526];
      const q: Punto3 = [p[0], p[1] + 0.029, p[2] + 0.526];
      r.valla(p, q, 0.367);
      if (i === 4) poste(q, 0.361);
    }
    bloque('#514239', x + a * 0.824, y + 0.69, z + 1.324, 0.215, 0.659, 0.181);
    bloque('#f4b52f', x + a * 0.633, y + 0.757, z + 1.467, 0.121, 0.189, 0.132);
    for (let n = 0; n < 3; n++) bloque('#1f5267', x + a * 0.124, y + 0.207 + n * 0.231, z + 1.479, 0.225, 0.188, 0.014);
  }
  bloque('#b87d42', x, y + 0.506, z + 1.498, 0.031, 0.89, 0.029);
  bloque('#342b2d', x, y + 2.079, z + 1.227, 1.444, 0.386, 0.134);
  // Letras del pretil como en la visita a pie. El letrero no crea textura.
  const trazos = [
    [0, 0, 0, 4],
    [2, 0, 2, 4],
    [1, 2, 1, 2],
    [4, 0, 4, 4],
    [6, 0, 6, 4],
    [5, 4, 5, 4],
    [5, 0, 5, 0],
    [8, 4, 10, 4],
    [9, 0, 9, 3],
    [12, 0, 12, 4],
    [13, 4, 14, 4],
    [13, 2, 14, 2],
    [13, 0, 14, 0],
    [16, 0, 16, 4],
    [17, 0, 18, 0],
  ];
  for (const [a, b, c, d] of trazos)
    bloque(
      '#ffe2a0',
      x + (a + c - 18) * 0.033,
      y + 2.079 + (b + d - 4) * 0.03,
      z + 1.305,
      (c - a + 1) * 0.063,
      (d - b + 1) * 0.057,
      0.042,
    );
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const px = x + s * 1.467,
        a = z - 2.214 + i * 0.623;
      r.valla([px, y + 0.022, a], [px, y + 0.022, a + 0.623], 0.301);
    }
    const a: Punto3 = [x + s * 1.467, y + 0.022, z + 1.524],
      b: Punto3 = [x + s * 0.526, y + 0.022, z + 1.524];
    r.valla(a, b, 0.302);
    poste(b, 0.32);
    for (let i = 0; i < 3; i++)
      bloque('#786762', x + s * 1.076, y + 0.19 + i * 0.358, z - 0.647 + i * 0.297, 0.058, 0.103, 0.524);
  }
  for (let i = 0; i < 12; i++) {
    const a = z + 2.733 + i * 0.24;
    bloque(i % 3 ? '#a87d58' : '#c39369', x, y - 0.489 + i * 0.014, a, 2.142, 0.114, 0.234);
  }
  for (const x0 of [-0.831, 0.831]) {
    t.pieza(t.formas.poste, lava, x + x0, y - 0.191, z + 5.139, 0.053, 0.507, 0.053);
    bloque('#efe6c1', x + x0, y + 0.073, z + 5.139, 0.137, 0.064, 0.125);
  }
}

export function completarCosta(o: Obras) {
  const r = taller(o);
  piscinas(r);
  pasarela(r);
  muelle(r);
  r.esfera.dispose();
}
