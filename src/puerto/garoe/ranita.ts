import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { GAROE } from '../../data/dialogos';
import { tallerDePiezas } from '../piezas';
import { parte, relojAnimal, type Observacion } from '../observar-animal';
import { NIVEL } from './albercas';

const { sin, cos, PI } = Math;
const r = T.MathUtils.smoothstep;
export const POSTURAS = [0.743, 1.635, 1.814, 1.992];
export const PERIODO = 6.511;
const hojaX = 24.634,
  hojaZ = -5.969,
  piedraX = 23.751,
  piedraZ = -6.029;
const suelo = 1.156;
export function salto(t: number) {
  const s = t % PERIODO,
    duracion = 0.532;
  const ida = s < 3.41,
    tiempo = s - (ida ? 1.524 : 4.772);
  const u = T.MathUtils.clamp(tiempo / duracion, 0, 1);
  const fraccion = ida ? u : 1 - u;
  const retorno = r(s, 3.456, 4.052) - r(s, 5.854, 6.451);
  const alCaer = Math.max(0, s - 1.524 - duracion),
    balanceo = alCaer > 0 ? -0.065 * sin(alCaer * 19.14) * Math.exp(-5.4 * alCaer) : 0;
  const altura = 1.267 + balanceo + 0.009 * cos((t * PI * 4) / PERIODO);
  const y = T.MathUtils.lerp(suelo, altura, fraccion) + 0.5 * 9.81 * duracion ** 2 * u * (1 - u);
  const x = T.MathUtils.lerp(piedraX, hojaX, fraccion),
    z = T.MathUtils.lerp(piedraZ, hojaZ, fraccion);
  const pose = !u || u === 1 ? 0 : u < 0.234 ? 1 : u < 0.724 ? 2 : 3;
  return { x, y, z, altura, rumbo: 0.253 + (PI - 0.394) * retorno, pose, tiempo, u, ida };
}
export function ranita(o: Obras) {
  const { pieza: p, reunir, bola } = tallerDePiezas();
  const animal = new T.Group();
  animal.name = GAROE.rana.nombre;
  o.t.escena.add(animal);
  const esfera = new T.IcosahedronGeometry(0.5, 1);
  const verde = '#7abe2a',
    limon = '#acd543',
    vientre = '#faefbd',
    pardo = '#3e2627',
    verdeMusgo = '#449537',
    ocre = '#c9954d';
  const tronco = parte(animal, 0, 0.074);
  p(verde, -0.019, 0.005, 0, 0.151, 0.093, 0.122, esfera, 0, 0, 0.073);
  p(vientre, -0.008, -0.018, 0, 0.141, 0.073, 0.113, esfera);
  p(limon, 0.038, 0.033, 0, 0.12, 0.064, 0.109, esfera);
  reunir(tronco, false);
  const garganta = parte(tronco, 0.052, -0.007);
  p('#f3e5a1', 0, 0, 0, 0.104, 0.061, 0.099, esfera);
  reunir(garganta, false);
  const cabeza = parte(tronco, 0.058, 0.027);
  p(verde, 0.003, 0.006, 0, 0.131, 0.078, 0.136, esfera);
  p(limon, 0.037, 0.005, 0, 0.091, 0.059, 0.11, esfera);
  p(vientre, 0.032, -0.021, 0, 0.103, 0.037, 0.123, esfera);
  for (const l of [-1, 1]) {
    p('#5b452d', 0.054, -0.008, 0.042 * l, 0.071, 0.006, 0.029, esfera, 0, 0.485 * l, 0.103);
    p(pardo, -0.018, 0.006, 0.059 * l, 0.088, 0.023, 0.02, esfera, 0, 0, 0.294);
    p(pardo, 0.039, 0.012, 0.048 * l, 0.081, 0.013, 0.022, esfera, 0, 0.356 * l, -0.147);
    p(pardo, 0.067, 0.021, 0.022 * l, 0.013, 0.008, 0.009, bola);
    p(verdeMusgo, 0.001, 0.031, 0.048 * l, 0.068, 0.066, 0.059, esfera);
    p(pardo, 0.012, 0.032, 0.054 * l, 0.051, 0.048, 0.052, esfera);
    p('#eda639', 0.014, 0.033, 0.063 * l, 0.046, 0.039, 0.042, esfera);
    p('#261a21', 0.015, 0.033, 0.075 * l, 0.042, 0.016, 0.024, esfera);
    p('#ffffed', 0.022, 0.041, 0.083 * l, 0.009, 0.009, 0.009, bola);
  }
  reunir(cabeza, false);
  const patas = [-1, 1].map(l => {
    const muslo = parte(tronco, -0.064, -0.012, l * 0.048);
    p(verdeMusgo, 0.031, 0.012, 0.024 * l, 0.112, 0.063, 0.049, esfera, 0, -0.55 * l, 0.239);
    reunir(muslo, false);
    const pierna = parte(muslo, 0.073, 0.021, l * 0.05);
    p(verde, -0.039, -0.026, 0, 0.122, 0.034, 0.041, esfera, 0, -0.043 * l, 0.521);
    reunir(pierna, false);
    const pie = parte(pierna, -0.084, -0.0465, 0);
    p(limon, 0.028, -0.016, 0, 0.102, 0.018, 0.022, esfera, 0, 0, -0.45);
    const brazo = parte(tronco, 0.047, -0.008, l * 0.049);
    for (let j = -1; j < 3; j++) {
      const d = (j - 0.5) * 0.011;
      p('#debd68', 0.071, -0.027, d, 0.053, 0.006, 0.008, bola, 0, -d * 29, 0.01);
      p(ocre, 0.091, -0.027, 1.702 * d, 0.012, 0.009, 0.01, bola);
    }
    reunir(pie, false);
    p(verdeMusgo, -0.018, -0.015, 0.014 * l, 0.077, 0.026, 0.032, esfera, 0, 0.594 * l, 0.614);
    p(limon, -0.012, -0.048, 0.024 * l, 0.083, 0.024, 0.021, esfera, 0, 0.124 * l, -0.538);
    for (let j = -1; j < 3; j++) {
      const d = (j - 0.5) * 0.012;
      p('#edbc63', 0.026, -0.061, 0.026 * l + d, 0.037, 0.007, 0.008, bola, 0, -d * 24, 0.033);
      p(ocre, 0.044, -0.061, 0.026 * l + 1.549 * d, 0.011, 0.01, 0.011, esfera);
    }
    reunir(brazo, false);
    return { muslo, pierna, pie, brazo };
  });
  const hoja = new T.Group();
  o.t.escena.add(hoja);
  p('#479a36', 0, -0.027, 0, 0.642, 0.061, 0.385, esfera, 0, 0.196);
  p('#91b539', -0.016, 0.005, 0, 0.573, 0.009, 0.012, esfera, 0, 0.196);
  for (const l of [-1, 1])
    for (let i = 0; i < 5; i++)
      p('#84b23f', -0.169 + i * 0.082, 0.001, l * 0.061, 0.012, 0.008, 0.143, bola, 0, -l * 0.526);
  reunir(hoja, false);
  esfera.dispose();
  o.barra('#397135', [25.294, NIVEL - 0.13, -5.912], [hojaX + 0.131, 1.275, hojaZ], 0.036);
  o.t.pieza(o.t.formas.esfera, '#665949', piedraX, 1.104, piedraZ, 0.231, 0.067, 0.225);
  for (const grupo of [animal, hoja])
    grupo.traverse(n => {
      if (n instanceof T.Mesh) o.marcar(animal.name, n);
    });
  const reloj = relojAnimal(POSTURAS);
  return (dt: number, reducir: boolean, mirar: Observacion) => {
    const t = reloj(dt, reducir, mirar);
    const v = salto(t);
    const vuelo = r(v.u, 0, 0.102) - r(v.u, 0.801, 1);
    const impulso = r(v.u, 0.038, 0.238) - r(v.u, 0.458, 0.916);
    const cerca = r(v.tiempo, -0.223, -0.02) - r(v.tiempo, -0.02, 0.051);
    const manos = r(v.u, 0.206, 0.474) - r(v.u, 0.762, 0.986);
    hoja.position.set(hojaX, v.altura, hojaZ);
    hoja.rotation.z = (1.267 - v.altura) * 2.137;
    animal.position.set(v.x, v.y, v.z);
    animal.rotation.y = v.rumbo;
    tronco.position.y = 0.074 - 0.014 * cerca;
    tronco.rotation.z = 0.387 * impulso - 0.256 * manos + 0.017 * sin(4.773 * t);
    cabeza.rotation.y = 0.194 * sin(t * 4.169) * (1 - vuelo);
    garganta.scale.y = 1 + 0.286 * (1 - vuelo) * Math.max(0, sin(7.21 * t)) ** 4;
    for (const { muslo, pierna, pie, brazo } of patas) {
      muslo.rotation.z = -2.526 * impulso + 0.207 * cerca;
      pierna.rotation.z = 2.081 * impulso - 0.207 * cerca;
      pie.rotation.z = -2.223 * impulso;
      brazo.rotation.z = 0.934 * manos + 0.132 * vuelo + 0.219 * cerca;
      brazo.position.y = -0.007 + 0.008 * cerca;
    }
    if (mirar && !reducir) mirar.pose = v.pose;
    return { ...v, y: v.y + 0.076, t };
  };
}
