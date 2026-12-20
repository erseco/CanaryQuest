import * as T from 'three';
import type { Caminero } from '../../../sistemas/Caminero';
import { tallerDePiezas } from '../../piezas';
const { sin, PI, max, min } = Math;

/** Oruga, grillo y saltamontes a escala de juego. El cuerpo de la
 * oruga avanza por ondas. En el salto se estira la articulación trasera. */
export function visitantes(i: number) {
  const { pieza: p, reunir, bola, cubo } = tallerDePiezas();
  const animal = new T.Group(),
    piel = new T.Group();
  animal.add(piel);
  const negro = '#291923',
    blanco = '#ffefb9',
    sombra = '#381825',
    rojo = '#e14a27',
    verde = '#1f9180',
    lima = '#b8e539',
    bronce = '#985625';
  const alto = i ? 0.148 : 0.103;
  const cuerpo = new T.Group();
  const aros: T.Group[] = [],
    patitas: T.Group[] = [];
  if (!i) {
    for (let j = 0; j < 6; j++) {
      const g = new T.Group();
      p(j % 2 ? '#ff8b29' : rojo, 0, 0, 0, 0.162, 0.178, 0.192, bola);
      p(negro, 0.007, 0.077, 0, 0.052, 0.04, 0.063, bola);
      for (const l of [-1, 1]) {
        p(blanco, 0, 0.016, l * 0.079, 0.058, 0.043, 0.039, bola);
        p(sombra, 0, -0.074, l * 0.052, 0.047, 0.061, 0.041, bola);
      }
      reunir(g, false);
      aros.push(g);
      piel.add(g);
    }
  } else {
    p(i === 1 ? '#432431' : verde, -0.029, 0.013, 0, 0.536, 0.223, 0.201, bola, 0, 0, i === 1 ? 0.036 : 0.143);
    p(i === 1 ? bronce : lima, 0, 0.07, 0, 0.472, 0.137, 0.164, bola, 0, 0, 0.144);
    p(i === 1 ? negro : '#29694a', -0.07, 0.122, 0, 0.347, 0.028, 0.041, bola, 0, 0, 0.106);
    for (const l of [-1, 1]) {
      const pierna = new T.Group();
      pierna.position.set(0.007, 0.012, 0.08 * l);
      p(i === 1 ? bronce : lima, -0.134, 0.051, l * 0.047, 0.32, 0.067, 0.079, bola, 0, 0.235 * l, -0.353);
      p(sombra, -0.302, -0.039, l * 0.096, 0.027, 0.342, 0.032, cubo, 0.144 * l, 0, -0.342);
      p(i === 1 ? negro : '#285351', -0.118, 0.058, l * 0.046, 0.225, 0.025, 0.089, bola, 0, 0.23 * l, -0.33);
      reunir(pierna, false);
      patitas.push(pierna);
      cuerpo.add(pierna);
      for (let k = 0; k < 2; k++) {
        p(sombra, 0.161 - 0.135 * k, -0.079, 0.122 * l, 0.029, 0.201, 0.031, cubo, -0.465 * l, 0, k ? -0.322 : 0.34);
      }
      p(i === 1 ? '#977249' : '#50ac49', -0.069, 0.029, l * 0.078, 0.391, 0.089, 0.056, bola, 0, 0, 0.114);
    }
  }
  const x = i ? 0.187 : 0.264;
  p(i === 1 ? '#29202a' : i === 2 ? lima : '#6e2631', x, 0.029, 0, 0.21, 0.203, 0.232, bola);
  for (const l of [-1, 1]) {
    p(i === 1 ? blanco : negro, x + 0.063, 0.063, 0.071 * l, 0.069, 0.083, 0.061, bola);
    p(i === 1 ? negro : blanco, x + 0.079, 0.076, 0.094 * l, 0.026, 0.034, 0.027, bola);
    p(negro, x + 0.004, 0.173, l * 0.083, 0.018, i === 1 ? 0.278 : 0.124, 0.023, cubo, 0.331 * l, 0, 0.339);
  }
  reunir(cuerpo, false);
  piel.add(cuerpo);
  bola.dispose();
  cubo.dispose();
  function mover(j: Caminero) {
    const t = j.quieto ? 0 : j.t;
    animal.visible = !j.completo && j.celebrar === 0;
    animal.position.set(j.presa.x, 0, j.presa.z);
    piel.position.y = alto - 0.239 * j.alerta + j.elevacion - 0.036 * j.aviso;
    piel.rotation.y = j.orientacion;
    const onda = (f: number) => sin(10.47 * t + f);
    for (const [k, g] of aros.entries()) {
      g.position.set(0.175 - 0.095 * k + 0.012 * onda(k), j.quieto ? 0 : 0.027 * max(0, onda(k * 0.917)), 0);
    }
    const estirar = min(1, j.elevacion * 2.39);
    for (const [k, g] of patitas.entries()) {
      g.rotation.z = -0.046 * onda(k * PI) + 0.57 * estirar - 0.086 * j.aviso;
      g.rotation.y = (k ? -1 : 1) * (0.137 * onda(k * PI) + 0.362 * estirar);
    }
    cuerpo.position.y = 0.006 * onda(0);
    cuerpo.rotation.z = 0.092 * estirar;
  }
  return { animal, mover };
}
