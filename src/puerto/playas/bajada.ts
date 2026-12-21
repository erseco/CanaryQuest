import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { type Cantera, negro, lava, type Punto } from '../timijiraque/cantera';
import { PLAYAS as B, PASEO_PLAYAS as R } from '../../data/dialogos';
import { ALTO, ARRIBA, ABAJO, GIRO, GRADAS, PELDANOS, RAMPA, cotaTramo, via } from '../sitios/playas-plano';
const { min, cos, sin, ceil, PI, hypot } = Math;
const { lerp } = T.MathUtils;
const azul = '#1765a6',
  azulSombra = '#173766',
  cal = '#fff5da';
export function bajada(o: Obras, c: Cantera) {
  const {
    bloque,
    barra,
    tocar,
    rotulo,
    t: {
      azar,
      pieza,
      formas: { poste, caja },
    },
  } = o;
  const { cara, muro, tramo } = c;
  // El pasamano se apoya en el mortero, no en la piedra que sobresale.
  function verja(x: number, z: number, X: number, Z: number, h: number, H = h) {
    const num = ceil(hypot(X - x, Z - z) / 1.844);
    for (const a of [0.398, 0.85]) barra(azul, [x, h + a, z], [X, H + a, Z], a > 0.5 ? 0.088 : 0.051);
    for (let i = 0; i <= num; i++) {
      const k = i / num,
        a = lerp(x, X, k),
        b = lerp(z, Z, k),
        u = lerp(h, H, k);
      pieza(poste, azul, a, u + 0.405, b, 0.083, 0.891, 0.083);
      pieza(poste, azulSombra, a, u + 0.076, b, 0.148, 0.156, 0.148);
    }
  }
  function borde(x: number, z: number, X: number, Z: number, h: number, H = h) {
    tramo(x, z, X, Z, h + 0.156, H + 0.156, 0.266, '#baa684', 0.28);
    verja(x, z, X, Z, h + 0.156, H + 0.156);
  }
  for (const escalera of [true, false]) {
    const [a, b] = escalera ? GRADAS : RAMPA;
    const cx = b + 1.546;
    // Los tramos enfrentados comparten rellano. Las botas interpolan
    // entre huellas para que la cámara no cabecee con cada escalón.
    for (const arriba of [true, false]) {
      const z = arriba ? ARRIBA : ABAJO;
      const h = (x: number) => cotaTramo(x, escalera, arriba);
      const n = escalera ? PELDANOS : 23;
      tramo(
        a,
        z,
        b,
        z,
        h(a) - (escalera ? 0.111 : 0.032),
        h(b) - (escalera ? 0.111 : 0.032),
        3.147,
        '#71666a',
        (arriba ? ALTO : GIRO) - 0.193,
      );
      for (let j = 0; j < n; j++) {
        const x = lerp(a, b, j / n),
          X = lerp(a, b, (j + 1) / n),
          m = h((x + X) / 2);
        const y = escalera ? m : h(x),
          Y = escalera ? m : h(X);
        tramo(
          x + 0.006,
          z,
          X - 0.006,
          z,
          y,
          Y,
          3.124,
          c.elige(['#c5ad8b', '#dac29d', '#cfb794', '#ceb58b']),
          escalera ? 0.237 : 0.064,
        );
        if (escalera)
          tramo(
            x + 0.018,
            z,
            x + 0.075,
            z,
            y + 0.007,
            y + 0.007,
            2.964,
            j === 0 || j === n - 1 ? '#eeb34c' : '#eedabd',
            0,
          );
        else
          for (const s of [-1, 1])
            tramo(x, z + s * 1.221, X, z + s * 1.221, y + 0.007, Y + 0.007, 0.127, '#f1e4c9', 0);
      }
      for (const s of [-1, 1]) {
        const v = z + s * 1.467;
        if ((s === 1) === arriba) {
          muro(a, v, b, v, h(a) + 0.21, GIRO + 0.21, 0.174, 0.196, 0.262, lava, '#ab9b88');
          verja(a, v, b, v, h(a) + 0.21, GIRO + 0.21);
        } else if (!arriba || escalera) borde(a, v, b, v, h(a), GIRO);
      }
    }
    tramo(cx, ARRIBA - 1.566, cx, ABAJO + 1.575, GIRO, GIRO, 3.092, '#c7ae8c', GIRO - 0.17);
    for (let j = 0; j < 9; j++)
      tramo(
        b,
        ARRIBA - 1.11 + j * 1.06,
        b + 3.09,
        ARRIBA - 1.11 + j * 1.06,
        GIRO + 0.005,
        GIRO + 0.005,
        0.022,
        '#a89175',
        0,
      );
    muro(b + 3.055, ARRIBA - 1.55, b + 3.055, ABAJO + 1.55, GIRO + 0.205, GIRO + 0.205, 0.12, 0.12, 0.315, negro);
    verja(b + 3.055, ARRIBA - 1.501, b + 3.055, ABAJO + 1.487, GIRO + 0.205);
    borde(b, ABAJO + 1.467, b + 3.042, ABAJO + 1.467, GIRO);
    borde(b, ARRIBA - 1.467, b + 3.042, ARRIBA - 1.467, GIRO);
    borde(b, ARRIBA + 1.467, b, ABAJO - 1.467, GIRO);
    if (escalera) {
      const p = B.escalera.nombre;
      tocar(p, azulSombra, -23.36, GIRO + 0.786, -4.05, 1.951, 0.528, 0.128);
      rotulo(p, R.cartel, -23.36, GIRO + 0.786, -3.982, 1.846, 0.426, cal, azulSombra);
      muro(-30, -10.378, -30, -6.84, ALTO + 0.197, ALTO + 0.197, 0.11, 0.11, 0.353, negro);
    } else {
      const p = B.curva.nombre;
      tocar(p, azulSombra, 25.565, GIRO + 0.756, -7.989, 0.144, 0.497, 2.191);
      rotulo(p, R.curva, 25.488, GIRO + 0.756, -7.989, 2.052, 0.423, cal, azulSombra, -PI * 0.5);
    }
  }
  // Tablero del aparcamiento y el muro de sostenimiento.
  tramo(-34.893, -17.895, 3, -17.895, ALTO - 0.081, ALTO - 0.081, 9.369, '#575258', 0.438);
  tramo(-34.899, -14.467, -21.664, -14.467, ALTO, ALTO, 2.658, '#b3a28f', 0.414);
  for (const [a, b] of [
    [-34.907, -30],
    [-21.752, 3],
  ]) {
    tramo(a, ARRIBA, b, ARRIBA, ALTO - 0.011, ALTO - 0.011, 3.137, '#a39585', 0.346);
    for (let i = 0; i < ceil((b - a) / 0.765); i++) {
      const x = a + i * 0.765;
      tramo(
        x + 0.009,
        ARRIBA,
        min(x + 0.757, b),
        ARRIBA,
        ALTO,
        ALTO,
        3.109,
        c.elige(['#c9b194', '#ccb497', '#c8ae8d']),
        0.044,
      );
    }
    muro(a, -10.226, b, -10.226, ALTO + 0.239, ALTO + 0.239, 0.109, 0.109, 0.338, negro, '#f4e3bf');
    verja(a, -10.226, b, -10.226, ALTO + 0.239);
  }
  tramo(-34.871, -14.449, -30, -14.449, ALTO - 0.011, ALTO - 0.011, 2.68, '#b8a489', 0.178);
  muro(-30, -13.402, -21.618, -13.402, ALTO + 0.115, ALTO + 0.115, 0.157, 0.157, 0.326, negro);
  verja(-30, -13.402, -21.618, -13.402, ALTO + 0.115);
  muro(-21.692, -13.402, -21.692, -10.232, ALTO + 0.203, ALTO + 0.203, 0.118, 0.118, 0.454, negro);
  verja(-21.692, -13.402, -21.692, -10.232, ALTO + 0.203);
  muro(3, -13.411, 25.952, -13.411, ALTO + 0.242, ALTO + 0.242, 1.818, 1.818, 0.391, negro);
  muro(25.916, -13.417, 25.916, -8.184, ALTO + 0.257, ALTO + 0.257, 1.423, 0.074, 0.344, negro);
  verja(3, -13.411, 25.952, -13.411, ALTO + 0.242);
  tramo(3, -16.344, 25.952, -16.344, ALTO - 0.095, ALTO - 0.095, 5.975, '#8a795f', 0.312);
  // La carretera se aleja del acantilado en la curva.
  for (let x = -114; x < 110; x += 2) {
    const pt = (a: number, s: number, y: number): Punto => [a, ALTO + y, via(a) + s];
    for (const [a, b, y, color] of [
      [-3.43, 3.43, -0.071, '#676065'],
      [-4.341, -3.43, -0.081, '#96816c'],
      [3.43, 4.421, -0.083, '#93785d'],
    ] as const)
      cara(color, pt(x, b, y), pt(x + 2, b, y), pt(x + 2, a, y), pt(x, a, y));
    if (x % 4 === 0)
      cara(cal, pt(x, 3.22, -0.052), pt(x + 1.487, 3.22, -0.052), pt(x + 1.487, 3.137, -0.052), pt(x, 3.137, -0.052));
  }
  // Marcas de batería y plaza reservada junto a la bajada.
  for (let i = 0; i < 7; i++) {
    const x = -19.41 + i * 2.731;
    bloque(cal, x, ALTO - 0.068, -16.168, 0.068, 0.011, 5.846);
  }
  bloque('#266ca3', -4.407, ALTO - 0.071, -15.733, 2.617, 0.014, 4.641);
  const X = -4.515,
    Z = -15.419;
  for (let j = 0; j < 11; j++) {
    const a = j * 0.415 + 1.461;
    pieza(caja, cal, X + 0.49 * cos(a), ALTO - 0.047, Z + 0.49 * sin(a), 0.141, 0.012, 0.246, 0, -a);
  }
  pieza(poste, cal, X + 0.401, ALTO - 0.041, Z - 0.823, 0.377, 0.013, 0.377);
  pieza(caja, cal, X + 0.297, ALTO - 0.049, Z - 0.284, 0.143, 0.014, 0.714, 0, -0.238);
  bloque(cal, X + 0.621, ALTO - 0.05, Z + 0.028, 0.916, 0.014, 0.133);
  pieza(caja, cal, X + 1.037, ALTO - 0.049, Z + 0.214, 0.142, 0.014, 0.506, 0, 0.341);
  for (const x of [-21.463, 0.132]) {
    const w = x < 0 ? 1.664 : 5.881;
    tramo(x - w * 0.5, -14.468, x + w * 0.5, -14.468, ALTO, ALTO, 2.588, '#bbb09b', 0.147);
  }
  for (let i = 0; i < 9; i++)
    pieza(caja, cal, -2.268 + i * 0.562, ALTO + 0.012, -14.518, 0.14, 0.012, 1.951, 0, 0.336);
  for (const [i, tinte] of ['#e38d36', '#438675', '#4478ae', '#dca938', '#79604c', '#a0a5a5'].entries()) {
    const x = -34.432 + (i % 3) * 0.95,
      z = -18.821 + Math.floor(i / 3) * 1.138;
    bloque('#48484a', x, ALTO + 0.539, z, 0.797, 1.158, 0.822);
    bloque(tinte, x, ALTO + 1.174, z, 0.858, 0.174, 0.886);
    bloque('#ede6d9', x, ALTO + 0.714, z + 0.415, 0.357, 0.351, 0.023);
    bloque(tinte, x, ALTO + 0.776, z + 0.43, 0.262, 0.074, 0.011);
  }
  for (let i = 0; i < 45; i++) {
    const x = azar() * 17.4 - 20,
      z = azar() * 4.941 - 18.381;
    bloque('#534d51', x, ALTO - 0.072, z, 0.018 + azar() * 0.084, 0.008, 0.024 + azar() * 0.081);
  }
  coches(o);
  cartel(o);
}

function coches(o: Obras) {
  const {
    bloque,
    t: {
      pieza,
      formas: { poste, caja },
    },
  } = o;
  const h = ALTO - 0.059;
  for (const [x, z, furgon, pintura] of [
    [-15.31, -16.286, true, '#315571'],
    [-9.897, -16.09, false, '#e58537'],
  ] as const) {
    const gris = '#b6beba',
      goma = '#373139',
      vidrio = '#245369',
      techo = furgon ? 2.16 : 1.689;
    bloque(goma, x, h + 0.334, z, 1.569, 0.242, 3.892);
    bloque(pintura, x, h + 0.761, z, 1.943, 0.769, 4.216);
    bloque(vidrio, x, h + 1.178, z - 0.175, 1.811, 0.639, 3.182);
    bloque(furgon ? '#fbf5dc' : pintura, x, h + techo - 0.164, z - 0.147, 1.831, 0.341, 3.244);
    if (furgon) {
      bloque('#e1d5bc', x, h + 1.608, z - 0.191, 1.794, 0.449, 3.173);
      bloque('#395369', x, h + 1.245, z - 1.785, 1.667, 0.74, 0.032);
    } else {
      bloque(pintura, x, h + 1.118, z + 1.699, 1.893, 0.134, 0.905);
      pieza(caja, vidrio, x, h + 1.358, z + 1.507, 1.799, 0.142, 0.64, 0.634);
    }
    for (const s of [-1, 1]) {
      for (const a of [-1, 1]) {
        const v = z + a * 1.229;
        pieza(poste, goma, x + s * 0.949, h + 0.369, v, 0.739, 0.168, 0.739, 0, 0, PI / 2);
        pieza(poste, gris, x + s * 1.048, h + 0.369, v, 0.412, 0.048, 0.412, 0, 0, PI / 2);
        bloque(pintura, x + 0.902 * s, h + 1.344, z - 0.152 + a * 1.507, 0.089, 0.549, 0.126);
        bloque(a > 0 ? cal : '#db483e', x + s * 0.736, h + 0.883, z + a * 2.114, 0.35, 0.231, 0.067);
      }
      bloque(gris, x, h + 0.495, z + s * 2.124, 1.972, 0.154, 0.103);
      bloque(goma, x, h + 0.811, z + s * 2.118, 0.864, 0.246, 0.027);
      bloque(pintura, x + 0.902 * s, h + 1.311, z + 0.176, 0.069, 0.612, 0.11);
      bloque(goma, x + s * 1.023, h + 1.116, z + 1.127, 0.254, 0.175, 0.203);
      bloque(gris, x + s * 0.977, h + 1.012, z + 0.329, 0.053, 0.064, 0.26);
    }
  }
}
function cartel(o: Obras) {
  const x = -1.333,
    y = ALTO + 1.585,
    z = -10.129,
    p = B.panel.nombre;
  for (const l of [-1, 1]) {
    o.bloque('#a66a3c', x + l * 1.088, y - 0.544, z, 0.147, 2.073, 0.164);
    o.bloque('#d99c57', x + l * 1.088, y + 0.514, z, 0.197, 0.107, 0.232);
  }
  o.tocar(p, '#693b2a', x, y, z, 2.288, 1.466, 0.154);
  o.bloque('#a36739', x, y + 0.784, z, 2.49, 0.128, 0.401);
  o.rotulo(p, R.nombre, x, y + 0.418, z + 0.081, 2.165, 0.448, cal, azulSombra);
  o.rotulo(p, R.cartel, x, y + 0.021, z - 0.082, 2.143, 0.632, cal, azulSombra, PI);
  const canvas = document.createElement('canvas');
  canvas.width = 500;
  canvas.height = 189;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffe1a9';
  ctx.fillRect(0, 0, 500, 189);
  ctx.fillStyle = '#34adb2';
  ctx.fillRect(0, 151, 500, 38);
  ctx.fillStyle = '#937760';
  ctx.fillRect(45, 0, 384, 21);
  ctx.fillRect(122, 42, 235, 37);
  ctx.fillStyle = '#46383d';
  ctx.fillRect(246, 108, 19, 75);
  ctx.strokeStyle = '#195391';
  ctx.lineWidth = 7;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(98, 18);
  ctx.lineTo(458, 18);
  ctx.lineTo(458, 72);
  ctx.lineTo(367, 103);
  ctx.lineTo(255, 103);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = '#195391';
    ctx.fillRect(42 + i * 6, 99 - i * 11, 21, 6);
  }
  ctx.fillStyle = '#d7482d';
  ctx.beginPath();
  ctx.arc(271, 20, 16, 0, 2 * PI);
  ctx.fill();
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const plano = new T.Mesh(new T.PlaneGeometry(2.16, 0.831), new T.MeshStandardMaterial({ map, roughness: 0.963 }));
  plano.position.set(x, y - 0.251, z + 0.087);
  o.t.escena.add(o.marcar(p, plano));
}
