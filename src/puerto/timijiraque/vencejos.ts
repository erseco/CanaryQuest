import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { TIMIJIRAQUE } from '../../data/dialogos';
import { tallerDePiezas } from '../piezas';
import { parte, relojAnimal, type Observacion } from '../observar-animal';
const { sin, cos, hypot, atan2, PI, abs } = Math;
const r = T.MathUtils.smoothstep;
export const VUELTA = 7.216;
export const POSICIONES = [0, 3.396, 3.496, 1.731];
/** El ave sigue la tangente de la curva. En los dos extremos se
 * inclina hacia la vía y sale del viraje con un breve tren de aleteos. */
export function vuelo(t: number) {
  const u = t % VUELTA,
    a = (u * 2 * PI) / VUELTA;
  const x = 18.487 + 4.817 * sin(a),
    dx = 4.817 * cos(a);
  const z = -14.869 + 2.493 * cos(a) - 0.245 * (x - 18.487),
    dz = -2.493 * sin(a) - 0.245 * dx;
  const y = 7.066 + 0.852 * sin(a - 0.353) - 0.357 * sin(2 * a + 0.591);
  const dy = 0.852 * cos(a - 0.353) - 0.714 * cos(2 * a + 0.591);
  const rumbo = -atan2(dz, dx),
    picado = atan2(dy, hypot(dx, dz));
  const giro = r(abs(sin(a)), 0.63, 0.982);
  const ataque = r(u, 2.447, 2.839) - r(u, 3.882, 4.564) + r(u, 5.568, 5.964) - r(u, 6.239, 6.815);
  const fase = 2 * PI * (u - 3.396) * 5;
  const golpe = cos(fase);
  const brazo = 0.139 + 0.201 * giro + ataque * (0.614 * golpe - 0.075);
  const punta = -0.104 - giro * 0.113 + ataque * (0.413 * sin(fase - 0.358) - 0.212);
  const pose = giro > 0.69 ? 3 : ataque > 0.451 ? (golpe > 0.047 ? 1 : 2) : 0;
  return { x, y, z, rumbo, picado, alabeo: 0.14 + 0.811 * giro, brazo, punta, pose, ataque };
}
const dorsal = '#3b3038',
  sombra = '#281f2a',
  dorso = '#49434e',
  ala = '#342e39',
  pardo = '#564c52';
// Secciones aerodinámicas desde el hombro hasta la punta en hoz.
// Cada sección describe el alcance, el borde de ataque, el de salida y el grosor.
type Perfil = [number, number, number, number];
function plumaje(padre: T.Group, l: number, filas: Perfil[], punta = false) {
  const v: number[] = [],
    col: number[] = [],
    ind: number[] = [];
  const tintes = punta
    ? ['#554c54', '#443944', '#382e39', '#302831', '#2b2530', '#382f3e']
    : ['#6a5a58', '#564950', '#43353d', '#3a2f3c', '#352d38', '#42363a'];
  const dorso = [0, 0.073, 0.27, 0.54, 0.79, 1];
  for (const [j, [z, x, b, h]] of filas.entries()) {
    for (const lado of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const u = dorso[i];
        const p = v.length / 3;
        v.push(x + (b - x) * u, h * lado * sin(Math.sqrt(u) * PI), l * z);
        const t = new T.Color(tintes[i]).multiplyScalar(lado === -1 ? 0.782 : 1 + (j % 2) * 0.064);
        col.push(t.r, t.g, t.b);
        if (i && j) ind.push(p - 13, p - 12, p, p, p - 1, p - 13);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setIndex(ind);
  g.computeVertexNormals();
  const plumaje = new T.Mesh(
    g,
    new T.MeshStandardMaterial({ roughness: 0.851, side: T.DoubleSide, vertexColors: true }),
  );
  padre.add(plumaje);
}
export function figuraVencejo(indice = 0) {
  const cuerpo = new T.Group();
  const { pieza: p, reunir, bola } = tallerDePiezas();
  const ovo = new T.IcosahedronGeometry(0.5, indice ? 0 : 1);
  cuerpo.name = TIMIJIRAQUE.vencejo.nombre;
  const b = parte(cuerpo, 0, 0);
  p(dorsal, 0, 0, 0, 0.379, 0.127, 0.13, ovo);
  p(pardo, 0.027, -0.022, 0, 0.253, 0.107, 0.116, ovo);
  p(dorso, 0.114, 0.018, 0, 0.146, 0.119, 0.133, ovo);
  p('#92796a', 0.128, -0.018, 0, 0.093, 0.069, 0.09, ovo);
  p('#554345', 0.153, 0.014, 0, 0.108, 0.073, 0.114, ovo);
  p('#17151f', 0.199, 0.01, 0, 0.053, 0.019, 0.053, bola);
  p(sombra, -0.131, 0.004, 0, 0.165, 0.074, 0.073, ovo);
  for (const l of [-1, 1]) {
    p('#151320', 0.151, 0.027, l * 0.052, 0.029, 0.029, 0.018, ovo);
    p('#ffe4bb', 0.154, 0.033, l * 0.061, 0.007, 0.007, 0.006, bola);
    p(sombra, 0.019, 0.048, l * 0.034, 0.237, 0.038, 0.045, ovo, 0, -l * 0.109, 0.029);
  }
  reunir(b, false);
  const alas = [-1, 1].map(l => {
    const cola = parte(cuerpo, -0.156, 0.009, 0.019 * l);
    for (let j = 0; j < 4; j++)
      p(
        j % 2 ? dorso : ala,
        -0.067 - 0.009 * j,
        0,
        j * 0.011 * l,
        0.168 + 0.036 * j,
        0.012,
        0.03,
        ovo,
        0,
        j * l * 0.047,
        0.034,
      );
    reunir(cola, false);
    const raiz = parte(cuerpo, 0.039, 0.012, l * 0.039);
    plumaje(raiz, l, [
      [-0.012, 0.052, -0.107, 0.023],
      [0.029, 0.064, -0.127, 0.026],
      [0.087, 0.083, -0.119, 0.024],
      [0.137, 0.096, -0.09, 0.019],
      [0.192, 0.101, -0.071, 0.017],
      [0.243, 0.096, -0.064, 0.014],
    ]);
    const extremo = parte(raiz, 0.076, 0, l * 0.242);
    plumaje(
      extremo,
      l,
      [
        [-0.014, 0.021, -0.139, 0.014],
        [0.017, 0.018, -0.141, 0.014],
        [0.067, 0.006, -0.148, 0.013],
        [0.114, -0.015, -0.154, 0.013],
        [0.176, -0.052, -0.171, 0.011],
        [0.237, -0.095, -0.193, 0.009],
        [0.287, -0.14, -0.216, 0.007],
        [0.331, -0.188, -0.241, 0.006],
        [0.369, -0.25, -0.268, 0.004],
        [0.381, -0.287, -0.289, 0.001],
      ],
      true,
    );
    return { raiz, extremo, l, cola };
  });
  ovo.dispose();
  function volar(v: ReturnType<typeof vuelo>) {
    cuerpo.rotation.set(-v.alabeo, v.rumbo, v.picado, 'YZX');
    for (const { raiz, extremo, l, cola } of alas) {
      raiz.rotation.x = -l * v.brazo;
      extremo.rotation.x = -l * v.punta;
      extremo.rotation.y = l * 0.052 * (v.ataque - 0.5);
      cola.rotation.y = l * (0.173 + 0.192 * v.alabeo);
      cola.rotation.z = -v.picado * 0.131;
    }
  }
  return { cuerpo, volar };
}
function vencejo(o: Obras, indice: number) {
  const { cuerpo, volar } = figuraVencejo(indice);
  cuerpo.traverse(a => {
    if (a instanceof T.Mesh) o.marcar(cuerpo.name, a);
  });
  o.t.escena.add(cuerpo);
  cuerpo.scale.setScalar(indice ? 0.731 : 1);
  return (s: number) => {
    const v = vuelo(s);
    cuerpo.position.set(v.x + indice * 0.131, v.y + indice * 0.513, v.z + indice * 0.853);
    volar(v);
    return v;
  };
}
export function bando(o: Obras) {
  const guiado = vencejo(o, 0),
    otras = [vencejo(o, 1), vencejo(o, 2)];
  const tiempo = relojAnimal(POSICIONES);
  return (dt: number, reducir: boolean, mirar: Observacion) => {
    const t = tiempo(dt, reducir, mirar),
      v = guiado(t);
    for (const [i, otra] of otras.entries()) otra(t + VUELTA - 0.484 - i * 0.653);
    if (mirar && !reducir) mirar.pose = v.pose;
    return { ...v, t };
  };
}
