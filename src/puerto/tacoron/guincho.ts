import * as T from 'three';
import type { Guincho } from '../../sistemas/Guincho';
import { tallerDePiezas } from '../piezas';

const { sin, cos } = Math;
const dorso = '#674236',
  cafe = '#4d322f',
  pardo = '#815b43',
  tinta = '#302434',
  borde = '#35232a',
  nieve = '#fff9ea',
  sombra = '#d1c6b6',
  crema = '#ffe9be',
  iris = '#ffc627',
  pico = '#344255',
  azul = '#8da6b6',
  hueso = '#c6ccbd';

/** Guincho adulto. Al planear, los hombros y los codos dibujan una M.
 * El eje +Z mira al pico, +Y al lomo. Medidas del modelo en metros. */
export function modeloGuincho() {
  const { pieza: p, reunir, bola } = tallerDePiezas();
  const ovo = new T.IcosahedronGeometry(0.5, 1);
  const raiz = new T.Group(),
    cuerpo = new T.Group(),
    cabeza = new T.Group(),
    cola = new T.Group(),
    patas = new T.Group(),
    dedos = new T.Group();
  raiz.name = 'guincho';
  raiz.add(cuerpo);
  cuerpo.add(cabeza, cola, patas);
  patas.add(dedos);

  // Vientre claro, manto castaño y medias lunas del collar.
  p(nieve, 0, -0.013, 0.002, 0.209, 0.179, 0.374, ovo, -0.09);
  p(sombra, 0, -0.008, -0.103, 0.137, 0.118, 0.218, ovo);
  p(dorso, 0, 0.041, -0.044, 0.225, 0.154, 0.376, ovo, -0.084);
  p(pardo, 0, 0.075, 0.002, 0.181, 0.085, 0.234, ovo, -0.219);
  p(nieve, 0, 0.022, 0.111, 0.166, 0.171, 0.171, ovo);
  for (const l of [-1, 1]) {
    p(crema, l * 0.039, -0.062, 0.132, 0.066, 0.029, 0.082, bola, -0.71);
    for (let i = 0; i < 4; i++) {
      p(
        i % 2 ? pardo : dorso,
        l * (0.018 + i * 0.017),
        -0.078 + i * 0.005,
        0.093 + i * 0.003,
        0.017,
        0.016,
        0.027,
        bola,
        -0.38,
        l * 0.164,
      );
      p(
        i % 2 ? cafe : dorso,
        l * (0.013 + i * 0.016),
        0.108 - 0.004 * i,
        -0.039 - 0.009 * i,
        0.031,
        0.016,
        0.067,
        bola,
        -0.181,
        l * 0.162,
      );
    }
    p(nieve, l * 0.049, -0.055, -0.069, 0.074, 0.079, 0.13, ovo, 0.348);
  }
  reunir(cuerpo, false);
  // Antifaz desde la base del pico hasta las plumas largas de la nuca.
  cabeza.position.set(0, 0.093, 0.132);
  p(nieve, 0, 0.017, 0.025, 0.196, 0.183, 0.209, ovo);
  p(crema, 0, -0.007, 0.032, 0.17, 0.148, 0.198, ovo);
  p(nieve, 0, 0.047, -0.044, 0.156, 0.096, 0.187, ovo, 0.16);
  for (const l of [-1, 1]) {
    p(cafe, l * 0.073, 0.027, 0.02, 0.062, 0.054, 0.181, ovo, -0.14, l * -0.083);
    p(dorso, l * 0.069, 0.013, -0.039, 0.044, 0.035, 0.149, bola, -0.263, l * 0.167);
    p(nieve, l * 0.064, 0.077, 0.05, 0.077, 0.044, 0.121, ovo, 0.094, l * -0.083);
    p(tinta, l * 0.077, 0.032, 0.08, 0.046, 0.054, 0.048, ovo);
    p(iris, l * 0.083, 0.034, 0.084, 0.043, 0.046, 0.043, ovo);
    p('#1f2030', l * 0.091, 0.033, 0.095, 0.03, 0.033, 0.029, ovo);
    p('#fffffb', l * 0.096, 0.041, 0.105, 0.011, 0.011, 0.01, bola);
    p(nieve, l * 0.024, 0.089, -0.052, 0.049, 0.033, 0.176, bola, 0.214, -0.255 * l);
    p(pardo, l * 0.017, 0.099, -0.005, 0.014, 0.011, 0.092, bola, 0.063, 0.022 * l);
    p(cafe, l * 0.054, 0.063, -0.045, 0.016, 0.013, 0.081, bola, 0.18, 0.06 * l);
  }
  // Cera azul gris y punta del maxilar encorvada.
  p(azul, 0, 0.017, 0.124, 0.084, 0.053, 0.051, ovo);
  p(pico, 0, 0.002, 0.147, 0.059, 0.055, 0.085, ovo, 0.374);
  p(tinta, 0, -0.016, 0.17, 0.037, 0.053, 0.038, ovo, 0.51);
  p('#201927', 0, -0.043, 0.171, 0.022, 0.037, 0.019, bola, -0.323);
  p(tinta, 0, -0.026, 0.129, 0.054, 0.022, 0.077, bola, 0.08);
  for (const l of [-1, 1]) p(tinta, l * 0.03, 0.016, 0.136, 0.013, 0.009, 0.017, bola);
  reunir(cabeza, false);

  cola.position.set(0, 0.01, -0.154);
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.089,
      j = Math.abs(i);
    p(i % 2 ? pardo : dorso, 0.108 * sin(a), 0.002 * j, -0.097 * cos(a), 0.058, 0.019, 0.221 - 0.003 * j, ovo, 0, -a);
    for (let k = 0; k < 3; k++) {
      const r = 0.084 + 0.042 * k;
      p(k === 2 ? borde : cafe, r * sin(a), 0.002 * j, -r * cos(a), 0.049, 0.021, 0.018, bola, 0, -a);
    }
  }
  reunir(cola, false);
  patas.position.set(0, -0.048, -0.033);
  for (const l of [-1, 1]) {
    const x = l * 0.055;
    p(nieve, x, -0.035, -0.001, 0.069, 0.11, 0.08, ovo);
    p(azul, x, -0.114, 0.012, 0.034, 0.116, 0.032, ovo, -0.183);
    for (let i = 0; i < 4; i++) p(hueso, x, -0.092 - 0.017 * i, 0.026 + 0.002 * i, 0.024, 0.009, 0.011, bola);
    p(azul, x, -0.169, 0.022, 0.048, 0.045, 0.055, ovo);
  }
  reunir(patas, false);
  dedos.position.set(0, -0.17, 0.022);
  // Dos dedos adelantados y dos atrás durante la entrada en el agua.
  for (const l of [-1, 1])
    for (const s of [-1, 1])
      for (const f of [-1, 1]) {
        const x = l * 0.055;
        p(hueso, x + s * 0.016, -0.016, f * 0.023, 0.017, 0.021, 0.087, ovo, 0.409 * f, 0.624 * s * f);
        p(tinta, x + s * 0.035, -0.042, f * 0.048, 0.013, 0.042, 0.016, ovo, 0.163 * f, 0, -0.103 * s);
        p('#282334', x + s * 0.031, -0.064, f * 0.042, 0.013, 0.024, 0.017, bola, 0.653 * f, 0, -0.411 * s);
      }
  reunir(dedos, false);
  const alas = [-1, 1].map(l => {
    const lado = new T.Group(),
      brazo = new T.Group(),
      mano = new T.Group();
    lado.scale.x = l;
    lado.position.set(l * 0.067, 0.043, 0.011);
    cuerpo.add(lado);
    lado.add(brazo);
    brazo.add(mano);
    mano.position.set(0.352, 0.021, 0.142);
    // Secundarias claras por debajo y borde posterior oscuro.
    p(cafe, 0.169, 0.008, 0.047, 0.438, 0.073, 0.207, ovo, 0, -0.361);
    p(pardo, 0.18, 0.028, 0.074, 0.402, 0.051, 0.157, ovo, 0, -0.368);
    p(nieve, 0.171, -0.018, 0.046, 0.406, 0.049, 0.192, ovo, 0, -0.346);
    for (let j = 0; j < 10; j++) {
      const a = j / 9,
        x = 0.024 + 0.335 * a,
        z = 0.129 * a;
      p(j % 2 ? cafe : dorso, x, 0.001 + 0.006 * a, z - 0.067, 0.082, 0.046, 0.262, ovo, 0.084, 0.18);
      p(nieve, x, -0.022, z - 0.049, 0.078, 0.026, 0.211, ovo, 0.082, 0.18);
      p('#745747', x, -0.036, z - 0.059, 0.066, 0.013, 0.028, bola, 0.071, 0.18);
      p(j % 2 ? pardo : dorso, x, 0.025, z - 0.013, 0.066, 0.032, 0.142, bola);
    }
    p(borde, 0.335, -0.017, 0.124, 0.117, 0.052, 0.105, ovo, 0, -0.24);
    reunir(brazo, false);
    // Primarias separadas en el extremo de la mano.
    p(dorso, 0.119, 0.001, -0.059, 0.341, 0.061, 0.17, ovo, 0, 0.319);
    p(nieve, 0.149, -0.021, -0.078, 0.327, 0.032, 0.143, ovo, 0, 0.331);
    for (let j = 0; j < 9; j++) {
      const a = -0.053 + 0.166 * j,
        r = [0.351, 0.426, 0.448, 0.437, 0.407, 0.355, 0.314, 0.283, 0.257][j];
      const x = r * 0.492 * cos(a),
        z = -0.042 - r * 0.492 * sin(a);
      p(j % 2 ? borde : cafe, x, -0.012 - 0.002 * j, z, r * 1.013, 0.028, 0.074 + 0.004 * j, ovo, 0, a);
      p(j % 2 ? sombra : nieve, x * 0.851, -0.024 - 0.002 * j, z * 0.883, r * 0.721, 0.024, 0.074, ovo, 0, a);
      p('#896c57', x * 0.817, 0.002 - 0.001 * j, z * 0.846, r * 0.556, 0.017, 0.043, bola, 0, a);
    }
    p(cafe, 0.036, -0.034, -0.04, 0.163, 0.028, 0.123, ovo);
    p(pardo, 0.063, 0.018, -0.042, 0.239, 0.045, 0.128, ovo, 0, 0.332);
    reunir(mano, false);
    return { brazo, mano };
  });
  ovo.dispose();
  const superficies: T.Mesh[] = [];
  raiz.traverse(o => {
    if (o instanceof T.Mesh) {
      o.material.color.setRGB(1.233, 1.208, 1.177);
      o.material.roughness = 0.827;
      superficies.push(o);
    }
  });
  function mover(g: Guincho, nivel: number) {
    raiz.position.set(g.x, nivel + g.y, g.z);
    raiz.rotation.set(0, g.mirada, 0);
    cuerpo.rotation.set(g.cabeceo, 0, g.ladeo, 'ZXY');
    cabeza.rotation.set(g.ojos - 0.424 * g.cabeceo, 0.131 * sin(g.t * 3.743), -0.714 * g.ladeo, 'YXZ');
    cola.rotation.x = -0.031 - 0.314 * g.abrir;
    cola.scale.x = 0.829 + 0.714 * g.abrir;
    patas.position.set(0, -0.048 - 0.022 * g.estirar, -0.033 + 0.129 * g.patas);
    patas.rotation.x = 1.214 - (1.793 + g.cabeceo) * g.patas - 0.285 * g.estirar;
    patas.scale.y = 1 + 0.192 * g.patas;
    dedos.scale.set(0.572 + 0.428 * g.patas, 1, 0.436 + 0.564 * g.patas);
    dedos.rotation.x = 0.417 * g.patas;
    for (const { brazo, mano } of alas) {
      brazo.rotation.set(-0.394 * g.recoger, 0.882 * g.recoger, g.alzar, 'ZXY');
      mano.rotation.set(0.138 * g.arriba, 0.191 + 0.472 * g.recoger, 0.916 * g.ala - 0.041 - 0.334 * g.arriba, 'ZYX');
    }
  }
  return { raiz, cabeza, cuerpo, dedos, alas, superficies, mover };
}
