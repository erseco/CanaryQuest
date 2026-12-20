import * as T from 'three';
import type { GestoTabobo } from '../../sistemas/Tabobo';
import { REYES } from '../../data/dialogos';
import { tallerDePiezas } from '../piezas';
const { PI, cos, sin, max, hypot, atan2 } = Math;
const { lerp } = T.MathUtils;
const pardo = '#915443',
  teja = '#da7137',
  ocre = '#f99346',
  arena = '#f6b670',
  palido = '#ffdfa8';
const hollin = '#282335',
  tinta = '#181825',
  cera = '#ffefc9',
  punta = '#4a3940',
  cobre = '#b36949';

function grupo(padre: T.Group, x: number, y: number, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  padre.add(g);
  return g;
}

/** Once plumas con sus puntas negras comparten malla. Se repliegan
 * sobre la nuca cuando el ave se inclina o empieza a batir las alas. */
function penacho(cabeza: T.Group) {
  const { pieza: p, reunir, bola, cubo } = tallerDePiezas();
  const elipse = new T.IcosahedronGeometry(0.5, 1);
  p(teja, 0, 0.065, 0, 0.014, 0.134, 0.009, elipse);
  p(ocre, 0, 0.115, 0, 0.022, 0.111, 0.011, elipse);
  p(cera, 0, 0.149, 0, 0.021, 0.022, 0.012, elipse);
  p(tinta, 0, 0.176, 0, 0.021, 0.046, 0.013, elipse);
  const g = new T.Group();
  reunir(g, false);
  const { geometry, material } = g.children[0] as T.Mesh;
  const plumas = new T.InstancedMesh(geometry, material, 11);
  plumas.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const m = new T.Object3D();
  cabeza.add(plumas);
  for (const a of [cubo, bola, elipse]) a.dispose();
  let antes = -1;
  return (f: number) => {
    if (antes === f) return;
    for (let i = 0; i < 11; i++) {
      const u = i * 0.1;
      m.position.set(0.017 - 0.056 * u, 0.036 - 0.015 * u, i % 2 ? 0.004 : -0.004);
      m.rotation.z = lerp(1.386 + 0.317 * u, -0.297 + 2.034 * u, f);
      m.scale.set(1, 0.741 + 0.264 * sin(PI * u) + 0.073 * u, 1);
      m.updateMatrix();
      plumas.setMatrixAt(i, m.matrix);
    }
    plumas.instanceMatrix.needsUpdate = true;
    plumas.computeBoundingSphere();
    antes = f;
  };
}

/** Eje longitudinal +X. El brazo y la mano pliegan por separado. Las
 * franjas cruzan las remeras y continúan visibles a ambos lados. */
export function modeloTabobo() {
  const { pieza: p, reunir, bola, cubo } = tallerDePiezas();
  const raiz = new T.Group();
  raiz.name = REYES.tabobo.nombre;
  const ovalo = new T.IcosahedronGeometry(0.5, 1);
  const cuerpo = grupo(raiz, 0, 0.151);
  p(teja, -0.016, 0, 0, 0.241, 0.159, 0.14, ovalo);
  p(arena, 0.056, 0.031, 0, 0.183, 0.163, 0.139, ovalo, 0, 0, 0.559);
  p(palido, -0.003, -0.036, 0, 0.211, 0.098, 0.128, ovalo);
  p(pardo, -0.084, 0.033, 0, 0.128, 0.081, 0.109, ovalo);
  p(hollin, -0.117, 0.011, 0, 0.082, 0.061, 0.099, ovalo);
  for (const x of [-0.133, -0.106, -0.079]) p(cera, x, 0.059, 0, 0.012, 0.013, 0.089, bola, 0, 0, 0.346);
  reunir(cuerpo, false);
  const cola = grupo(cuerpo, -0.083, 0.019);
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.045;
    p(tinta, -0.098, 0, 0.154 * a, 0.205, 0.013, 0.029, ovalo, 0, a);
    p(cera, -0.107, -0.001, 0.162 * a, 0.039, 0.017, 0.031, ovalo, 0, a);
  }
  reunir(cola, false);
  const cabeza = grupo(cuerpo, 0.102, 0.087);
  p(ocre, -0.016, -0.026, 0, 0.103, 0.139, 0.11, ovalo, 0, 0, 0.351);
  p(ocre, 0.004, 0.003, 0, 0.152, 0.129, 0.125, ovalo);
  p(teja, -0.043, 0.017, 0, 0.074, 0.083, 0.093, ovalo);
  p(arena, 0.028, -0.02, 0, 0.092, 0.084, 0.106, ovalo);
  for (const l of [-1, 1]) {
    p('#eda462', 0.012, -0.002, l * 0.054, 0.063, 0.042, 0.021, ovalo);
    p('#291a19', 0.018, 0.006, l * 0.058, 0.028, 0.029, 0.015, ovalo);
    p('#070e1a', 0.019, 0.008, l * 0.063, 0.02, 0.023, 0.011, ovalo);
    p('#fff7e2', 0.024, 0.013, l * 0.068, 0.007, 0.008, 0.004, bola);
    p(cobre, -0.012, -0.014, l * 0.061, 0.031, 0.006, 0.003, bola, 0, 0, 0.335);
  }
  reunir(cabeza, false);
  const abanico = penacho(cabeza);
  const mandibula = grupo(cabeza, 0.046, -0.016);
  // El borde superior describe una curva suave desde la base clara.
  for (const l of [-1, 1]) {
    const g = l > 0 ? cabeza : mandibula;
    for (let i = 0; i < 13; i++) {
      const u = (i + 0.5) / 13,
        x = 0.046 + 0.167 * u,
        y = -0.016 + 0.011 * l * (1 - u) - 0.039 * u * u;
      p(
        i < 2 ? cobre : i < 5 ? punta : tinta,
        x - (l < 0 ? 0.046 : 0),
        y + (l < 0 ? 0.016 : 0),
        0,
        0.017,
        0.016 - 0.011 * u,
        0.024 - 0.018 * u,
        cubo,
        0,
        0,
        -0.434 * u - l * 0.051,
      );
    }
    reunir(g, false);
  }
  const alas = [-1, 1].map(l => {
    const brazo = grupo(cuerpo, 0.049, 0.008, 0.051 * l),
      mano = grupo(brazo, 0, 0, 0.248 * l);
    p(hollin, -0.059, 0, 0.123 * l, 0.237, 0.056, 0.337, ovalo);
    p(pardo, 0.01, 0.009, 0.083 * l, 0.143, 0.057, 0.198, ovalo);
    for (let i = 0; i < 8; i++) {
      const z = l * (0.021 + i * 0.031);
      p(tinta, -0.063, 0, z, 0.279, 0.023, 0.049, ovalo, 0, 0.12 * l);
      for (const x of [-0.164, -0.083, -0.018, 0.037]) p(cera, x, 0.003, z, 0.027, 0.035, 0.045, ovalo);
    }
    reunir(brazo, false);
    for (let i = 0; i < 10; i++) {
      const x = -0.164 + i * 0.0246,
        r = i / 9;
      const largo = 0.166 + 0.184 * sin(PI * (0.027 + 0.86 * r));
      const a = (r - 0.62) * 0.44;
      for (const [f, d, color] of [
        [0.49, 1.073, hollin],
        [0.164, 0.158, cera],
        [0.481, 0.102, cera],
        [0.961, 0.055, tinta],
      ] as const) {
        p(
          color,
          x + f * largo * sin(a),
          0.002,
          f * l * largo * cos(a),
          0.058,
          color === cera ? 0.023 : 0.017,
          d * largo,
          ovalo,
          0,
          a * l,
        );
      }
    }
    reunir(mano, false);
    return (k: number, batir: number) => {
      brazo.scale.set(0.413 + 0.587 * k, 0.69 + 0.31 * k, 0.413 + 0.587 * k);
      brazo.rotation.set(-l * k * (0.198 + 0.934 * batir), -l * (1.548 - 1.534 * k), 1.436 * (1 - k));
      mano.rotation.x = l * k * (0.21 - 0.194 * batir);
      mano.rotation.y = -l * (0.017 + 0.143 * k * (1 - batir));
      mano.rotation.z = k * batir * 0.169;
    };
  });

  const patas = [-1, 1].map(l => {
    const pie = grupo(raiz, 0, 0, 0.033 * l);
    for (const i of [-1, 0, 1]) p(punta, 0.016, 0.005, i * 0.01, 0.052, 0.009, 0.009, cubo, 0, -0.353 * i);
    p(pardo, -0.012, 0.006, 0, 0.029, 0.009, 0.009, cubo);
    reunir(pie, false);
    const tramo = () => {
      const eje = grupo(raiz, 0, 0, 0.033 * l);
      p('#845141', 0.5, 0, 0, 1, 0.013, 0.012, cubo);
      reunir(eje, false);
      return (x: number, y: number, a: number, b: number) => {
        eje.position.x = x;
        eje.position.y = y;
        eje.rotation.z = atan2(b - y, a - x);
        eje.scale.x = hypot(a - x, b - y);
      };
    };
    const muslo = tramo(),
      tarso = tramo();
    return (y: number, k: number) => {
      const x = l * 0.019 - k * 0.073;
      pie.position.set(x, k * 0.092, 0.033 * l);
      pie.rotation.z = -0.506 * k;
      const a = x * 0.5 - 0.029,
        b = y * 0.377 + k * 0.028;
      tarso(x, pie.position.y + 0.007, a, b);
      muslo(a, b, -0.012, y - 0.038);
    };
  });
  cubo.dispose();
  bola.dispose();
  ovalo.dispose();
  const circulo = new T.CircleGeometry(1, 16),
    col = new Float32Array(circulo.attributes.position.count * 4);
  col[3] = 0.411;
  circulo.setAttribute('color', new T.BufferAttribute(col, 4));
  const sombra = new T.Mesh(circulo, new T.MeshBasicMaterial({ transparent: true, vertexColors: true, depthWrite: false }));
  sombra.scale.set(0.269, 0.11, 1);
  sombra.rotation.x = -PI / 2;
  sombra.position.y = 0.006;
  raiz.add(sombra);
  function mover(a: GestoTabobo) {
    const { x, y, z, tiempo: t, voz, picar, apertura: k } = a;
    raiz.position.set(x, y, z);
    raiz.rotation.y = a.rumbo;
    const h = 0.151 - 0.022 * picar + 0.003 * sin(4.196 * t) + 0.009 * voz;
    cuerpo.position.y = h;
    cuerpo.rotation.x = a.peralte;
    cola.rotation.z = -0.147 + 0.123 * k + 0.099 * picar + 0.052 * sin(6.133 * t);
    cola.scale.z = 1 + 0.741 * k;
    cabeza.rotation.y = (0.184 * sin(4.761 * t) + 0.128 * sin(7.624 * t)) * (1 - picar) * (1 - k);
    cabeza.position.y = 0.087 + 0.021 * picar + 0.015 * voz;
    cabeza.rotation.z = 0.041 * sin(5.761 * t) * (1 - picar) - 0.768 * picar + 0.139 * voz - a.cabeceo * 0.61;
    mandibula.rotation.z = -0.183 * voz - 0.032 * picar;
    let giro = 0.031 + 0.049 * voz + a.cabeceo - 0.643 * picar;
    if (picar > 0) {
      const u = cabeza.rotation.z;
      const dx = 0.102 + (0.213 * cos(u) + 0.057 * sin(u)) * cos(cabeza.rotation.y);
      const dy = cabeza.position.y + 0.213 * sin(u) - 0.057 * cos(u);
      const tope = Math.asin((0.006 - h) / hypot(dx, dy)) - atan2(dy, dx);
      giro = max(giro, tope);
    }
    cuerpo.rotation.z = giro;
    abanico(a.cresta);
    for (const f of alas) f(k, a.aleteo);
    for (const f of patas) f(h, k);
    sombra.visible = !!a.apoyo;
  }
  return { raiz, mover };
}
