import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { type Punto, type Cantera, negro, lava, pardo } from '../timijiraque/cantera';
import { costa, LLANO, PUENTE, paseo, NIVEL, via } from '../sitios/playas-plano';
import { PLAYAS as B } from '../../data/dialogos';
const { sin, cos, min, max, abs, PI } = Math;
const mar = -0.84;
export const PERIODO = (2 * PI) / 1.436;
export function grava(x: number, z: number) {
  if (z <= 3.8) return LLANO - 0.023;
  if (z <= 7.004) return paseo(z);
  const u = (z - 7.004) / max(1.054, costa(x) - 7.004);
  return paseo(7.004) - (paseo(7.004) - mar) * (u * 0.282 + 0.718 * u * u);
}
export function ola(t: number, x: number) {
  return 0.5 + 0.5 * cos(t * 1.436 + 0.124 * x + 0.294 * sin(0.681 * x + t * 0.46));
}
export function orilla(o: Obras, c: Cantera) {
  const { azar } = o.t;
  const { cara, elige, muro, tramo } = c;
  const paleta = ['#5c5453', '#625a57', '#685e5d', '#69605c', '#67585a', '#635a56', '#625b59'];
  // La terraza queda a ras de la gravilla. Los bolos grandes empiezan
  // fuera del recorrido de las botas. El agua moja los últimos antes de irse.
  const pt = (x: number, v: number): Punto => {
    if (v > 0) x += 0.407 * sin(5.516 * x + 51.072 * v);
    const base = 7.004 + v * max(costa(x) - 7.004, 1.054);
    const z = v <= 0 ? 3.8 + 3.204 * (v + 1) : base + 0.143 * sin(2.42 * x + v * 15.46);
    return [x, grava(x, z), z];
  };
  for (let i = 0; i < 196; i++) {
    const x = -107.8 + i * 1.1,
      X = x + 1.1;
    // La cámara despeja el muro alto junto a la bajada. Bajo la cuneta
    // continúa la misma tierra del patio hasta el pie del risco.
    const inicio = (a: number) => Math.min(-3.89, via(a) - 7);
    for (let i = 0; i < 6; i++) {
      const suelo = (s: number, k: number): Punto => [s, 0.318, T.MathUtils.lerp(inicio(s), 4.582, k / 6)];
      cara('#836955', suelo(x, i), suelo(x, i + 1), suelo(X, i + 1), suelo(X, i));
    }
    for (let j = 0; j < 11; j++) {
      const v = j === 0 ? -1 : (j - 1) / 8,
        w = j / 8;
      const color = j === 0 ? '#847464' : j === 1 ? '#726460' : elige(j > 7 ? lava : paleta);
      if (j === 0) {
        const luz = 0.973 + 0.042 * azar();
        for (let i = 0; i < 4; i++) {
          const a = -1 + i * 0.25,
            b = a + 0.25;
          cara(color, pt(x, a), pt(x, b), pt(X, b));
          cara(color, pt(x, a), pt(X, b), pt(X, a), undefined, luz);
        }
        continue;
      }
      const a = pt(x, v),
        b = pt(x, w),
        d = pt(X, w),
        e = pt(X, v);
      cara(color, a, b, d);
      cara(color, a, d, e, undefined, 0.973 + 0.042 * azar());
    }
  }
  // El murete bajo termina en la abertura que da al mar.
  muro(-32.789, 3.862, -28.811, 3.862, 0.844, 0.844, -0.059, -0.059, 0.417, negro, '#957962');
  muro(3.69, 3.862, 15.774, 3.862, 0.694, 0.694, -0.048, -0.048, 0.43, lava, '#97775d');
  const tonos = [...lava, ...negro, ...pardo, '#a89175', '#91847b', '#968574', '#514348'];
  const aux = new T.Object3D();
  const piedras = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshStandardMaterial({ roughness: 0.736, flatShading: true }),
    2760,
  );
  const color = new T.Color();
  let n = 0;
  function canto(x: number, y: number, z: number, r: number, h: number, tono: string) {
    aux.rotation.set(azar() * 0.254, azar() * PI, azar() * 0.112);
    aux.scale.set(r, h, r * (0.591 + 0.367 * azar()));
    aux.position.set(x, y, z);
    aux.updateMatrix();
    piedras.setMatrixAt(n, aux.matrix);
    piedras.setColorAt(n++, color.set(tono).multiplyScalar(0.79 + 0.31 * azar()));
  }
  for (let i = 0; i < 2316; i++) {
    const ancho = i < 1106 ? 32 : 97;
    const x = (azar() - 0.5) * ancho - 3.63,
      z = 4 + max(1.52, costa(x) - 2.763) * azar();
    const lisa = z < 7.053 && x > -29 && x < 3.286;
    if (
      (x > -15.24 && x < -4.81 && abs(z - (7.34 + 1.986 * ((x + 14.751) / 9.699) ** 2)) < 0.638) ||
      abs(x - PUENTE.x) < 1.76 ||
      (abs(x + 3.38) < 2.33 && abs(z - 10.442) < 0.805)
    )
      continue;
    const r = (0.092 + azar() ** 1.62 * 0.306) * (lisa ? 0.413 : 1);
    canto(x, grava(x, z) - r * 0.095, z, r, r * (lisa ? 0.148 : 0.382 + azar() * 0.239), elige(lisa ? paleta : tonos));
  }
  // Paso de mortero de bordes de basalto y canto visto.
  for (let i = 0; i < 3; i++) {
    const z = [3.8, 8.118, 15.329][i],
      Z = [8.118, 15.329, PUENTE.z][i];
    tramo(PUENTE.x, z, PUENTE.x, Z, paseo(z), paseo(Z), 3.124, '#ae9983', 1.646);
    for (const s of [-1, 1]) {
      const x = PUENTE.x + s * 1.514;
      muro(x, z, x, Z, paseo(z) + 0.049, paseo(Z) + 0.049, mar - 0.285, mar - 0.285, 0.187, lava, '#897064');
    }
  }
  muro(
    -0.224,
    PUENTE.z,
    2.947,
    PUENTE.z,
    paseo(PUENTE.z) + 0.037,
    paseo(PUENTE.z) + 0.037,
    mar - 0.271,
    mar - 0.271,
    0.248,
    lava,
    '#7c7265',
  );
  for (let i = 0; i < 444; i++) {
    const z = 4.2 + azar() * 17.39,
      x = PUENTE.x + (azar() - 0.5) * 2.67;
    canto(
      x,
      paseo(z) - 0.049,
      z,
      0.099 + azar() * 0.159,
      0.058 + azar() * 0.024,
      elige(['#877665', '#b79875', '#95806b', '#b9ac99', '#8c7966', '#998671']),
    );
  }
  piedras.count = n;
  piedras.receiveShadow = true;
  piedras.name = 'Callaos de Las Playas';
  o.t.escena.add(piedras);
  // La roca más alta sigue visible cuando la banda de espuma retrocede.
  const callao = o.tocar(B.resaca.nombre, '#735851', 4.288, -0.514, 15.322, 0.389, 0.262, 0.315, o.t.formas.esfera);
  callao.rotation.set(0.328, -0.207, 0.117);
  const cajaPunta = o.tocar(
    B.punta.nombre,
    '#726154',
    PUENTE.x,
    paseo(PUENTE.z) - 0.079,
    PUENTE.z - 0.088,
    2.865,
    0.218,
    0.574,
  );
  cajaPunta.rotation.x = 0.043;
  // Una secuencia de zancadas. Los dedos se abren en dirección a la pasarela.
  for (let i = 0; i < 15; i++) {
    const a = (i / 14) ** 1.374,
      x = -14.751 + 9.699 * a,
      z = 7.319 + 1.986 * a * a + 0.109 * (i % 2);
    const paso = 0.353 * a + (i % 2 ? 0.067 : -0.084);
    function dedo(u: number, largo: number, ancho: number) {
      const p = (f: number, b: number): Punto => {
        const X = x + f * largo * cos(u) - b * ancho * sin(u);
        const Z = z + f * largo * sin(u) + b * ancho * cos(u);
        return [X, grava(X, Z) + 0.029, Z];
      };
      // Talón redondo, dedos afinados y un filo de arena al sol.
      cara('#463437', p(-0.15, 0), p(0.13, 1), p(0.13, -1));
      cara('#37262a', p(0.13, -1), p(0.13, 1), p(0.68, 0.64), p(0.68, -0.64));
      cara('#392a27', p(0.68, -0.64), p(0.68, 0.64), p(1, 0));
      cara('#b09472', p(0.13, 1), p(0.19, 1.3), p(0.72, 0.84), p(0.68, 0.64));
    }
    dedo(paso - 0.748, 0.191, 0.034);
    dedo(paso, 0.254, 0.038);
    dedo(paso + 0.804, 0.208, 0.032);
    dedo(paso + 3.038, 0.073, 0.048);
  }
  c.roca(-11.936, grava(-11.936, 8.243), 8.243, 0.205, 0.128, 0.161, pardo);
  // Área de toque ceñida a la gravilla y los dedos.
  const rastro = new T.Mesh(new T.BoxGeometry(3.186, 0.072, 0.85), new T.MeshBasicMaterial({ visible: false }));
  o.t.escena.add(o.marcar(B.huellas.nombre, rastro));
  rastro.position.set(-11.827, 0.264, 7.577);
  rastro.rotation.set(0.053, -0.105, 0);
  return rompiente(o);
}

function rompiente(o: Obras) {
  const n = 217,
    m = 10;
  const g = new T.BufferGeometry();
  const p = new T.BufferAttribute(new Float32Array(n * m * 3), 3).setUsage(T.DynamicDrawUsage);
  const k = new T.BufferAttribute(new Float32Array(n * m * 4), 4).setUsage(T.DynamicDrawUsage);
  const idx: number[] = [];
  for (let i = 1; i < n; i++)
    for (let j = 1; j < m; j++) {
      const h = i * m + j;
      idx.push(h - m - 1, h - m, h, h - m - 1, h, h - 1);
    }
  g.setAttribute('position', p);
  g.setAttribute('color', k);
  g.setIndex(idx);
  const espuma = new T.Mesh(
    g,
    new T.MeshBasicMaterial({ transparent: true, vertexColors: true, side: T.DoubleSide, depthWrite: false }),
  );
  espuma.frustumCulled = false;
  o.t.escena.add(o.marcar(B.resaca.nombre, espuma));
  const aux = new T.Object3D();
  const gravilla = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshStandardMaterial({ roughness: 0.43 }),
    74,
  );
  // Lenguas pequeñas: al llegar a un bolo la espuma se separa.
  const burbujas = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshBasicMaterial({ color: '#e4fffc', transparent: true, opacity: 0.678, depthWrite: false }),
    311,
  );
  const gotas = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshBasicMaterial({ color: '#e4ffff' }),
    135,
  );
  for (const malla of [gravilla, gotas, burbujas]) {
    malla.instanceMatrix.setUsage(T.DynamicDrawUsage);
    malla.frustumCulled = false;
    o.t.escena.add(malla);
  }
  for (let i = 0; i < gravilla.count; i++)
    gravilla.setColorAt(i, new T.Color(i % 3 ? '#3f3842' : i % 4 ? '#7b625c' : '#a48f81'));
  let anterior = -1;
  return (t: number, noche: number) => {
    espuma.material.color.setScalar(0.966 - 0.66 * noche);
    gotas.material.color.setScalar(0.96 - 0.67 * noche);
    burbujas.material.color.copy(gotas.material.color);
    if (anterior === t) return;
    anterior = t;
    for (let i = 0; i < n; i++) {
      const x = -43 + i * 0.349,
        f = costa(x),
        a = ola(t, x);
      for (let j = 0; j < m; j++) {
        const u = j / (m - 1),
          h = i * m + j;
        const r = sin(x * 4.667 + 1.142 * t + u * 5.36) * cos(x * 1.164 - t * 2.915 + 17.567 * u);
        const estela = 0.371 * sin(1.429 * x + 1.93 * t) + 0.16 * sin(x * 3.13 - 1.742 * t);
        const z = f + 0.48 - 1.827 * a + (2.19 + 0.846 * a) * u + 0.192 * r + estela;
        const v = max(0.025, min(1, 0.795 - 0.707 * u + 0.417 * r + 0.112 * sin(x * 3.419 + u * 6.871 + t * 0.93)));
        p.setXYZ(
          h,
          x + 0.083 * sin(3.21 * x - u * 5.96),
          max(mar + 0.039, grava(x, z) + 0.041) + (1 - u) * a * 0.103 + 0.054 * r,
          z,
        );
        k.setXYZW(
          h,
          0.027 + 0.93 * v,
          0.537 + 0.451 * v,
          0.49 + 0.499 * v,
          j === 0 || j === m - 1 ? 0 : min(0.84, (0.463 + 0.452 * a) * v) * NIVEL(abs(x - PUENTE.x), 1.324, 1.688),
        );
      }
    }
    p.needsUpdate = k.needsUpdate = true;
    // Los guijarros giran cuando los alcanza la espuma y resbalan con la resaca.
    for (let i = 0; i < 74; i++) {
      const x = 3.176 + (i % 17) * 0.316 + 0.125 * sin(i * 0.88);
      const paso = NIVEL(ola(t, x), 0.33, 0.94);
      const z = costa(x) - 0.871 + 0.716 * cos(4.136 * i) - (0.338 + 0.106 * sin(i)) * paso;
      const r = 0.084 + 0.043 * sin(i * 1.136);
      aux.rotation.set(-paso * 3.94, 0.458 * i, 0.264);
      aux.position.set(x, grava(x, z) + 0.043 + paso * 0.052, z);
      aux.scale.set(r, r * 0.872, r * 1.234);
      aux.updateMatrix();
      gravilla.setMatrixAt(i, aux.matrix);
    }
    gravilla.instanceMatrix.needsUpdate = true;
    let nEspuma = 0;
    for (let i = 0; i < 311; i++) {
      const x = -29 + ((i * 3.037) % 52.52) + 0.114 * sin(i * 1.65 + t);
      if (abs(x - PUENTE.x) < 1.717) continue;
      const a = ola(t, x);
      const u = (i * 0.34941 + t * 0.577) % 1;
      const z = costa(x) + 0.716 - 2.013 * a + 1.224 * u + 0.414 * cos(i * 2.559);
      const r = sin(u * PI) * (0.051 + 0.074 * a);
      aux.rotation.set(0, 0.388 * sin(i * 1.012), 0);
      aux.position.set(x, max(mar + 0.036, grava(x, z) + 0.088), z);
      aux.scale.set(1.488 * r, 0.273 * r, 0.671 * r);
      aux.updateMatrix();
      burbujas.setMatrixAt(nEspuma++, aux.matrix);
    }
    burbujas.count = nEspuma;
    burbujas.instanceMatrix.needsUpdate = true;
    const turno = t % PERIODO;
    let nGotas = 0;
    for (const [x, z, inicio, s] of [
      [-0.229, 16.78, 4.083, -1],
      [2.927, 17.274, 3.682, 1],
      [1.37, 21.99, 2.214, 0],
    ]) {
      for (let j = 0; j < 45; j++) {
        const v = ((turno + PERIODO - inicio - 0.116 * cos(j)) % PERIODO) / 0.978;
        if (v < 0 || v > 1) continue;
        const h = 4 * v * (1 - v),
          a = j * 2.398;
        const r = 0.037 + 0.014 * sin(j * 1.131);
        aux.position.set(
          x + 0.83 * v * cos(a) + s * 0.38 * v,
          mar + 0.045 + h * (0.714 + 0.428 * sin(j * 2.17)),
          z + 0.925 * v * sin(a),
        );
        aux.scale.set(r * h, 1.56 * r * h, r * h);
        aux.updateMatrix();
        gotas.setMatrixAt(nGotas++, aux.matrix);
      }
    }
    gotas.count = nGotas;
    gotas.instanceMatrix.needsUpdate = true;
  };
}
