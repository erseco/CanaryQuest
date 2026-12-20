import * as T from 'three';
import { VEGA as v } from '../../data/dialogos';
import type { Rincon } from '../../data/pueblos';
import type { Taller } from '../maqueta';
import { tallerDePiezas } from '../piezas';
import { ALTO, NIVEL, VEREDAS } from './pasos';
import { losa } from '../sitios/terreno';
const { PI, cos, sin, abs, atan2, hypot } = Math;
const piedras = ['#b99b80', '#c9ab8a', '#c8ae8a', '#c8a378', '#9f8879', '#dbbb9b'];
const pardo = ['#5f483c', '#84634b', '#694636', '#7d5442', '#b17854'];
const verde = ['#4f7143', '#677d42', '#a2ad55', '#798d4f', '#b4c567'];
const gris = ['#c5cfa5', '#c6d49d', '#99a67e'];

export function jardines(t: Taller) {
  const { pieza: p, reunir, cubo, bola } = tallerDePiezas();
  let semilla = 35499;
  const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  const tono = (a: string[]) => a[Math.floor(azar() * a.length)];
  const hitos: { nombre: string; superficies: T.Mesh[] }[] = [];
  const grupo = new T.Group();
  t.escena.add(grupo);
  const tramo = new T.CylinderGeometry(0.373, 0.5, 1, 7);
  function palo(x: number, y: number, z: number, a: number, b: number, c: number, r: number, color: string) {
    const h = hypot(a - x, b - y, c - z);
    p(color, (x + a) / 2, (y + b) / 2, (z + c) / 2, r, h + 0.034, r, tramo, Math.acos((b - y) / h), atan2(a - x, c - z));
  }
  // Empedrado de la subida. Las juntas de la pendiente siguen la
  // cota del paseo, también en las dos esquinas de los olivos.
  for (const s of VEREDAS.slice(1)) {
    losa(t, s, '#93745c');
    const [x0, z0, x1, z1] = s.r;
    const n = Math.ceil((z1 - z0) / 0.347);
    const ang = atan2((s.y ?? 0) - (s.y2 ?? s.y ?? 0), z1 - z0);
    for (let i = 0; i < n; i++) {
      const z = z0 + ((i + 0.5) * (z1 - z0)) / n,
        y = (s.y ?? 0) - (z - z0) * Math.tan(ang);
      const paso = Math.ceil((x1 - x0) / (0.546 + (i % 3) * 0.039));
      for (let j = 0; j < paso; j++) {
        const x = x0 + ((j + 0.5) * (x1 - x0)) / paso;
        p(
          tono(piedras),
          x,
          y - 0.041,
          z,
          (x1 - x0) / paso - 0.009,
          0.109 + azar() * 0.015,
          (z1 - z0) / n - 0.017,
          cubo,
          ang,
          0.032 * azar(),
        );
      }
    }
  }

  // Muretes y jardines a distinto nivel, separados del paso.
  for (let i = 0; i < 18; i++) {
    const z = -54.833 + i * 0.319,
      y = ALTO - ((z + 55.012) * (ALTO - NIVEL)) / 5.831;
    for (const x of [-17.525, -14.301]) {
      p(tono(pardo), x, y - 0.017, z, 0.394, 0.578, 0.354);
      p(tono(piedras), x, y + 0.312, z, 0.412, 0.092, 0.331, cubo, 0.07, 0.07 * azar());
    }
  }
  for (const [x, z, w, d, y] of [
    [-19.832, -52.031, 4.479, 5.714, 1.719],
    [-11.814, -52.067, 4.401, 5.716, 1.723],
    [-16.11, -45.212, 6.542, 2.65, 1.591],
  ]) {
    p('#9b6742', x, y - 0.364, z, w, 0.73, d);
    for (let i = 0; i < 28; i++) {
      const a = x + (azar() - 0.5) * w,
        b = z + (azar() - 0.5) * d;
      p(tono(verde), a, y + 0.061, b, 0.442 + azar() * 0.251, 0.264 + azar() * 0.279, 0.522, bola, 0, i, 0.114);
      if (i % 4 === 0) {
        for (let j = 0; j < 5; j++)
          p(
            i % 3 ? '#ffc653' : '#fa885b',
            a + 0.113 * sin(j * 2.5),
            y + 0.276 + azar() * 0.069,
            b + 0.076 * cos(j * 2.5),
            0.09,
            0.098,
            0.101,
            bola,
          );
      }
    }
  }
  // Farol alto al girar. Conservar la silueta de las dos portadas.
  const farola = '#3e3430';
  for (const [x, z, y] of [
    [-17.986, -54.452, ALTO],
    [-10.229, -49.81, NIVEL],
  ]) {
    p(farola, x, y + 1.653, z, 0.086, 3.664, 0.086, tramo);
    p(farola, x, y + 0.178, z, 0.186, 0.556, 0.188, tramo);
    p(farola, x, y + 3.474, z, 0.516, 0.117, 0.516);
    p('#ffcf7e', x, y + 3.803, z, 0.313, 0.592, 0.311);
    for (const s of [-1, 1])
      for (const u of [-1, 1]) p(farola, x + 0.166 * s, y + 3.812, z + 0.166 * u, 0.027, 0.577, 0.027);
    p(farola, x, y + 4.166, z, 0.642, 0.285, 0.642, bola, 0, 0.382);
    p(farola, x, y + 4.291, z, 0.079, 0.218, 0.079);
    t.ventanas.push([x, y + 3.81, z, 0.318, 0.593, 0.318]);
  }
  reunir(grupo);
  const material = (grupo.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>).material;
  // El tronco corto se abre en una horquilla torcida. La rama del
  // primer plano enseña el envés de las hojas al girar hacia el camino.
  function olivo(x: number, y: number, z: number, k: number, principal = false) {
    const u = new T.Group();
    palo(0, -0.344, 0, -0.15, 0.659, 0.021, 0.485, pardo[0]);
    palo(-0.15, 0.634, 0.021, 0.101, 1.237, -0.043, 0.481, pardo[1]);
    for (let i = 0; i < 5; i++) {
      const a = i * 2.3999,
        dx = cos(a),
        dz = sin(a);
      palo(-0.1, 0.313, 0.019, dx * 0.528, -0.05, dz * 0.49, 0.16, pardo[1]);
      palo(-0.042, 0.888, 0.034, dx * 0.608, 1.515, dz * 0.525, 0.231, pardo[i % 3]);
      palo(dx * 0.598, 1.518, dz * 0.522, dx * 1.126, 1.864, dz * 0.893, 0.146, pardo[0]);
      for (let n = 0; n < 4; n++) {
        const x = dx * 1.124 + (azar() - 0.5) * 0.81,
          y = 1.961 + azar() * 0.588,
          z = dz * 0.921 + (azar() - 0.5) * 0.62;
        p(tono(verde), x, y, z, 0.877, 0.69, 0.722, bola, 0.112, a, 0.153);
        for (let j = 0; j < 6; j++) {
          const b = j * 2.4 + i;
          p(
            tono(j % 3 === 0 ? gris : verde),
            x + 0.477 * cos(b),
            y + 0.182 * sin(b * 3),
            z + 0.436 * sin(b),
            0.476,
            0.117,
            0.164,
            bola,
            0.127,
            b * 1.68,
            0.371 * sin(j),
          );
        }
      }
    }
    p('#89a755', 0, 2.387, 0, 1.221, 0.855, 1.36, bola);
    reunir(u);
    u.position.set(x, y, z);
    u.scale.setScalar(k);
    grupo.add(u);
    if (principal) hitos.push({ nombre: v.olivo.nombre, superficies: [u.children[0] as T.Mesh] });
  }
  olivo(-13.21, 1.725, -51.741, 1, true);
  olivo(-19.42, 1.69, -50.483, 0.839);
  olivo(-17.97, 1.565, -45.126, 0.815);
  olivo(-23.376, 2.464, -56.882, 1.046);
  olivo(-11.751, 1.579, -45.355, 0.671);

  // Rama del primer plano, con haz y envés de tonos distintos.
  const ramilla = new T.Group();
  palo(-13.438, 3.257, -51.267, -13.328, 3.492, -50.348, 0.113, pardo[1]);
  reunir(grupo);
  palo(0, 0, 0, 1.375, 0, 0, 0.051, pardo[1]);
  for (let i = 0; i < 13; i++) {
    const x = 0.093 + i * 0.1,
      s = i % 2 ? 1 : -1;
    for (const lado of [-1, 1]) {
      const a = lado * (0.84 + 0.241 * cos(i * 2.39));
      const l = 0.273 + 0.127 * azar(),
        b = 0.289 + 0.73 * azar();
      const dx = 0.483 * l * cos(a),
        dz = -0.491 * l * sin(a);
      p(tono(verde), x + dx, 0.013, dz, l, 0.037, 0.106, bola, b * 0.216, a, 0.243 * sin(i * 2.38));
      p(tono(gris), x + dx, -0.006, dz, l, 0.029, 0.103, bola, b * 0.216, a, 0.243 * sin(i * 2.38));
    }
    if (i === 2 || i === 8 || i === 11) {
      palo(x, 0, 0, x - 0.026, -0.099, s * 0.047, 0.018, '#95a43f');
      p(i === 2 ? '#645066' : '#70852b', x - 0.03, -0.126, s * 0.049, 0.101, 0.153, 0.102, bola, 0.23, 0, 0.215);
      p('#baca86', x - 0.022, -0.102, s * 0.049 + 0.044, 0.029, 0.049, 0.014, bola, 0.084, 0, 0.43);
    }
  }
  reunir(ramilla);
  ramilla.name = 'ramo-de-olivo';
  ramilla.position.set(-13.328, 3.492, -50.348);
  ramilla.rotation.y = -0.123;
  grupo.add(ramilla);
  hitos[0].superficies.push(ramilla.children[0] as T.Mesh);

  // Tierra con poca pendiente. La torna se abre en el caballón de
  // arriba y la tronera queda en el extremo opuesto, entre piedras.
  const parcela = new T.Group(),
    cauce = new T.Group(),
    balsa = new T.Group(),
    salida = new T.Group();
  cauce.name = 'torna';
  balsa.name = 'gavia';
  salida.name = 'tronera';
  grupo.add(parcela, cauce, balsa, salida);
  const X = 1.773,
    Z = -28.846,
    W = 11.11,
    D = 7.644,
    H = 1.058;
  p('#b57943', X, H - 0.656, Z + D / 2, W + 0.661, 1.31, D + 0.684);
  p('#ae824f', X, H - 0.756, Z + 9.272, W + 0.672, 0.764, 3.456);
  for (let i = 0; i < 20; i++) {
    const a = X - W / 2 + 0.319 + i * 0.551;
    p(i % 3 ? '#ae683e' : '#c5824b', a, H - 0.012, Z + D / 2, 0.083, 0.061, D - 0.28);
    for (const lado of [-1, 1]) {
      const b = Z + (lado > 0 ? D : 0);
      if (lado < 0 ? abs(a - 3.675) < 0.591 : abs(a - 1.228) < 0.631) continue;
      p('#a2693d', a, H + 0.062, b, 0.574, 0.718, 0.587);
      p(tono(pardo), a, H + 0.374, b, 0.685, 0.399, 0.553, bola, 0, 0.257);
    }
    for (const lado of [-1, 1]) {
      const b = X + lado * W * 0.5,
        c = Z + 0.366 * i + 0.214;
      p('#99613c', b, H + 0.182, c, 0.601, 0.539, 0.478);
      p(tono(pardo), b, H + 0.434, c, 0.527, 0.284, 0.5, bola);
    }
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const x = 3.651 + s * 0.812,
        z = Z - 2.92 + i * 0.393;
      p(tono(piedras), x, H + 0.154, z, 0.46, 0.437, 0.546, bola, 0.18);
      p(tono(pardo), 1.216 + s * 0.594, H - 0.011 - i * 0.044, Z + D + i * 0.342, 0.431, 0.483, 0.474, bola, 0.261);
    }
    for (let i = 0; i < 28; i++) {
      const z = -32 + i * 0.468;
      p(tono(pardo), s > 0 ? 7.915 : -4.21, 0.325, z, 0.573, 1.167, 0.524);
    }
  }
  p('#b77943', X, H - 0.417, Z - 1.811, W + 0.47, 0.847, 3.38);
  p('#6f472d', 3.663, H + 0.018, Z - 1.231, 1.451, 0.064, 3.068);
  p('#7b4f2e', 1.214, H - 0.298, Z + D + 1.281, 1.279, 0.246, 3.204, cubo, 0.123);
  for (let i = 0; i < 35; i++) {
    const a = azar() * 9 - 2.82,
      z = Z + D + 0.79 + azar() * 1.651;
    if (abs(a - 1.214) < 0.947) continue;
    p(tono(verde), a, H - 0.288, z, 0.337, 0.353, 0.36, bola);
  }
  reunir(parcela);
  hitos.push({ nombre: v.gavia.nombre, superficies: [parcela.children[0] as T.Mesh] });
  function agua(d: T.Group, w: number, l: number, brillos: number) {
    p('#659a97', 0, 0, l * 0.5, w, 0.028, l);
    // El agua de lluvia deja entrever el fondo de barro.
    for (let i = 0; i < brillos; i++) {
      const color = ['#61a3a2', '#73aaaa', '#72978a', '#5f9794', '#7daea6'][i % 5];
      p(
        color,
        w * (azar() - 0.5) * 0.81,
        0.0143,
        l * (0.101 + azar() * 0.813),
        w * (0.03 + 0.179 * azar()),
        0.006,
        l * (0.053 + 0.114 * azar()),
        bola,
      );
    }
    for (let i = 0; i < brillos; i++)
      p(
        i % 3 ? '#86c6bc' : '#c8d6a8',
        w * (azar() - 0.5) * 0.903,
        0.021,
        l * azar(),
        w * (0.016 + azar() * 0.083),
        0.007,
        0.063,
        bola,
      );
    reunir(d, false);
  }
  agua(cauce, 1.159, 3.844, 23);
  cauce.position.set(3.683, H + 0.078, Z - 3.337);
  agua(balsa, W - 0.413, D + 0.034, 72);
  balsa.position.set(X, H + 0.073, Z);
  agua(salida, 0.942, 3.357, 14);
  salida.position.set(1.213, H + 0.083, Z + D - 0.028);
  salida.rotation.x = 0.121;
  cubo.dispose();
  bola.dispose();
  tramo.dispose();
  let inicio: number | undefined;
  return {
    hitos,
    material,
    actualizar(tiempo: number, reducir: boolean, detalle?: Rincon['detalle'], reverso?: boolean) {
      const ver = detalle?.tema === 'vega' && reverso;
      const plata = ver && detalle.motivo === 'olivo';
      ramilla.rotation.x = reducir
        ? plata
          ? -1.27
          : 1.171
        : 1.164 + 0.085 * sin(tiempo * 1.683) - (plata ? PI * 0.49 - 1.281 * cos(tiempo * 1.927) : 0);
      ramilla.rotation.z = reducir ? 0.121 : 0.136 + 0.063 * sin(tiempo * 1.303);
      if (ver && detalle.motivo === 'gavia') inicio ??= tiempo;
      else inicio = undefined;
      const u = inicio === undefined ? 0 : reducir ? 6 : tiempo - inicio;
      const mul = T.MathUtils.smoothstep(u, 0.45, 4.52);
      cauce.visible = u > 0.001;
      balsa.visible = u > 0.45;
      salida.visible = u > 4.52;
      cauce.scale.z = T.MathUtils.smoothstep(u, 0, 0.545);
      balsa.scale.set(0.104 + 0.896 * Math.sqrt(mul), 1, mul);
      balsa.position.x = 3.662 + (X - 3.662) * Math.sqrt(mul);
      salida.scale.z = T.MathUtils.smoothstep(u, 4.52, 5.451);
    },
  };
}
