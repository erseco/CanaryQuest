import * as T from 'three';
import { RESTINGA } from '../../data/dialogos';
import type { Taller } from '../maqueta';
import { BAJADA, BRAZOS, CANTIL, CODOS, FLOTANTE, MUELLE, ORIENTE, PONIENTE, PUENTE } from './restinga-plano';

const metal = '#bac8c9', azul = '#245080', negro = '#343b45';

/** El entarimado y los flotadores se funden con el resto de la maqueta.
 * El eje local X de cada pieza sigue la longitud del tramo, también en el codo. */
function tramo(t: Taller, x: number, z: number, u: number, v: number, ancho: number) {
  const { pieza, formas: { caja } } = t;
  const largo = Math.hypot(u - x, v - z);
  const a = Math.atan2(z - v, u - x), cos = Math.cos(a), sen = Math.sin(a);
  const mx = (x + u) / 2, mz = (z + v) / 2;
  pieza(caja, negro, mx, FLOTANTE - 0.26, mz, largo, 0.32, ancho - 0.09, 0, a);
  pieza(caja, '#8e8175', mx, FLOTANTE - 0.092, mz, largo, 0.116, ancho, 0, a);
  const n = Math.ceil(largo / 0.248);
  for (let k = 0; k < n; k++) {
    const d = (k + 0.5) * largo / n;
    pieza(caja, ['#bf9e7d', '#c5a27f', '#b99577', '#d2ad89'][k % 4],
      x + cos * d, FLOTANTE - 0.038, z - sen * d, largo / n - 0.014, 0.076, ancho - 0.077, 0, a);
  }
  for (const l of [-1, 1]) {
    const b = (ancho / 2 - 0.029) * l;
    pieza(caja, metal, mx + sen * b, FLOTANTE - 0.049, mz + cos * b, largo, 0.125, 0.061, 0, a);
  }
}

/** Celosía tubular con la misma inclinación que el suelo de juego. */
function pasarela(t: Taller, inicio: number, fin: number, eje: number, este: boolean) {
  const { pieza, formas: { caja, poste } } = t;
  const centro = (inicio + fin) / 2, largo = fin - inicio;
  const coord = (d: number, lado: number) => este ? [eje + lado, d] : [d, eje + lado];
  const larguero = (d: number, lado: number, y: number, avanza: number, sube: number, grosor: number,
    alto: number, color: string) => {
    const [x, z] = coord(d, lado);
    const giro = Math.atan2(sube, avanza), l = Math.hypot(sube, avanza);
    if (este) pieza(caja, color, x, y, z, grosor, alto, l, -giro);
    else pieza(caja, color, x, y, z, l, alto, grosor, 0, 0, giro);
  };
  larguero(centro, 0, FLOTANTE / 2 - 0.064, largo, FLOTANTE, 1.53, 0.13, '#927962');
  const n = este ? 6 : 4;
  const margen = 0.085;
  const luz = largo - 2 * margen;
  for (let i = 0; i <= n; i++) {
    const d = inicio + margen + luz * i / n, y = FLOTANTE * (d - inicio) / largo;
    larguero(d, 0, y + 0.009, 0.047, 0, 1.46, 0.019, i === 0 || i === n ? '#f6cc69' : '#d6d3bf');
    for (const l of [-0.73, 0.73]) {
      const [x, z] = coord(d, l);
      pieza(poste, metal, x, y + 0.43, z, 0.064, 0.92, 0.064);
      if (i < n) larguero(d + luz / (2 * n), l, y + 0.46 + FLOTANTE * luz / (2 * n * largo), luz / n,
        FLOTANTE * luz / (largo * n) + (i % 2 ? -0.65 : 0.65), 0.036, 0.036, '#d3dddb');
    }
  }
  for (const l of [-0.73, 0.73]) {
    larguero(centro, l, 0.88 + FLOTANTE / 2, luz, FLOTANTE * luz / largo, 0.078, 0.084, metal);
    larguero(centro, l, 0.08 + FLOTANTE / 2, luz, FLOTANTE * luz / largo, 0.079, 0.098, azul);
  }
}

function amarre(t: Taller, x: number, z: number) {
  const { pieza, formas: { poste, caja } } = t;
  pieza(caja, metal, x, FLOTANTE + 0.035, z, 0.11, 0.084, 0.23);
  pieza(poste, negro, x, FLOTANTE + 0.094, z, 0.076, 0.131, 0.11);
  pieza(caja, negro, x, FLOTANTE + 0.16, z, 0.074, 0.063, 0.297);
  for (const l of [-1, 1])
    pieza(caja, negro, x, FLOTANTE + 0.181, z + l * 0.16, 0.067, 0.058, 0.083, -0.31 * l);
}

export function pantalanes(t: Taller, hormigon: T.MeshStandardMaterial) {
  const { pieza, superficie, formas: { caja, poste }, ventanas } = t;
  pieza(caja, '#514f57', ORIENTE, -0.66, 4.65, 2.45, 1.17, 2.24);
  superficie(caja, hormigon, ORIENTE, -0.075, (3.7 + CANTIL) / 2, 2.45, 0.15, CANTIL - 3.7, 2.2);
  pasarela(t, CANTIL, BAJADA, ORIENTE, true);
  pasarela(t, MUELLE, PUENTE, CODOS.z, false);
  tramo(t, PUENTE, CODOS.z, CODOS.x + 0.54, CODOS.z, 1.5);
  tramo(t, CODOS.x - 0.24, CODOS.z + 0.24, CODOS.u + 0.24, CODOS.v - 0.24, 1.62);
  tramo(t, CODOS.u - 0.52, CODOS.v, ORIENTE + 0.69, CODOS.v, 1.39);

  const madera = t.materiales.cal.clone();
  madera.color.set('#c5a582');
  const anillo = new T.TorusGeometry(0.165, 0.041, 5, 12);
  const aro = new T.TorusGeometry(0.293, 0.064, 6, 18);
  const punta = new T.ConeGeometry(0.145, 0.21, 8);
  const guia = (x: number, z: number) => {
    pieza(poste, '#233946', x, -0.063, z, 0.223, 2.57, 0.223);
    pieza(poste, '#f4f3df', x, 1.03, z, 0.233, 0.197, 0.233);
    pieza(punta, azul, x, 1.31, z, 1, 1, 1);
    pieza(anillo, metal, x, FLOTANTE + 0.026, z, 1, 1, 1, Math.PI / 2);
    pieza(anillo, metal, x, FLOTANTE - 0.146, z, 1, 1, 1, Math.PI / 2);
  };
  const hitos = BRAZOS.map(({ x, z, fin, tope }, i) => {
    tramo(t, x, z + 0.54, x, fin - 0.56, 1.39);
    const tarima = superficie(caja, madera, x, FLOTANTE - 0.091, fin, tope, 0.19, 1.28, 1.96);
    pieza(caja, negro, x, FLOTANTE - 0.245, fin, tope - 0.065, 0.33, 1.22);
    for (let j = -2; j <= 2; j++)
      pieza(caja, '#997553', x, FLOTANTE + 0.005, fin + 0.238 * j, tope - 0.06, 0.013, 0.016);
    for (const l of [-1, 1]) {
      pieza(caja, metal, x + l * (tope / 2 - 0.03), FLOTANTE - 0.049, fin, 0.077, 0.15, 1.29);
      for (let v = z + 1.23; v < fin - 1; v += 2.32) amarre(t, x + l * 0.649, v);
    }
    guia(x - 0.84, z + 1.82);
    guia(x + 0.84, fin - 1.29);
    const u = x + tope / 2 - 0.04;
    pieza(caja, metal, u, FLOTANTE - 0.08, fin + 0.709, 0.13, 0.149, 0.48);
    pieza(poste, metal, u, FLOTANTE + 0.64, fin + 0.86, 0.066, 1.38, 0.066);
    pieza(aro, '#ec5533', u, FLOTANTE + 0.84, fin + 0.77, 1, 1, 1);
    for (const l of [-1, 1]) {
      pieza(caja, '#fff5db', u + l * 0.29, FLOTANTE + 0.84, fin + 0.77, 0.139, 0.116, 0.139);
      pieza(caja, '#fff5db', u, FLOTANTE + 0.84 + l * 0.29, fin + 0.77, 0.116, 0.139, 0.139);
    }
    ventanas.push([u, FLOTANTE + 1.35, fin + 0.86, 0.145, 0.11, 0.145]);
    return { nombre: [RESTINGA.pantalan, RESTINGA.centro, RESTINGA.rampa][i].nombre, superficies: [tarima] };
  });
  // El cuadro de servicio de la unión más próxima al muelle viejo.
  const cuadro = superficie(caja, hormigon, PONIENTE, -0.227, CODOS.z - 0.82, 0.46, 0.93, 0.29, 1.2);
  pieza(caja, azul, PONIENTE, 0.24, CODOS.z - 0.82, 0.5, 0.1, 0.36);
  hitos[2].superficies.push(cuadro);
  anillo.dispose();
  aro.dispose();
  punta.dispose();
  return { madera, hitos };
}
