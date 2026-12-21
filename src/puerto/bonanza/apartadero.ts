import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { cantera, negro, lava, type Punto, type Cantera } from '../timijiraque/cantera';
import { BONANZA as B, PASEO_BONANZA as L } from '../../data/dialogos';
import { cota, orilla, ancho, orientacion } from '../sitios/bonanza-plano';
const { cos, sin, PI, min, max } = Math;
export const resalto = (s: number) => 0.214 * sin(0.73 * s) + 0.17 * cos(1.195 * s);
export const guijarros = (s: number) => 7.124 + resalto(s);
export function pie(s: number, d: number, h = 0): Punto {
  const { x, z } = orilla(s, d);
  return [x, cota(x, z) + h, z];
}
const cal = '#ffefcf',
  rojo = '#df4734';
const bolos = ['#43404a', '#49454f', '#453945', '#6e605f', '#3a3642', '#37363f', '#685851'];
export function paseo(o: Obras, c: Cantera) {
  const {
    pieza,
    formas: { poste, caja },
    azar,
  } = o.t;
  // Solo el pequeño tramo que se mira de cerca necesita cantos
  // redondeados y reflejo húmedo. Una geometría compartida para todos.
  const cantos = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 1),
    new T.MeshStandardMaterial({ roughness: 0.43 }),
    420,
  );
  const aux = new T.Object3D();
  let cantidad = 0;
  function faja(s: number, u: number, a: number, b: number, color: string, h = 0, v = a, w = b) {
    c.cara(color, pie(s, a, h), pie(s, b, h), pie(u, w, h), pie(u, v, h));
  }
  const angulo = (s: number) => orientacion(s) + PI;
  const arena = ['#b28966', '#b68d69', '#b99271', '#bc906e'];
  const acera = ['#c49d75', '#bf966f', '#c8986b', '#c19b75'];
  for (let i = 0; i < 134; i++) {
    const s = i * 0.562,
      u = s + 0.562,
      d = ancho(s),
      e = ancho(u);
    // El portal tiene una sola boca. La segunda banda comienza en la curva.
    const carril = (s: number) => -7.564 - min(1, s / 13) * 2.141;
    faja(s, u, carril(s), -1.947, '#55525a', -0.012, carril(u), -1.947);
    faja(s, u, -1.936, 0.121, c.elige(arena));
    faja(s, u, -2.085, -1.892, '#c7ab8c');
    faja(s, u, 0.121, d + 0.205, c.elige(acera), 0, 0.121, e + 0.205);
    faja(s, u, d + 0.205, d + 0.46, '#96765e', 0, e + 0.205, e + 0.46);
    faja(s, u, -2.54, -2.402, cal, 0.009);
    faja(s, u, carril(s) + 0.218, carril(s) + 0.351, cal, 0.01, carril(u) + 0.218, carril(u) + 0.351);
    if (s > 9 && i % 7 < 3) faja(s, u, -5.921, -5.772, cal, 0.013);
    for (let k = 0; k < 8; k++) {
      const n = -1.829 + azar() * (d + 2.013),
        p = pie(s + azar() * 0.495, n, 0.004);
      const r = 0.021 + azar() * 0.087;
      c.cara(
        k % 2 ? '#e1ba91' : '#987455',
        p,
        [p[0] + r, p[1] + 0.004, p[2] + 0.086],
        [p[0] + 0.018, p[1] + 0.002, p[2] + r * 0.35],
      );
    }
    const punto = (s: number, m: number, y: number): Punto => {
      const { x, z } = orilla(s, m);
      return [x, y, z];
    };
    const playa = (a: number) => 1.517 * max(0, min(1, (a - 15) / 7, (38 - a) / 7));
    const f = guijarros(s),
      g = guijarros(u);
    const corte = (s: number, d: number): Punto => {
      const r = ancho(s) + 0.46;
      const a = pie(s, r);
      const fondo = guijarros(s) - playa(s);
      return punto(
        s,
        d,
        d > fondo ? -0.381 - 0.264 * (d - fondo) : a[1] + (-0.381 - a[1]) * min(1, max(0, (d - r) / (fondo - r))),
      );
    };
    const banco = (t: number, d: number, j: number) => corte(t, d - playa(t) + 0.38 * j);
    const talud = (s: number, f: number, j: number) =>
      corte(s, ancho(s) + 0.46 + ((f - playa(s) - ancho(s) - 0.46) * j) / 4);
    for (let n = 0; n < 4; n++) {
      c.cara(c.elige(negro), talud(s, f, n), talud(s, f, n + 1), talud(u, g, n + 1), talud(u, g, n));
    }
    for (let n = 0; n < 6; n++) {
      c.cara(c.elige(lava), banco(s, f, n), banco(s, f, n + 1), banco(u, g, n + 1), banco(u, g, n));
    }
    for (let j = 0; j < 6; j++) {
      const y = s + azar() * 0.563,
        q = ancho(y) + 0.441;
      const d = q + ((j + azar()) * (guijarros(y) - q + 0.452)) / 6;
      const [x, h, z] = corte(y, d),
        r = 0.193 + azar() * (j === 5 ? 0.266 : 0.485);
      const v = d > guijarros(y) - 0.859;
      if (d > guijarros(y) - playa(y) - 0.121 && s > 20 && s < 33) continue;
      c.roca(
        x,
        h - (d > guijarros(y) ? 0.438 : 0.061),
        z,
        r,
        (v ? 0.512 : 0.745) * r,
        r * 0.843,
        v ? bolos : negro,
        azar() * PI,
        5,
      );
    }
    if (i % 4 === 0 && (s < 18.5 || s > 20.92)) {
      const p = pie(s, d + 0.197, 0.11);
      pieza(poste, '#716052', ...p, 0.194, 0.515, 0.19);
      pieza(poste, '#e1ddc2', ...pie(s, d + 0.197, 0.397), 0.169, 0.259, 0.175);
      pieza(poste, s < 17 ? '#3a8b7b' : rojo, ...pie(s, d + 0.197, 0.496), 0.174, 0.118, 0.176);
    }
    if (s > 20.48 && s < 32.9) {
      for (let j = 0; j < 17; j++) {
        const s0 = s + (j % 2) * 0.266 + azar() * 0.251;
        const d = guijarros(s0) - 1.793 + (Math.floor(j / 2) + azar()) * 0.293;
        const { x, z } = orilla(s0, d);
        const r = 0.089 + azar() * 0.167;
        aux.position.set(x, -0.354 - 0.263 * (d - guijarros(s0) + 1.397), z);
        aux.scale.set(r, r * 0.713, r * (0.735 + azar() * 0.473));
        aux.rotation.set(azar() * 0.42, azar() * PI, (azar() - 0.5) * 0.49);
        aux.updateMatrix();
        cantos.setColorAt(cantidad, new T.Color(c.elige(bolos)).multiplyScalar(0.77 + azar() * 0.674));
        cantos.setMatrixAt(cantidad++, aux.matrix);
      }
    }
    if (i % 9 === 1) {
      for (const r of [0, 0.715, 1.412]) {
        const v = pie(s + r, -1.787, 0.678),
          w = pie(s + r + 0.712, -1.787, 0.678);
        o.barra(r === 0.715 ? rojo : cal, v, w, 0.086);
        if (r !== 0.715) {
          const a = r === 0 ? s : s + r + 0.712;
          o.barra(cal, pie(a, -1.787), pie(a, -1.787, 0.677), 0.086);
        }
      }
    }
  }
  cantos.count = cantidad;
  cantos.receiveShadow = true;
  o.t.escena.add(o.marcar(B.callaos.nombre, cantos));
  for (const s of [10.814, 16.279, 27.608, 31.392, 35.42, 45.647, 52.74]) {
    const tipo =
      s < 25 ? B.arco : s < 29 ? B.callaos : s < 33 ? B.dique : s < 41 ? B.charran : s < 47 ? B.ventana : B.bahia;
    const d = ancho(s) + 0.128,
      a = angulo(s);
    pieza(poste, '#554342', ...pie(s, d, 0.571), 0.097, 1.122, 0.096);
    const l = o.tocar(tipo.nombre, '#316666', ...pie(s, d, 1.067), 1.498, 0.398, 0.118);
    l.rotation.set(0, a, 0);
    o.rotulo(tipo.nombre, tipo.nombre, ...pie(s, d - 0.063, 1.084), 1.381, 0.238, cal, '#316666', a);
  }
  for (const s of [14.77, 39.717, 50.866]) {
    const d = ancho(s) + 0.16;
    for (const a of [-0.61, 0.61]) {
      const [x, y, z] = pie(s + a, d, 0.229);
      o.bloque('#665457', x, y, z, 0.246, 0.521, 0.391);
    }
    for (let j = 0; j < 4; j++)
      pieza(
        caja,
        j === 2 ? '#7c4835' : '#a2633d',
        ...pie(s, d - 0.232 + j * 0.143, 0.495),
        1.832,
        0.092,
        0.116,
        0,
        angulo(s),
      );
  }
  const carril = pie(54.419, -1.716, 2.38);
  pieza(poste, '#646360', ...pie(54.419, -1.716, 1.27), 0.108, 2.541, 0.108);
  o.rotulo(B.bahia.nombre, L.sur, ...carril, 2.31, 0.704, cal, '#326c58', orientacion(54.419) + PI / 2);
}

export function irama(o: Obras, c: Cantera) {
  const { azar } = o.t;
  function mata(can: Cantera, s: number, d: number, escala: number, grande: boolean) {
    const [x, y, z] = pie(s, d, d > 0 ? -0.174 : -0.016);
    const rama = grande ? 15 : 6;
    for (let i = 0; i < rama; i++) {
      const a = i * 2.399,
        r = (0.161 + 0.367 * azar()) * escala,
        h = (0.534 + azar() * 0.314) * escala - 0.434 * r,
        u = x + r * cos(a),
        v = z + r * sin(a);
      can.roca(
        u,
        y + h * 0.68,
        v,
        0.263 * escala,
        h * 0.466,
        0.247 * escala,
        ['#708261', '#9a9f6b', '#738779', '#83906e'],
        a,
        5,
      );
      if (!grande) continue;
      o.barra('#756154', [x, y, z], [u, y + h, v], 0.035);
      const punta = y + h + 0.143;
      for (let j = 0; j < 14; j++) {
        const b = j * 2.469 + i,
          f = 0.343 + 0.41 * azar(),
          p = punta - (j / 14) * 0.442;
        const dx = cos(b) * 0.145,
          dz = sin(b) * 0.145;
        const pie: Punto = [u, p, v],
          l: Punto = [u + 0.5 * dx + 0.033 * sin(b), p + 0.088, v + 0.5 * dz - 0.033 * cos(b)],
          q: Punto = [u + dx, p + f * 0.245, v + dz],
          r: Punto = [u + 0.5 * dx - 0.033 * sin(b), p + 0.088, v + 0.5 * dz + 0.033 * cos(b)];
        can.cara(j % 2 ? '#c9ceb1' : '#9db3a3', pie, l, q);
        can.cara(j % 2 ? '#adb799' : '#dfdcc3', pie, r, q);
      }
      if (i % 3 !== 0) {
        o.barra('#85955f', [u, y + h - 0.109, v], [u, punta + 0.168, v], 0.016);
        for (let j = 0; j < 5; j++)
          can.roca(
            u + 0.046 * cos(j * 1.257),
            punta + 0.167 + 0.053 * azar(),
            v + 0.046 * sin(j * 1.257),
            0.045,
            0.044,
            0.043,
            ['#ffcc2b', '#ffa727', '#ffdc5a'],
            a,
            5,
          );
      }
    }
  }
  const detalle = cantera(o);
  mata(detalle, 19.732, 2.485, 1.14, true);
  detalle.cerrar(B.salado.nombre);
  for (const s of [1.681, 6.73, 11.816, 18.42, 20.857, 24.49, 28.621, 32.35, 39.844, 44.259, 48.356, 52.651, 54.24]) {
    mata(c, s, ancho(s) + 0.566, 0.579 + 0.681 * azar(), false);
  }
}
