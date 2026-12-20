import * as T from 'three';
import { concha } from './conchas';
import type { Taller } from '../maqueta';
import { NIVEL_MAR } from '../oleaje';

type Punto = [number, number, number];
const { sin, cos, PI, max } = Math;
const { lerp } = T.MathUtils;
// Recreación del corte de La Caleta visto desde el paseo.
// La escala de los estratos finos se amplía para distinguirlos desde la pasarela.
export function cantil(t: Taller) {
  let semilla = 5319;
  const azar = () => (semilla = (16807 * semilla) % 2147483647) / 2147483647;
  const v: number[] = [],
    c: number[] = [],
    tono = new T.Color();
  function cara(color: string, luz: number, ...p: Punto[]) {
    tono.set(color).multiplyScalar(luz);
    for (const a of p) {
      v.push(...a);
      c.push(tono.r, tono.g, tono.b);
    }
  }
  function banda(a: Punto[], b: Punto[], color: string, luz: number, cerrar = false) {
    const n = a.length;
    for (let i = 0; i < n - Number(!cerrar); i++) {
      const j = (i + 1) % n;
      cara(color, luz * (0.876 + 0.252 * azar()), a[i], b[i], b[j], b[j], a[j], a[i]);
    }
  }
  const elegir = (colores: string[]) => colores[Math.floor(azar() * colores.length)];
  const basalto = ['#504b56', '#433f4d', '#544e53', '#403e48', '#554f58', '#716460'];
  const humedo = ['#252633', '#292936', '#37323b', '#322d32'];
  const claro = ['#e2c89d', '#ebd2b5', '#d59872', '#edd59e', '#9f785c'];
  const verdin = ['#625943', '#63553f', '#605136', '#938551', '#887043'];
  const duro = ['#4b4352', '#575465', '#625968', '#635861', '#3d3746'];
  function roca(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    d: number,
    color: string,
    n = 5,
    detalle = false,
    giro = 0,
  ) {
    const f = azar() * 6.28,
      ca = cos(giro),
      sa = sin(giro);
    const ang = Array.from({ length: n }, (_, i) => f + (2 * PI * (i + azar() * 0.19)) / n);
    const seccion = (a: number, l: number) =>
      ang.map((b): Punto => {
        const dx = cos(b) * r * l * (0.872 + 0.179 * azar()),
          dy = h * (a + 0.232 * l * (azar() - 0.5));
        return [x + dx * ca - dy * sa, y + dx * sa + dy * ca, z + sin(b) * l * d * (0.93 + 0.126 * azar())];
      });
    const a = seccion(-0.88, 0.557),
      b = seccion(-0.028, 1),
      e = seccion(0.779, 0.629);
    if (!detalle && r < 0.263) {
      // Dos abanicos bastan para la grava. Conservar la secuencia de
      // tonos y tamaños para que los bloques mayores sigan en su sitio.
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        cara(color, 0.416 + 0.23 * azar(), b[i], b[j], [x, y - h, z - d * 0.133]);
        cara(color, 1 + 0.287 * azar(), b[i], [x - r * 0.093, y + h * 0.953, z + d * 0.084], b[j]);
      }
      return;
    }
    if (detalle) {
      const l = seccion(-0.529, 0.846),
        q = seccion(0.426, 0.914);
      banda(a, l, color, 0.395, true);
      banda(l, b, color, 0.62, true);
      banda(b, q, color, 1.04, true);
      banda(q, e, color, 1.218, true);
    } else {
      banda(a, b, color, 0.65, true);
      banda(b, e, color, 1.069, true);
    }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      cara(color, 1.228, e[i], [x - r * 0.1, y + h * 0.987, z + d * 0.095], e[j]);
      if (detalle) cara(color, 0.367, a[j], [x, y - h, z], a[i]);
    }
  }
  const frente = (x: number) => 20.634 - 0.085 * (x + 14) + 0.258 * sin(x * 1.387) + 0.132 * cos(x * 2.761);
  const nivel = (x: number) => 0.069 * sin(x * 1.272) + 0.039 * sin(x * 2.83) + 0.013 * (x + 15);
  const cortes = Array.from(
    { length: 72 },
    (_, i) => -22.491 + ((i + (i && i < 71 ? 0.519 * azar() : 0)) * 10.96) / 71,
  );
  // Callaos redondeados bajo varias capas finas de arena y grava.
  const perfil = (y: number, z: number, k: number) =>
    cortes.map((x): Punto => [
      x,
      nivel(x) + y + k * (0.67 * sin(x * 4.723) + 0.33 * (azar() - 0.5)),
      frente(x) + z + (0.038 + 0.47 * k) * (azar() - 0.5),
    ]);
  let a = perfil(-1.773, 0.72, 0.241),
    pie = a;
  for (const [color, y, z, k, luz] of [
    ['#352e36', -0.289, 0.081, 0.017, 0.921],
    ['#5b4751', -0.243, 0.019, 0.012, 0.882],
    ['#b28267', -0.191, 0.033, 0.024, 0.753],
    ['#ead5aa', -0.146, 0.049, 0.015, 1.143],
    ['#976c4d', -0.096, 0.005, 0.014, 1.062],
    ['#f3d996', -0.043, 0.019, 0.026, 1.11],
    ['#b78150', 0.009, -0.003, 0.018, 0.938],
    ['#efd4ab', 0.082, 0.013, 0.024, 1.13],
    ['#dcc3ad', 0.144, -0.027, 0.023, 1.097],
    ['#a57655', 0.196, -0.052, 0.014, 0.789],
    ['#332d38', 0.251, -0.093, 0.022, 0.726],
    ['#4f3d40', 0.718, -0.241, 0.077, 0.773],
    ['#37303f', 1.112, -0.256, 0.112, 0.933],
    ['#6b503d', 1.392, -0.246, 0.192, 1.231],
    ['#897050', 1.63, -1.34, 0.265, 1.031],
    ['#665344', 1.294, -3.18, 0.208, 1.026],
    ['#584640', -0.973, -3.97, 0.329, 0.421],
  ] as const) {
    const b = perfil(y, z, k);
    if (color === '#352e36') pie = b;
    banda(a, b, color, luz);
    for (const i of [0, a.length - 1]) {
      const x = cortes[i];
      cara(color, 0.829, a[i], b[i], [x, -0.263, frente(x) - 1.48]);
    }
    a = b;
  }

  // Lenguas apiladas de lava que se enfrió en el agua. La corteza es más oscura que la cara rota.
  for (let fila = 0; fila < 3; fila++) {
    for (let x = -22.381 + fila * 0.134; x < -11.317;) {
      const r = 0.39 + azar() * 0.553,
        h = 0.214 + 0.183 * azar();
      const y = nivel(x) + 0.517 + 0.379 * fila + 0.085 * sin(x * 2.35 + fila);
      const z = frente(x) - 0.182 - 0.069 * fila + 0.052 * azar(),
        giro = 0.172 * sin(x * 2.333) + 0.206 * (azar() - 0.5);
      roca(x, y, z, r, h, 0.547, elegir(humedo), 10, true, giro);
      roca(x, y + 0.017, z + 0.121, 0.933 * r, 0.929 * h, 0.473, elegir(duro), 10, true, giro);
      if (azar() < 0.46) {
        roca(x + 0.084, y + 0.045, z + 0.51, 0.449 * r, h * 0.661, 0.11, '#746570', 7, true, giro);
        roca(x + 0.111, y + 0.018, z + 0.561, 0.298 * r, h * 0.43, 0.093, elegir(basalto), 6, false, giro);
      }
      x += r * (1.17 + 0.24 * azar());
    }
  }
  for (let i = 0; i < 376; i++) {
    const x = -22.263 + 10.819 * azar();
    const r = 0.021 + azar() ** 2 * 0.077;
    roca(
      x,
      nivel(x) - 0.174 + 0.309 * azar(),
      frente(x) + 0.027,
      r,
      r * 0.65,
      r * 0.68,
      elegir(i % 3 ? basalto : claro),
      4,
    );
  }
  // A pie de risco la espuma corre entre piedras sueltas. Se abren
  // dos hendiduras, una bajo la cámara y otra en el costado del pantalán.
  for (let i = 0; i < 437; i++) {
    const x = -22.531 + 11.899 * azar(),
      u = azar(),
      z = frente(x) + 0.125 + u * (2.91 + 0.943 * sin(x * 2.038));
    const l = 0.836 + 0.419 * max(0, sin(x * 1.436));
    const r = (0.112 + azar() ** 3 * 0.251) * l;
    const y = lerp(-0.522, -1.309, u) + 0.136 * sin(x * 2.962 + u * 1.311);
    const gris = i % 19 ? basalto : claro;
    roca(
      x,
      y,
      z,
      r,
      r * (0.815 + azar() * 0.372),
      r * (0.733 + azar() * 0.521),
      elegir(y > -0.685 ? gris : u < 0.55 ? humedo : verdin),
      5,
      false,
      azar() * 0.58,
    );
  }
  for (let i = 0; i < 96; i++) {
    const x = -22.42 + azar() * 11.12,
      r = 0.126 + 0.331 * azar(),
      z = frente(x) - 0.53 - azar() * 1.516;
    roca(
      x,
      1.456 + 0.178 * sin(x * 1.172) + 0.11 * azar(),
      z,
      r,
      r * 0.818,
      r * 0.742,
      elegir(i % 3 ? basalto : verdin),
      6,
    );
    if (i % 4) continue;
    for (let k = 0; k < 8; k++) {
      const a = PI * 0.25 * k,
        h = 0.166 + 0.28 * azar(),
        u = 0.04 + 0.28 * azar();
      const base: Punto = [x + 0.21 * cos(a), 1.558 + 0.155 * sin(x * 1.172), z + 0.21 * sin(a)];
      const punta: Punto = [base[0] + u * cos(a), base[1] + h, base[2] + u * sin(a)];
      cara(k % 3 ? '#ac924f' : '#ebc073', 1.125, base, punta, [base[0] + 0.073, base[1] + 0.026, base[2] + 0.051]);
    }
  }
  // Dos contrafuertes del propio acantilado cierran el tajo hacia la ladera
  // y el paseo. Dejar libre el frente estratificado en el centro.
  for (let i = 0; i < 105; i++) {
    const u = azar(),
      oeste = i % 2 === 0;
    const x = oeste ? -22.168 - 1.905 * u : -11.985 + 1.12 * azar();
    const z = oeste ? 19.65 + 5.293 * azar() : 17.388 + 5.032 * u;
    const r = 0.363 + azar() * 0.642;
    const base = oeste ? 1.236 - 1.376 * T.MathUtils.smoothstep(z, 20.39, 24.688) : 1.056 - 1.803 * u;
    const y = base - 0.984 * azar();
    roca(
      x,
      y,
      z,
      r * (oeste ? 1.394 : 0.71),
      0.285 + 0.616 * r,
      r,
      elegir(y < -0.384 ? humedo : duro),
      6,
      false,
      0.391 * (azar() - 0.5),
    );
  }
  // Piedras de la ladera y pequeñas matas de color paja entre la lava rota.
  for (let i = 0; i < 133; i++) {
    const u = azar(),
      x = -21.972 + azar() * 9.468,
      z = 17.363 + 1.542 * u;
    const y = 1.896 - 0.507 * u + 0.21 * cos(x * 1.72) - 0.541 * T.MathUtils.smoothstep(x, -14.876, -12.108);
    const r = 0.258 + 0.532 * azar();
    roca(x, y - 0.209, z, r, 0.337 + r * 0.235, r, elegir(i % 4 ? basalto : verdin), 6);
    if (i % 5 === 0) roca(x, y + 0.051, z, 0.261, 0.254, 0.347, '#ad8746', 7);
  }
  // Los últimos callaos descansan en un pie de roca húmeda. Sin cerrar
  // esta banda, desde el agua se vería el fondo a través de los guijarros.
  let base = pie;
  for (const [z, y] of [
    [0.253, -0.393],
    [0.531, -0.477],
    [0.879, -0.602],
    [1.365, -0.813],
    [2.124, -1.186],
    [2.758, -1.577],
  ]) {
    const b = perfil(y, z, 0.181);
    banda(base, b, '#41373a', 0.731);
    base = b;
  }
  // Solo el frente del corte se puede tocar para contemplar la paleoplaya.
  // Al otro lado de la baranda el contacto lleva a la pasarela.
  const comienzoPozas = v.length;
  // Borde del pequeño embarcadero y fondo de las dos pozas de la pasarela.
  for (let i = 0; i < 140; i++) {
    const k = i % 2 ? 1 : -1,
      z = 22.502 + (4.296 + sin(i * 1.643) * 0.8) * azar();
    const l = 0.98 + 1.66 * azar();
    const x = -7.26 + 0.294 * (z - 22.7) + k * l;
    const r = 0.182 + 0.57 * azar();
    const y = NIVEL_MAR - 0.279 + 0.363 * sin(z * 2.23 + k * 3.667) + 0.22 * cos(2.954 * x);
    roca(x, y, z, r * 1.136, r * 0.707, r * 0.946, elegir(y < -0.732 ? verdin : humedo), 6);
  }
  // El zócalo de roca mojada enlaza los dos bordes por debajo del descanso.
  for (let i = 0; i < 33; i++) {
    const x = -9.33 + i * 0.259,
      z = 22.622 - 0.155 * (x + 6) + 0.141 * cos(i * 1.584);
    roca(x, -0.779, z, 0.67, 0.489, 0.523 + azar() * 0.354, elegir(humedo), 6);
  }
  const pozas = volcar(v.splice(comienzoPozas), c.splice(comienzoPozas));
  // Las conchas están embebidas en la banda clara. Su tamaño se ha
  // aumentado para que el dibujo de las costillas se vea desde el muro.
  for (const [tipo, x, r, giro, inclinacion] of [
    ['lapa', -15.67, 0.235, -0.298, 0.687],
    ['burgado', -14.887, 0.212, 0.231, 0.449],
    ['erizo', -14.095, 0.182, -0.439, 0.169],
  ] as const) {
    const y = nivel(x) - 0.038,
      z = frente(x) + 0.042;
    roca(x, y, z - 0.147, r * 1.239, r * 1.036, 0.176, '#ac8155', 8);
    const g = concha(tipo);
    g.scale(r, r, 0.827 * r)
      .rotateZ(giro)
      .rotateX(-0.261)
      .rotateY(inclinacion);
    g.translate(x, y, z + 0.056);
    const p = g.attributes.position,
      b = g.attributes.color;
    for (let i = 0; i < p.count; i++) {
      v.push(p.getX(i), p.getY(i), p.getZ(i));
      c.push(b.getX(i) * 1.288, b.getY(i) * 1.312, b.getZ(i) * 1.352);
    }
    g.dispose();
  }
  return { frente: volcar(v, c), pozas };
  function volcar(v: number[], c: number[]) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    g.computeVertexNormals();
    const materia = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.868 });
    const m = t.superficie(g, materia, 0, 0, 0, 1, 1, 1, 1);
    g.dispose();
    m.castShadow = false;
    return m;
  }
}
