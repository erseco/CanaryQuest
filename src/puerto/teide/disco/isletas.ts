import * as T from 'three';
import { GALERIAS, sustrato, puntoSol, ANCHO, FONDO } from '../../../sistemas/Galerias';
import { tallerDePiezas } from '../../piezas';
const { PI, cos, sin } = Math;

/** Lajas de ocho vértices con un bisel que recoge el sol entre los adoquines. */
function laja() {
  const pos: number[] = [];
  const canto = [-0.78, -0.056, 0].map((h, i) => {
    const r = [0.472, 0.497, 0.455][i];
    return Array.from({ length: 8 }, (_, n) => {
      const a = (PI / 4) * (n + 0.5),
        m = n % 2 ? 0.824 : 0.841;
      return [
        Math.sign(sin(a)) * r * (Math.abs(sin(a)) > 0.75 ? 1 : m),
        h,
        Math.sign(cos(a)) * r * (Math.abs(cos(a)) > 0.75 ? 1 : m),
      ];
    });
  });
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    pos.push(0, 0, 0, ...canto[2][i], ...canto[2][j]);
    for (let l = 0; l < 2; l++) {
      const a = canto[l],
        b = canto[l + 1];
      pos.push(...a[i], ...a[j], ...b[j], ...a[i], ...b[j], ...b[i]);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((pos.length * 2) / 3), 2));
  g.computeVertexNormals();
  return g;
}
export function isletas(sala: number) {
  const isla = new T.Group(),
    puerta = new T.Group();
  const s = GALERIAS[sala],
    base = sustrato[sala];
  const marco = new T.CylinderGeometry(0.5, 0.5, 1, 16);
  const { pieza: p, reunir, bola } = tallerDePiezas();
  const paleta = [
    ['#d29e6f', '#dcb88a', '#dda16a', '#d7ad79', '#e3b985'],
    ['#84984f', '#789049', '#a3ac5b', '#9eb25a', '#9ba255'],
    ['#ad6960', '#955361', '#af6762', '#b97961', '#966068'],
  ][sala];
  const borde = ['#835143', '#485647', '#512841'][sala],
    claro = ['#ffd499', '#c6d86e', '#e99972'][sala];
  const losa = laja();
  let semilla = 43626;
  const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  const libres = (x: number, z: number) => x < 0 || x >= ANCHO || z < 0 || z >= FONDO || base[x + z * ANCHO] === -2;
  for (const [k, l] of base.entries()) {
    if (l !== -1) continue;
    const { x, z } = puntoSol(k);
    const c = paleta[Math.floor(azar() * paleta.length)];
    p(borde, x, -0.387, z, 1.014, 0.456, 1.014);
    p(c, x, 0, z, 1, 0.41, 1, losa, 0, PI * 0.5 * (k % 4));
    for (let i = 0; i < 4; i++) {
      const d = 0.036 + azar() * 0.051;
      p(
        i % 3 ? borde : claro,
        x + (azar() - 0.5) * 0.732,
        0.001,
        z + (azar() - 0.5) * 0.715,
        d,
        0.007,
        d * 0.625,
        bola,
        0,
        i,
      );
    }
    for (const [u, v] of [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ]) {
      if (!libres(x + u, z + v)) continue;
      const a = Math.atan2(u, v);
      p(claro, x + 0.374 * u, 0.008, z + 0.374 * v, 0.812, 0.012, 0.043, undefined, 0, a);
      p('#423040', x + 0.487 * u, -0.281, z + 0.487 * v, 0.981, 0.059, 0.074, undefined, 0, a);
      for (const lado of [-1, 1]) {
        const f = (0.316 + 0.044 * azar()) * lado;
        p(
          azar() > 0.5 ? borde : claro,
          x + u * 0.48 + v * f,
          -0.382,
          z + v * 0.48 - u * f,
          0.257,
          0.293,
          0.276,
          bola,
          azar(),
          a,
          azar(),
        );
      }
      if (sala === 1) {
        for (let i = 0; i < 4; i++) {
          const f = azar() - 0.5;
          p(
            i % 2 ? '#517c42' : '#284847',
            x + u * 0.459 + v * f,
            -0.166,
            z + v * 0.459 - u * f,
            0.311,
            0.416 * azar() + 0.249,
            0.217,
            bola,
            0,
            a,
            i * 0.062,
          );
        }
      }
    }
  }
  losa.dispose();
  // Al principio, de los puentes solo se ven las esquinas de bronce
  // que asoman del agua. Las ranuras recorren el sentido de avance.
  const tramos = s.campanas.map(() => new T.Group());
  for (const [i, l] of base.entries()) {
    if (l < 0) continue;
    const { x, z } = puntoSol(i);
    for (const u of [-1, 1])
      for (const v of [-1, 1]) {
        p('#543444', x + u * 0.432, -0.451, z + v * 0.432, 0.111, 0.387, 0.124, marco);
        p('#ffbf57', x + u * 0.432, -0.248, z + v * 0.432, 0.134, 0.069, 0.154, marco);
      }
  }
  reunir(isla, false);
  const claros = ['#f5ac49', '#8ed8de', '#ff944e'];
  for (const [j, g] of tramos.entries()) {
    for (const [i, l] of base.entries()) {
      if (l !== j) continue;
      const { x, z } = puntoSol(i);
      const horizontal = base[i + 1] === l || base[i - 1] === l;
      p('#65343a', x, -0.252, z, 0.995, 0.36, 0.995);
      for (let k = -2; k <= 2; k++) {
        const u = horizontal ? k * 0.199 : 0,
          v = horizontal ? 0 : k * 0.199;
        p(k % 2 ? '#ba6c39' : '#d1914d', x + u, -0.061, z + v, horizontal ? 0.188 : 0.986, 0.122, horizontal ? 0.986 : 0.188);
      }
      for (const lado of [-1, 1]) {
        const u = horizontal ? 0 : lado * 0.379,
          v = horizontal ? lado * 0.379 : 0;
        p(claros[sala], x + u, 0.013, z + v, horizontal ? 0.983 : 0.05, 0.031, horizontal ? 0.05 : 0.983);
        for (const q of [-1, 1]) p('#6f3830', x + u + q * v * 0.81, 0.029, z + v + q * u * 0.81, 0.078, 0.045, 0.078, marco);
      }
    }
    reunir(g, false);
    isla.add(g);
  }

  const { x, z } = s.salida,
    v = z - 0.496;
  const oro = '#ffbd57',
    azul = '#294462';
  p('#45334a', x, 0.004, v, 1.914, 0.13, 0.348);
  for (const lado of [-1, 1]) {
    const u = x + lado * 0.784;
    p('#48283d', u, 0.725, v, 0.362, 1.732, 0.422);
    for (let i = 0; i < 5; i++) {
      p(i % 2 ? azul : '#436775', u, 0.191 + 0.296 * i, v, 0.373, 0.265, 0.47);
    }
    for (const y of [0.167, 1.412]) p(oro, u, y, v, 0.403, 0.068, 0.51);
    p('#e79844', u - 0.137 * lado, 0.801, v + 0.249, 0.058, 1.114, 0.061);
    p('#894438', x + lado * 0.416, 1.697, v, 0.962, 0.324, 0.471, undefined, 0, 0, -0.382 * lado);
    p(oro, x + lado * 0.394, 1.851, v, 0.97, 0.094, 0.561, undefined, 0, 0, -0.382 * lado);
  }
  p(azul, x, 1.872, v, 0.484, 0.544, 0.53, undefined, 0, 0, PI / 4);
  p(oro, x, 1.898, v + 0.262, 0.326, 0.086, 0.326, marco, PI / 2);
  p('#ffed9a', x, 1.898, v + 0.314, 0.159, 0.058, 0.159, marco, PI / 2);
  reunir(isla, false);
  for (let i = -2; i <= 2; i++) {
    p(i % 2 ? '#773e37' : '#934940', 0.249 * i, 0.813, 0, 0.235, 1.616 - 0.041 * Math.abs(i), 0.162);
    if (Math.abs(i) < 2) p('#361d3c', i * 0.308, 0.839, 0.147, 0.289, 0.067, 0.289, marco, PI / 2);
  }
  for (const h of [0.26, 1.31]) p('#563044', 0, h, 0.097, 1.222, 0.139, 0.109);
  reunir(puerta, false);
  puerta.position.set(x, 0, v);
  const remaches = tramos.map((_, i) => {
    const m = new T.Mesh(marco, new T.MeshBasicMaterial({ color: '#fff285' }));
    m.position.set((i - 1) * 0.308, 0.839, 0.198);
    m.rotation.x = PI / 2;
    m.scale.set(0.213, 0.049, 0.213);
    puerta.add(m);
    return m;
  });
  isla.add(puerta);
  const portal = new T.Mesh(
    new T.RingGeometry(0.373, 0.518, 28).rotateX(-PI / 2),
    new T.MeshBasicMaterial({ color: '#fff49a' }),
  );
  portal.position.set(x, 0.039, z);
  isla.add(portal);
  return { isla, puerta, tramos, portal, remaches };
}
