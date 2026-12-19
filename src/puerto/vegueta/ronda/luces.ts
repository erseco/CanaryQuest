import * as T from 'three';
import { col, fila, type Can } from '../../../sistemas/ParejasSantaAna';
import type { RondaCanes } from '../../../sistemas/RondaCanes';
import { cuenta } from '../../teide/disco/chispas';
import { tallerDePiezas } from '../../piezas';
import type { plazaSonada } from './plazas';
const { PI, cos, sin } = Math;
export const TINTAS = ['#ffe453', '#67fffe'];

function baldosa(astro: Can, meta: boolean) {
  const { pieza: p, reunir } = tallerDePiezas();
  const g = new T.Group();
  const piedra = new T.CylinderGeometry(0.5, 0.5, 1, 24);
  const aro = new T.TorusGeometry(0.426, 0.036, 6, 24);
  const luz = TINTAS[astro],
    oscuro = astro ? '#123960' : '#742d35';
  if (meta) {
    p('#342e50', 0, 0.046, 0, 0.98, 0.109, 0.98, piedra);
    p(oscuro, 0, 0.114, 0, 0.81, 0.072, 0.81, piedra);
    p(luz, 0, 0.134, 0, 1.05, 1.05, 1, aro, -PI / 2);
  } else {
    p('#293759', 0, 0.038, 0, 0.765, 0.092, 0.765, undefined, 0, 0.785);
    p(oscuro, 0, 0.083, 0, 0.617, 0.031, 0.617, undefined, 0, 0.785);
  }
  const v = meta ? 0.166 : 0.127;
  if (astro) {
    p(luz, 0, v, 0, 0.568, 0.021, 0.568, piedra);
    p(oscuro, 0.117, v + 0.018, -0.077, 0.493, 0.025, 0.486, piedra);
    p(luz, 0.174, v + 0.046, -0.06, 0.116, 0.01, 0.111, undefined, 0, 0.78);
  } else {
    p(luz, 0, v, 0, 0.323, 0.033, 0.323, piedra);
    for (let k = 0; k < 8; k++) {
      const a = (k * PI) / 4;
      p(luz, 0.269 * cos(a), v, 0.269 * sin(a), 0.133, 0.032, 0.061, undefined, 0, -a);
    }
  }
  if (!meta)
    for (let k = 0; k < 4; k++) {
      const a = PI * (k + 0.5) * 0.5;
      p(luz, 0.352 * cos(a), 0.094, 0.352 * sin(a), 0.038, 0.017, 0.716, undefined, 0, -a);
    }
  reunir(g, false);
  piedra.dispose();
  aro.dispose();
  const pintura = (g.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>).material;
  pintura.emissive.set(luz);
  pintura.emissiveIntensity = 0.093;
  return { g, pintura };
}

/** Mancha de luz o de oclusión con caída hasta el borde. Todas las
 * manchas de un mismo tono se dibujan en una sola llamada. */
function halos(
  escena: T.Scene,
  color: string,
  opacidad: number,
  r: number,
  centros: { x: number; z: number }[],
  altura: number,
  frontal = false,
) {
  if (!centros.length) return;
  const forma = new T.CircleGeometry(r, 20).rotateX(frontal ? -0.91 : -PI / 2);
  const n = forma.attributes.position.count;
  const colores = new T.BufferAttribute(new Float32Array(4 * n), 4);
  for (let i = 0; i < n; i++) colores.setXYZW(i, 1, 1, 1, i === 0 ? opacidad : 0);
  forma.setAttribute('color', colores);
  const m = new T.InstancedMesh(
    forma,
    new T.MeshBasicMaterial({ color, transparent: true, vertexColors: true, depthWrite: false }),
    centros.length,
  );
  const pose = new T.Matrix4();
  centros.forEach((v, i) => m.setMatrixAt(i, pose.makeTranslation(v.x, altura, v.z)));
  escena.add(m);
}

export function lucecillas(escena: T.Scene, j: RondaCanes, patio: ReturnType<typeof plazaSonada>) {
  const astros = [...j.datos.losa].flatMap((c, i) => {
    if (!'sSmM'.includes(c)) return [];
    const a: Can = c.toLowerCase() === 's' ? 0 : 1,
      meta = c === c.toUpperCase();
    const b = baldosa(a, meta);
    b.g.position.set(col(i), 0, fila(i));
    escena.add(b.g);
    return [{ a, i, meta, ...b }];
  });
  const arriates = [...j.datos.losa].flatMap((b, i) => (b === '#' ? [{ x: col(i) + 0.126, z: fila(i) - 0.164 }] : []));
  halos(escena, '#21152e', 0.86, 1.116, arriates, 0.017);
  halos(escena, '#ffb04b', 0.431, 2.833, patio.faroles, 0.023);
  halos(escena, '#ffcb49', 0.377, 0.712, patio.faroles, 1.419, true);
  for (const a of [0, 1] as const)
    halos(
      escena,
      TINTAS[a],
      0.33,
      1.017,
      astros.filter(b => b.a === a).map(b => ({ x: col(b.i), z: fila(b.i) })),
      0.025,
    );
  const nubes = cuenta(105, '#647292'),
    chispas = cuenta(197, '#ffee99'),
    espuma = cuenta(98, '#8de6ed'),
    guia = cuenta(116, '#fffed9');
  const pasos = cuenta(12, '#5d536e'),
    luces = [nubes, chispas, espuma, guia, pasos];
  for (const c of luces) escena.add(c.g);
  const aro = new T.Mesh(
    new T.RingGeometry(0.459, 0.521, 32).rotateX(-PI / 2),
    new T.MeshBasicMaterial({ color: '#fff39d' }),
  );
  escena.add(aro);
  const punto = new T.Mesh(
    new T.RingGeometry(0.291, 0.336, 30).rotateX(-PI / 2),
    new T.MeshBasicMaterial({ color: '#fffbd2' }),
  );
  escena.add(punto);
  const flecha = new T.Mesh(new T.ConeGeometry(0.152, 0.236, 4).rotateX(PI), aro.material);
  escena.add(flecha);
  const subir = [0, 0];
  for (const a of [0, 1] as const) subir[a] = j.activa(a) ? 1 : 0;
  function camino(desde: number, serie: number[], t: number) {
    let a = desde;
    for (const b of serie) {
      const d = Math.hypot(col(a) - col(b), fila(a) - fila(b));
      for (let v = (0.732 * t) % 0.243; v < d; v += 0.243) {
        const u = v / d;
        guia.poner(
          col(a) + (col(b) - col(a)) * u,
          0.218 + (d > 1 ? 0.379 * sin(PI * u) : 0),
          fila(a) + (fila(b) - fila(a)) * u,
          0.059,
        );
      }
      a = b;
    }
  }
  function presentar(dt: number, t: number, reducido: boolean, activo: T.Vector3) {
    for (const a of [0, 1] as const) {
      const fin = j.activa(a) ? 1 : 0;
      subir[a] += (fin - subir[a]) * (reducido ? 1 : 1 - Math.exp(-dt * 19.4));
    }
    patio.puentes.visible = subir[0] > 0.066;
    patio.puentes.position.y = -0.552 * (1 - subir[0]);
    patio.rejas.position.y = -1.138 * subir[1];
    patio.rejas.visible = subir[1] < 0.935;
    aro.visible = !j.salida;
    flecha.visible = !j.salida && !j.paso;
    flecha.position.set(activo.x, activo.y + 1.329 + 0.03 * sin(t * 4.78), activo.z + 0.09);
    flecha.rotation.y = t * 1.521;
    aro.position.set(activo.x, 0.266, activo.z);
    aro.scale.setScalar(1 + 0.036 * sin(t * 4.78));
    aro.material.color.set(TINTAS[j.turno]);
    for (const b of astros) {
      const pulsada = j.activa(b.a) && j.patas[b.a] === b.i;
      b.pintura.emissiveIntensity = pulsada ? 0.41 : 0.057 + 0.032 * cos(t * 5.1);
      b.g.position.y = pulsada ? -0.036 : 0;
      if (pulsada) {
        const estrella = b.a === 0 ? chispas : espuma;
        for (let k = 0; k < 12; k++) {
          const a = k * 2.39 + t;
          estrella.poner(
            col(b.i) + 0.44 * sin(a),
            0.211 + ((0.893 * t + 0.486 * k) % 1.056),
            fila(b.i) + 0.443 * cos(a),
            0.052,
          );
        }
      }
    }
    const ayuda = j.pista;
    if (ayuda) camino(j.patas[ayuda.quien], ayuda.pasos, t);
    else if (j.camino.length) camino(j.paso?.hasta ?? j.patas[j.turno], j.camino, t);
    const fin = ayuda?.pasos.at(-1) ?? j.camino.at(-1);
    punto.visible = fin !== undefined;
    if (fin !== undefined) punto.position.set(col(fin), 0.205, fila(fin));
    for (const [k, i] of j.huellas.entries()) {
      for (const s of [-1, 1]) pasos.poner(col(i) + s * 0.103, 0.019, fila(i) + s * 0.082, 0.026 + 0.018 * k);
    }
    for (const f of patio.faroles) {
      for (let k = 0; k < 6; k++) {
        const a = 2.39 * k + t;
        chispas.poner(
          f.x + 0.284 * sin(a),
          0.961 + ((0.698 * t + 0.686 * k) % 1.07),
          f.z + 0.266 * cos(a),
          0.028 + 0.013 * cos(a),
        );
      }
    }
    if (subir[0] < 0.731)
      for (const i of patio.agua) {
        for (let k = 0; k < 4; k++) {
          const a = i * 4.21 + t * 3.85 + k * 1.63;
          espuma.poner(col(i) + 0.273 * cos(a), -0.042, fila(i) + 0.311 * sin(a * 0.696), 0.035 + 0.021 * cos(a));
        }
      }
    for (let i = 0; i < 94; i++) {
      const a = i * 2.3999,
        r = 5.692 + i * 0.093;
      nubes.poner(4 + r * cos(a), -2.471 + 0.401 * sin(a + t), 3 + r * sin(a), 0.013 + 0.027 * cos(a * 3.6) ** 2);
    }
    if (j.salida)
      for (let k = 0; k < 90; k++) {
        const a = k * 2.3999 + t * 0.563;
        (k % 2 ? chispas : espuma).poner(
          4 + 4.659 * sin(a),
          0.477 + ((t * 0.689 + k * 0.733) % 2.026),
          3 + 3.47 * cos(a),
          0.045,
        );
      }
    for (const c of luces) c.presentar();
  }
  return presentar;
}
