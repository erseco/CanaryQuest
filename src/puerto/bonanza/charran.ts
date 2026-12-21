import * as T from 'three';
import { BONANZA } from '../../data/dialogos';
import { local, EJE } from '../sitios/bonanza-plano';
import type { Obras } from '../sitios/pinar-taller';
import { tallerDePiezas } from '../piezas';
import { parte, relojAnimal, type Observacion } from '../observar-animal';

const { cos, hypot, atan2, PI, min, max } = Math;
const r = T.MathUtils.smoothstep;
export const VUELTA = 14.32,
  CHAPUZON = 5.057;
export const POSES = [11.74, 3.862, 4.918, 5.731];
// Tiempo, avance a lo largo del dique, altura y distancia a su cara de mar.
// Las tres últimas columnas son velocidades. Al cernirse, el ave corrige
// la posición con las alas antes de plegarlas y caer sobre el pececillo.
const PASOS = [
  [0, -6.812, 4.946, 6.465, 0, -0.441, 2.447],
  [2.364, -2.841, 4.294, 10.147, 2.746, 0.427, 0.623],
  [3.49, -1.314, 4.581, 10.435, 0.265, -0.064, 0.051],
  [4.255, -1.133, 4.518, 10.468, 0.316, -0.273, 0.064],
  [4.912, -0.411, 1.493, 10.52, 1.492, -9.821, 0.063],
  [CHAPUZON, -0.169, 0.149, 10.532, 1.55, -4.025, 0.057],
  [5.134, -0.029, 0.075, 10.537, 1.789, 1.279, 0.066],
  [5.894, 1.667, 2.38, 10.487, 2.494, 2.937, -0.343],
  [7.56, 5.465, 4.246, 9.296, 1.972, 0.212, -1.617],
  [9.07, 6.961, 3.816, 6.437, -0.194, -0.616, -1.92],
  [11.729, 0.252, 4.393, 4.444, -3.993, 0.951, 0.063],
  [VUELTA, -6.812, 4.946, 6.465, 0, -0.441, 2.447],
];
export function vuelo(segundos: number) {
  const t = ((segundos % VUELTA) + VUELTA) % VUELTA;
  let i = 1;
  while (i < PASOS.length - 1 && PASOS[i][0] < t) i++;
  const a = PASOS[i - 1],
    b = PASOS[i],
    h = b[0] - a[0],
    s = (t - a[0]) / h;
  const k = s * s * (3 - 2 * s);
  const valor = (e: number) => a[e] + (b[e] - a[e]) * k + h * s * (1 - s) * ((1 - s) * a[e + 3] - s * b[e + 3]);
  const vel = (e: number) =>
    (6 * s * (1 - s) * (b[e] - a[e])) / h + (1 - s) * (1 - 3 * s) * a[e + 3] + s * (3 * s - 2) * b[e + 3];
  const [x, y, z] = local(valor(1), valor(2), valor(3));
  const u = vel(1),
    v = vel(2),
    w = vel(3);
  const hover = r(t, 2.062, 3.112) - r(t, 4.228, 4.55);
  const entrada = r(t, 4.32, 4.814) - r(t, 5.156, 5.443);
  const salida = r(t, 5.125, 5.573) - r(t, 6.551, 7.57);
  const aleteo = min(
    1,
    hover + salida + 0.684 * (r(t, 8, 8.52) - r(t, 9.913, 10.883)) + 0.634 * (r(t, 0.482, 1.04) - r(t, 1.782, 2.268)),
  );
  const fase = 2 * PI * (t - 3.862) * 4.862;
  const viraje = 1 - r(hypot(u, w), 0.843, 3.817);
  const rumbo = EJE.angulo - atan2(w, u);
  const tangente = atan2(v, max(0.698, hypot(u, w))) * (1 - 0.746 * hover);
  // La cabeza sale antes que la cola. Extender el giro unas décimas
  // a ambos lados de la superficie evita invertir el cuerpo de golpe.
  const bajo = r(t, 4.723, 4.918) - r(t, 5.33, 5.51);
  const picado = tangente * (1 - bajo) + (-1.367 + 2.275 * r(t, 4.959, 5.357)) * bajo;
  const alabeo = -(0.081 + 0.504 * viraje) * (1 - hover) * (1 - entrada) * (1 - salida);
  const brazo = 0.134 + viraje * 0.154 + aleteo * (0.146 + 0.821 * cos(fase)) - 0.346 * entrada;
  const mano = -0.167 + aleteo * (0.483 * cos(fase - 1.621) - 0.131) - entrada * 0.144;
  const pose = entrada > 0.436 ? 2 : salida > 0.324 ? 3 : hover > 0.46 ? 1 : 0;
  return { x, y, z, rumbo, picado, alabeo, pose, brazo, mano, hover, entrada, salida, aleteo };
}

const blanco = '#fff6e5',
  marfil = '#fff9ee',
  gris = '#d4dbdf',
  sombra = '#9ba9bf',
  negro = '#171725',
  patas = '#e45131';
export function figuraCharran() {
  const cuerpo = new T.Group();
  cuerpo.name = BONANZA.charran.nombre;
  const { pieza: p, reunir, bola } = tallerDePiezas();
  const ovo = new T.IcosahedronGeometry(0.5, 2);
  const pico = new T.CylinderGeometry(0.062, 0.5, 1, 7);
  const cabeza = parte(cuerpo, 0.185, 0.054),
    pecho = parte(cuerpo, 0, 0);
  p(gris, -0.019, 0.011, 0, 0.574, 0.217, 0.198, ovo);
  p(blanco, 0.068, -0.024, 0, 0.444, 0.211, 0.193, ovo);
  p(marfil, 0.148, 0.029, 0, 0.259, 0.195, 0.16, ovo, 0, 0, 0.497);
  p(gris, -0.191, 0.019, 0, 0.299, 0.129, 0.114, ovo);
  for (const l of [-1, 1]) {
    p(patas, -0.149, -0.077, l * 0.033, 0.161, 0.019, 0.018, bola, 0, 0.051 * l, 0.062);
    p(patas, -0.216, -0.079, l * 0.042, 0.084, 0.013, 0.043, bola);
    p(sombra, -0.107, 0.018, l * 0.073, 0.315, 0.056, 0.053, ovo, 0, -0.121 * l, 0.024);
  }
  reunir(pecho, false);
  p(marfil, 0.058, 0.032, 0, 0.209, 0.178, 0.168, ovo);
  p(negro, 0.044, 0.077, 0, 0.234, 0.116, 0.178, ovo, 0, 0, 0.062);
  p(negro, -0.033, 0.061, 0, 0.155, 0.095, 0.134, ovo, 0, 0, 0.245);
  p('#ed3c1f', 0.198, 0.022, 0, 0.061, 0.216, 0.054, pico, 0, 0, -1.62);
  p('#ff7a28', 0.187, 0.031, 0, 0.189, 0.016, 0.026, ovo, 0, 0, -0.066);
  p(negro, 0.299, 0.014, 0, 0.018, 0.076, 0.017, pico, 0, 0, -1.658);
  for (const l of [-1, 1]) {
    p(negro, 0.091, 0.046, 0.069 * l, 0.079, 0.047, 0.047, ovo);
    p('#54312f', 0.092, 0.044, 0.086 * l, 0.033, 0.036, 0.018, ovo);
    p('#0d0e17', 0.093, 0.044, 0.09 * l, 0.031, 0.031, 0.018, ovo);
    p('#fffccf', 0.097, 0.05, 0.099 * l, 0.009, 0.009, 0.006, bola);
  }
  reunir(cabeza, false);
  const alas = [-1, 1].map(l => {
    const raiz = parte(cuerpo, 0.047, 0.037, l * 0.066),
      mano = parte(raiz, 0.075, 0, l * 0.331),
      cola = parte(cuerpo, -0.222, 0.017, l * 0.019);
    for (let j = 0; j < 5; j++) {
      const x = -0.096 - 0.019 * j;
      p(
        j === 4 ? blanco : gris,
        x,
        0,
        l * (0.018 * j),
        0.225 + 0.044 * j,
        0.021,
        0.063,
        bola,
        0,
        l * j * 0.034,
        0.016,
      );
    }
    reunir(cola, false);
    p(gris, -0.027, 0, l * 0.158, 0.21, 0.068, 0.418, ovo, -l * 0.037, l * 0.233, 0.056);
    for (let j = 0; j < 9; j++) {
      const f = j / 8;
      p(
        j % 2 ? '#bccad7' : gris,
        -0.081 + 0.088 * f,
        -0.011,
        l * (0.026 + 0.036 * j),
        0.249 - 0.042 * f,
        0.029,
        0.081,
        bola,
        0,
        l * (0.259 + 0.184 * f),
        0.067,
      );
      p(blanco, 0.036 + 0.088 * f, 0.007, l * (0.029 + 0.036 * j), 0.104, 0.043, 0.082, bola, 0, l * 0.305, 0.018);
    }
    p(gris, 0.039, 0.005, l * 0.285, 0.176, 0.041, 0.186, ovo, 0, l * 0.15);
    reunir(raiz, false);
    for (let j = 0; j < 10; j++) {
      const f = j / 9;
      const color = j >= 8 ? '#4a5063' : j > 5 ? '#8594ae' : j % 2 ? sombra : gris;
      const w = 0.193 + 0.368 * f;
      p(color, -0.067 - 0.018 * j, 0, l * (0.043 + 0.0158 * j), 0.071, 0.024, w, bola, 0, -l * (1.398 - 0.895 * f));
    }
    p(gris, -0.021, 0.001, l * 0.054, 0.147, 0.037, 0.179, ovo, 0, -l * 0.221);
    p('#e9eef0', -0.093, 0.012, l * 0.183, 0.12, 0.038, 0.503, ovo, 0, -l * 0.516);
    p('#a5b1c2', -0.151, 0.009, l * 0.296, 0.055, 0.022, 0.256, ovo, 0, -l * 0.597);
    reunir(mano, false);
    return { l, raiz, mano, cola };
  });
  ovo.dispose();
  pico.dispose();
  function volar(v: ReturnType<typeof vuelo>) {
    cuerpo.rotation.set(v.alabeo, v.rumbo, v.picado, 'YZX');
    cabeza.rotation.z = -0.131 - v.hover * 0.836 - v.entrada * 0.156 - 0.411 * v.picado * v.salida;
    cabeza.rotation.x = -v.alabeo * 0.524;
    for (const { l, raiz, mano, cola } of alas) {
      raiz.rotation.set(-l * v.brazo, -l * v.entrada * 1.024, -0.168 * v.entrada, 'YXZ');
      mano.rotation.set(-l * v.mano, -l * (0.123 + 0.243 * v.entrada - 0.157 * v.salida), 0.12 * v.entrada, 'YXZ');
      cola.rotation.y = l * (0.161 + 0.217 * v.hover + 0.341 * v.salida - 0.134 * v.entrada);
      cola.rotation.z = 0.074 - 0.141 * v.hover + 0.252 * v.salida;
    }
  }
  return { cuerpo, cabeza, volar };
}

export function charran(o: Obras) {
  const { cuerpo, volar } = figuraCharran();
  cuerpo.traverse(a => {
    if (a instanceof T.Mesh) o.marcar(cuerpo.name, a);
  });
  o.t.escena.add(cuerpo);
  const reloj = relojAnimal(POSES);
  return (dt: number, reducir: boolean, mirar: Observacion) => {
    const t = reloj(dt, reducir, mirar),
      v = vuelo(t);
    cuerpo.position.set(v.x, v.y, v.z);
    volar(v);
    if (mirar && !reducir) mirar.pose = v.pose;
    return { ...v, t };
  };
}
