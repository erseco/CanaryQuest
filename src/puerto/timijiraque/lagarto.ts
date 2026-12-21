import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { LAGARTO as sol } from '../sitios/timijiraque-plano';
import { TIMIJIRAQUE } from '../../data/dialogos';
import { parte, relojAnimal, type Observacion } from '../observar-animal';
import { tallerDePiezas } from '../piezas';
const { PI, cos, sin, abs } = Math;
const r = T.MathUtils.smoothstep;
export const VUELTA = 8.763;
export const POSICIONES = [0.146, 1.444, 2.185, 2.719];
export function paso(t: number) {
  const a = t % VUELTA;
  const u = r(a, 1.831, 2.563),
    v = r(a, 5.932, 6.75);
  const giro = r(a, 3.98, 4.736) - r(a, 7.823, 8.739);
  const corre = sin(PI * (u + v));
  const fase = (u + v) * PI * 6;
  const movimiento = abs(corre) ** 0.64;
  const lengua = r(a, 1.328, 1.431) - r(a, 1.448, 1.577) + r(a, 4.986, 5.091) - r(a, 5.117, 5.25);
  const curva = sin(fase) * movimiento;
  const vuelta = sin(PI * giro);
  const pose =
    movimiento > 0.213 ? 2 : lengua > 0.279 ? 1 : (a > 2.42 && a < 3.591) || (a > 6.56 && a < 7.639) ? 3 : 0;
  const x = sol.x + 0.021 * curva - 0.097 * vuelta,
    z = sol.z + 0.366 - 0.737 * (u - v);
  return { x, z, y: sol.y, rumbo: PI * (0.546 + 0.903 * giro), lengua, curva, fase, movimiento, pose, vuelta };
}
export function lagarto(o: Obras) {
  const { nombre } = TIMIJIRAQUE.lagarto;
  const base = o.tocar(nombre, '#c59871', sol.x, sol.y - 0.078, sol.z, 0.675, 0.156, 2.093);
  base.receiveShadow = true;
  const { pieza: p, reunir, bola } = tallerDePiezas();
  const animal = new T.Group();
  animal.name = nombre;
  const cuero = '#885534',
    negro = '#372428',
    linea = '#ffce78',
    cuello = '#ddab67';
  const redondo = new T.IcosahedronGeometry(0.5, 1);
  const cuerpo = parte(animal, 0, 0.074);
  function lomo(g: T.Group, x: number, w: number, h: number, l: number) {
    p(cuero, x, 0, 0, w, h, l, redondo);
    p(cuello, x, -0.021, 0, w * 0.914, h * 0.667, l * 0.854, redondo);
    for (const i of [-1, 1]) {
      p(negro, x, 0.012, l * i * 0.418, w * 0.842, h * 0.353, 0.026, redondo);
      p(linea, x, 0.026, l * i * 0.382, w * 0.919, h * 0.129, 0.026, redondo);
      for (let j = 0; j < 4; j++) p('#b77a3b', x + (j - 1.6) * w * 0.164, 0.041, i * 0.011, 0.016, 0.009, 0.009, bola);
    }
    reunir(g, false);
  }
  lomo(cuerpo, 0, 0.214, 0.086, 0.102);
  const pecho = parte(cuerpo, 0.063, 0);
  lomo(pecho, 0.063, 0.151, 0.078, 0.083);
  const grupa = parte(cuerpo, -0.073, -0.002);
  lomo(grupa, -0.044, 0.133, 0.077, 0.081);
  const cabeza = parte(pecho, 0.096, 0.011);
  p('#825534', 0.035, 0.007, 0, 0.149, 0.084, 0.093, redondo);
  p('#b07a4b', 0.081, 0.002, 0, 0.093, 0.058, 0.079, redondo);
  p('#f3bf7b', 0.067, -0.016, 0, 0.123, 0.039, 0.079, redondo);
  p(negro, 0.112, -0.004, 0, 0.039, 0.006, 0.052, redondo);
  for (const l of [-1, 1]) {
    p('#42241f', 0.024, 0.012, l * 0.041, 0.076, 0.031, 0.019, redondo);
    p(linea, 0.017, 0.024, l * 0.034, 0.102, 0.018, 0.02, redondo);
    p('#f2a742', 0.06, 0.02, l * 0.041, 0.032, 0.031, 0.016, redondo);
    p('#251c1b', 0.06, 0.02, l * 0.047, 0.02, 0.023, 0.009, redondo);
    p('#fffeee', 0.064, 0.024, l * 0.052, 0.006, 0.007, 0.004, bola);
    p(negro, 0.107, 0.013, l * 0.021, 0.012, 0.007, 0.01, redondo);
  }
  reunir(cabeza, false);
  const lengua = parte(cabeza, 0.11, -0.006);
  p('#cc5b48', 0.046, 0, 0, 0.094, 0.007, 0.011);
  for (const l of [-1, 1]) p('#ec826c', 0.103, 0, 0.008 * l, 0.039, 0.007, 0.006, bola, 0, -0.418 * l);
  reunir(lengua, false);
  const patas = [1, -1].flatMap(d =>
    [-1, 1].map(l => {
      const raiz = parte(d > 0 ? pecho : grupa, 0.044 * d, -0.016, l * 0.031);
      p(cuero, -d * 0.025, -0.013, l * 0.041, 0.036, 0.034, 0.116, redondo, l * 0.269, -d * l * 0.563, 0);
      reunir(raiz, false);
      const punta = parte(raiz, -d * 0.051, -0.026, l * 0.079);
      p('#8c572e', 0, 0, 0, 0.033, 0.031, 0.031, redondo);
      p('#a26936', d * 0.039, -0.013, l * 0.018, 0.108, 0.026, 0.027, redondo, 0, -d * l * 0.393, -d * 0.278);
      p('#855332', d * 0.079, -0.024, l * 0.031, 0.041, 0.016, 0.034, bola);
      for (let j = -2; j < 3; j++) {
        const a = j * 0.307;
        p(
          '#704635',
          d * 0.081 + 0.022 * cos(a),
          -0.0262,
          l * (0.031 + 0.037 * sin(a)),
          0.067 - 0.009 * abs(j),
          0.009,
          0.008,
          redondo,
          0,
          -l * a,
        );
      }
      reunir(punta, false);
      return { raiz, punta, l, d };
    }),
  );
  const cola: T.Group[] = [];
  for (let i = 0; i < 8; i++) {
    const g = parte(cola[i - 1] ?? grupa, i ? -0.057 : -0.079, i ? -0.002 : -0.007);
    const w = 0.063 - 0.0076 * i;
    p(i % 2 ? '#90542c' : '#724125', -0.032, 0, 0, 0.107, w, w, redondo);
    p('#d5994b', -0.032, w * 0.447, 0, 0.079, 0.006, 0.011, bola);
    reunir(g, false);
    cola.push(g);
  }
  redondo.dispose();
  o.t.escena.add(animal);
  animal.traverse(a => {
    if (a instanceof T.Mesh) o.marcar(nombre, a);
  });
  const reloj = relojAnimal(POSICIONES);
  return (dt: number, reducir: boolean, mirar: Observacion) => {
    const t = reloj(dt, reducir, mirar),
      v = paso(t);
    animal.position.set(v.x, v.y, v.z);
    animal.rotation.y = v.rumbo;
    cuerpo.rotation.y = 0.076 * v.curva;
    cuerpo.scale.z = 1 + 0.034 * sin(t * 5.736);
    pecho.rotation.y = 0.314 * v.curva;
    grupa.rotation.y = -0.298 * v.curva;
    cabeza.rotation.y = 0.206 * sin((4 * PI * t) / VUELTA) - 0.246 * v.curva + 0.169 * v.vuelta;
    cabeza.rotation.z = 0.162 + 0.069 * sin((10 * PI * t) / VUELTA) - 0.186 * v.movimiento - 0.162 * v.lengua;
    lengua.scale.x = v.lengua;
    lengua.visible = v.lengua > 0.003;
    lengua.rotation.y = 0.147 * sin(t * 59.12);
    for (const { raiz, punta, l, d } of patas) {
      const turno = l * d;
      const peso = v.movimiento * Math.max(0, turno * cos(v.fase));
      raiz.rotation.y = d * v.curva * 0.467 + 0.143 * l * v.vuelta;
      raiz.rotation.x = -l * 0.236 * peso;
      punta.rotation.y = 0.351 * l * v.curva;
    }
    for (let i = 0; i < cola.length; i++) {
      const latigo = paso(t + VUELTA - 0.067 * (i + 1));
      cola[i].rotation.y = 0.219 * latigo.curva + 0.069 * sin(i * 0.783 + (t * 2 * PI) / VUELTA) + 0.115 * v.vuelta;
      cola[i].rotation.z = i === 0 ? 0.067 : i > 4 ? -0.012 : 0;
    }
    if (mirar && !reducir) mirar.pose = v.pose;
    // La cola es más larga que el hocico. Seguir las caderas también
    // al dar la vuelta para conservar la punta sin perseguir cada latigazo.
    return { ...v, x: v.x - 0.134 * cos(v.rumbo), y: v.y + 0.076, z: v.z + 0.134 * sin(v.rumbo), t };
  };
}
