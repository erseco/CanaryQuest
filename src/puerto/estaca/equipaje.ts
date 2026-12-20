import type * as T from 'three';
import { ESTACION as t } from '../../data/dialogos';
import { grupo, type TallerSalon } from '../pena/madera';
import { persona } from '../persona';
import { acero, cal, haya, letras, metal, salvia } from './cristalera';

const { PI, sin, cos } = Math;
const r = 0.462,
  l = 1.547,
  mitad = l + PI * r;
const centro = -3.469;
const azul = '#326ec7',
  dorado = '#eaab34',
  cuero = '#6e3627';
export function cintaMaletas(a: number) {
  const u = ((a % 1) + 1) % 1;
  const d = u < 0.5 ? 1 : -1;
  const tramo = 2 * (u < 0.5 ? u : u - 0.5) * mitad;
  const ang = Math.max(0, tramo - l) / r;
  return {
    x: centro + d * r * cos(ang),
    z: 0.243 + d * (Math.min(tramo, l) - l / 2 + r * sin(ang)),
    giro: -ang + (d === -1 ? PI : 0),
  };
}
function lagarto({ p, bola, cubo }: TallerSalon) {
  const c = '#ffcd48';
  p(c, 0, 0.309, 0.021, 0.124, 0.022, 0.261, bola);
  p(c, 0, 0.309, 0.161, 0.102, 0.018, 0.099, bola);
  for (const d of [-1, 1]) {
    p('#352c25', d * 0.021, 0.321, 0.172, 0.016, 0.018, 0.016, bola);
    for (const k of [-1, 1]) {
      p(c, d * 0.066, 0.307, 0.022 + k * 0.082, 0.116, 0.016, 0.024, cubo, 0, -k * d * 0.618);
      p(c, d * 0.119, 0.307, 0.029 + k * 0.114, 0.053, 0.015, 0.037, bola);
    }
  }
  for (let i = 0; i < 7; i++) p(c, i * i * 0.0024, 0.309, -0.078 - i * 0.031, 0.051 - i * 0.005, 0.016, 0.044, bola);
}
function maleta(o: TallerSalon, g: T.Group, color: string, i: number) {
  const { p, bola, taza, cilindro } = o;
  p(color, 0, 0.148, 0, 0.437, 0.272, 0.713);
  p(color, 0, 0.146, 0, 0.398, 0.261, 0.746);
  p(cuero, 0, 0.144, 0, 0.452, 0.027, 0.742);
  for (const d of [-1, 1]) {
    p(i === 0 ? '#802829' : dorado, 0, 0.173, d * 0.259, 0.446, 0.238, 0.039);
    for (const k of [-1, 1]) {
      p('#915841', d * 0.189, 0.228, k * 0.327, 0.091, 0.109, 0.114, taza);
      p(metal, d * 0.163, 0.054, k * 0.339, 0.079, 0.086, 0.084, bola);
    }
    p('#442a24', d * 0.229, 0.165, 0, 0.096, 0.043, 0.212);
    p(dorado, d * 0.226, 0.162, -0.149, 0.033, 0.073, 0.051);
    p(dorado, d * 0.226, 0.162, 0.148, 0.033, 0.073, 0.055);
  }
  if (i === 0) lagarto(o);
  else if (i < 6) {
    p('#f5e5bb', 0, 0.295, 0, 0.243, 0.012, 0.391);
    p('#ae4934', 0.078, 0.304, 0, 0.035, 0.01, 0.352);
    for (let k = 0; k < 4; k++) p(salvia, -0.076 + k * 0.031, 0.304, 0, 0.013, 0.01, k === 0 ? 0.194 : 0.289);
  }
  for (const d of [-1, 1]) p('#43343c', d * 0.149, 0.104, -0.372, 0.058, 0.086, 0.058, cilindro, PI / 2);
  o.unir(g);
}
export function equipaje(o: TallerSalon, sala: T.Group) {
  const { p, cilindro, unir, cubo } = o;
  const cinta = grupo(sala),
    carro = grupo(cinta, -3.471, 0, -1.951);
  const maletas = ['#df3628', '#239476', '#ac503e', '#70449a', '#e98726', '#365d74'].map((col, i) => {
    const g = grupo(cinta);
    maleta(o, g, col, i);
    return g;
  });
  // Los rodillos rodean dos semicircunferencias y dos tramos rectos.
  for (const d of [-1, 1]) {
    p(salvia, centro, 0.244, 0.243 + d * l * 0.5, 1.66, 0.443, 1.66, cilindro);
    p(acero, centro, 0.473, 0.243 + d * l * 0.5, 1.704, 0.039, 1.704, cilindro);
  }
  p(salvia, centro, 0.239, 0.243, 1.658, 0.458, l);
  p(acero, centro, 0.473, 0.243, 1.698, 0.04, l);
  for (let i = 0; i < 64; i++) {
    const { x, z, giro } = cintaMaletas(i / 64);
    p(i % 5 === 0 ? '#647780' : metal, x, 0.509, z, 0.692, 0.041, 0.09, cubo, 0, giro);
  }
  p(metal, centro, 0.521, 0.243, 0.251, 0.516, 1.351);
  p(salvia, centro, 0.793, 0.243, 0.267, 0.048, 1.367);
  p(acero, -3.45, 1.384, -2.433, 0.061, 2.77, 0.061);
  p(salvia, -3.45, 2.682, -2.421, 2.599, 0.561, 0.124);
  letras(cinta, t.equipajes, -3.45, 2.69, -2.35, 2.526, 0.437);
  unir(cinta);
  // La maleta azul ya está en el carro, junto al rótulo.
  p(metal, 0, 0.228, 0, 1.353, 0.088, 1.215);
  for (const d of [-1, 1]) {
    for (const k of [-1, 1]) p(metal, k * 0.511, 0.128, d * 0.341, 0.207, 0.08, 0.207, cilindro, PI / 2);
    p(acero, -0.617, 0.563, d * 0.333, 0.068, 1.103, 0.068, cilindro);
  }
  p(dorado, -0.617, 1.112, 0, 0.093, 0.869, 0.092, cilindro, PI / 2);
  unir(carro);
  const azulona = grupo(carro, 0.035, 0.687, -0.011);
  maleta(o, azulona, azul, 8);
  azulona.rotation.z = -PI / 2;
  azulona.scale.set(1.747, 1.694, 1.52);
  p('#e1b572', 0.535, 0.694, -0.021, 0.025, 0.298, 0.727);
  p(metal, 0.551, 0.696, 0.281, 0.012, 0.09, 0.028);
  p(dorado, 0.559, 0.696, 0.281, 0.013, 0.046, 0.017);
  o.viga(cuero, [0.548, 0.696, 0.281], [0.327, 1.114, 0.119], 0.021);
  unir(carro);
  letras(carro, t.etiqueta, 0.551, 0.695, -0.051, 0.564, 0.239, '#fae3ae', metal, PI / 2);
  function mover(t: number) {
    for (const [i, a] of maletas.entries()) {
      const q = cintaMaletas(t * 0.074 + i / 6 + 0.138);
      a.position.set(q.x, 0.539, q.z);
      a.rotation.y = q.giro;
    }
  }
  mover(0);
  return { cinta, mover, roja: maletas[0].position };
}
export function billetes(o: TallerSalon, sala: T.Group) {
  const { p, cilindro, unir, cubo } = o;
  const mesa = grupo(sala);
  p(salvia, 2.498, 0.454, 0.012, 0.669, 0.907, 3.184);
  p(haya, 2.521, 0.947, 0.012, 0.862, 0.077, 3.397);
  p(acero, 2.146, 0.681, 0.012, 0.034, 0.084, 3.214);
  for (let i = 0; i < 15; i++) p('#338184', 2.148, 0.354, -1.472 + 0.212 * i, 0.054, 0.486, 0.072);
  for (const z of [-1.557, -0.541, 1.62]) {
    p(metal, 2.462, 1.839, z, 0.087, 1.742, 0.074);
  }
  p(salvia, 2.469, 2.641, 0, 0.208, 0.43, 3.362);
  letras(mesa, t.taquillas, 2.351, 2.639, 0, 2.949, 0.376, salvia, cal, -PI / 2);
  p(metal, 2.528, 1.247, -0.938, 0.128, 0.537, 0.542, cubo, 0, 0, 0.171);
  p(cal, 2.251, 1.022, 0.262, 0.256, 0.078, 0.426);
  p('#dd983e', 2.241, 1.067, 0.087, 0.257, 0.012, 0.067);
  p('#e9b042', 2.348, 1.057, 0.833, 0.157, 0.129, 0.15, cilindro);
  p('#bf7645', 2.348, 1.134, 0.833, 0.062, 0.047, 0.061, cilindro);
  unir(mesa);
  // El medio billete perfila el recorrido desde La Estaca hasta Los Cristianos.
  const billete = grupo(mesa, 2.372, 1.068, 0.339);
  billete.rotation.y = -PI / 2;
  p('#fff4cd', 0, 0, 0, 0.908, 0.027, 0.467);
  p('#306c82', 0, 0.016, -0.191, 0.908, 0.009, 0.07);
  p('#a7432a', 0.302, 0.023, 0, 0.015, 0.009, 0.376);
  p('#a7432a', 0.37, 0.024, 0.021, 0.05, 0.01, 0.314);
  unir(billete);
  letras(billete, t.taquilla, -0.081, 0.027, -0.085, 0.531, 0.124, '#fff4cd', metal, 0, -PI / 2);
  letras(billete, t.destino, -0.056, 0.027, 0.079, 0.611, 0.131, '#fff4cd', salvia, 0, -PI / 2);
  const agente = persona(3.627, -0.067, false, 'guia');
  agente.rotation.y = -1.582;
  agente.scale.setScalar(1.118);
  p(haya, 3.813, 0.114, -0.065, 1.441, 0.239, 2.724);
  p('#7b4d34', 3.243, 0.086, -0.066, 0.294, 0.177, 2.819);
  for (let i = 0; i < 5; i++) {
    const z = -1.263 + i * 0.556;
    p('#e8d2a3', 4.653, 1.31, z, 0.201, 0.821, 0.54);
    p(i % 2 ? salvia : '#286581', 4.518, 1.342, z, 0.086, 0.455, 0.418);
    p(cal, 4.457, 1.396, z, 0.029, 0.084, 0.368);
  }
  unir(mesa);
  agente.position.y = 0.232;
  mesa.add(agente);
  return {
    mesa,
    atender(t: number, habla: boolean) {
      agente.caminar(t, 0, 0, t);
      agente.cabeza.rotation.y = habla ? 0.176 * sin(2.726 * t) : 0.659 * sin(1.018 * t);
      agente.cabeza.rotation.x = habla ? 0.089 + 0.092 * sin(4.537 * t) : 0.163 + 0.184 * cos(1.682 * t);
    },
  };
}
