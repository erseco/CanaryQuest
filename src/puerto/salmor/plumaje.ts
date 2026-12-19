import * as T from 'three';
import { ENVERGADURA, type Ave } from '../../sistemas/Rafagas';
import { articular, pardela } from '../pardelas/ave';
import { tallerDePiezas } from '../piezas';

/** El paíño se reconoce desde arriba por el obispillo blanco y de
 * frente por las dos bandas claras del ala. La cola del petrel es
 * más larga y se estrecha en cuña al plegar las rectrices. */
export function aveDeSalmor(ave: Ave) {
  if (ave === 'pardela') return pardela();
  const petrel = ave === 'petrel';
  const g = new T.Group(),
    cabeza = new T.Group(),
    cola = new T.Group();
  const { pieza: p, bola, reunir } = tallerDePiezas();
  const ovo = new T.IcosahedronGeometry(0.5, 1);
  const sombra = petrel ? '#302331' : '#232232';
  const dorso = petrel ? '#584240' : '#353452';
  const pecho = petrel ? '#453338' : '#363549';
  const calido = petrel ? '#745954' : '#454363';
  const pico = '#201c27';
  const w = petrel ? 0.143 : 0.164;
  p(pecho, 0, -0.002, 0.021, w, 0.153, 0.318, ovo, 0.127);
  p(dorso, 0, 0.033, -0.027, w + 0.002, 0.106, 0.315, ovo, 0.127);
  p(calido, 0, 0.035, 0.075, w * 0.837, 0.111, 0.166, ovo, -0.152);
  p(pecho, 0, -0.013, 0.11, w * 0.758, 0.092, 0.146, ovo, -0.174);
  p(petrel ? dorso : '#fff6dc', 0, 0.007, -0.126, w * 0.825, 0.092, 0.114, ovo, 0.113);
  for (const l of [-1, 1]) {
    p(petrel ? sombra : '#e4dfd4', l * 0.044, 0.006, -0.117, 0.041, 0.067, 0.089, bola, 0.214, 0.112 * l);
    p('#342e3c', l * 0.021, -0.039, -0.111, 0.013, 0.021, 0.097, bola, 0.229);
    p(pico, l * 0.022, -0.048, -0.155, 0.035, 0.012, 0.046, bola);
  }
  reunir(g, false);
  for (let i = -4; i <= 4; i++) {
    const u = Math.abs(i / 4);
    const largo = petrel ? 0.188 - 0.074 * u : 0.162;
    p(i % 2 ? sombra : pecho, i * 0.014, 0, -largo * 0.362, 0.034, 0.018, largo, bola, 0.044, -0.066 * i);
  }
  reunir(cola, false);
  cola.position.set(0, 0.01, -0.124);
  g.add(cola);
  cabeza.position.set(0, 0.042, 0.118);
  const radio = petrel ? 0.119 : 0.127;
  p(dorso, 0, 0.004, 0.046, radio, radio * 0.841, 0.127, ovo);
  p(calido, 0, 0.022, 0.041, radio * 0.947, radio * 0.68, 0.122, ovo);
  p(sombra, 0, -0.004, 0.074, radio * 0.876, 0.069, 0.094, ovo);
  p(pecho, 0, -0.024, 0.049, radio * 0.827, 0.075, 0.106, ovo);
  p(pico, 0, -0.003, 0.128, 0.037, 0.023, 0.093, ovo, 0.134);
  p('#53454d', 0, 0.008, 0.125, 0.027, 0.014, 0.068, ovo, 0.107);
  p('#14121e', 0, -0.014, 0.166, 0.017, 0.024, 0.021, bola, 0.291);
  for (const l of [-1, 1]) {
    p('#121424', 0.046 * l, 0.007, 0.068, 0.031, 0.031, 0.031, ovo);
    p('#bd9751', 0.055 * l, 0.008, 0.07, 0.019, 0.018, 0.021, ovo);
    p('#14121a', 0.059 * l, 0.009, 0.071, 0.016, 0.017, 0.018, ovo);
    p('#fdf4d7', 0.066 * l, 0.014, 0.073, 0.006, 0.007, 0.006, bola);
    p('#272334', l * 0.006, 0.011, 0.133, 0.008, 0.008, 0.021, bola, 0.11);
  }
  reunir(cabeza, false);
  ovo.dispose();
  g.add(cabeza);
  const k = ENVERGADURA[ave] / ENVERGADURA.pardela;
  g.scale.set(k, k, petrel ? 0.522 : 0.326);
  return articular(g, cabeza, cola, ave);
}
