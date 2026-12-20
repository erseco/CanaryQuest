import * as T from 'three';
import { REYES } from '../../data/dialogos';
import { PATIO } from '../sitios/reyes-plano';
import type { Obras } from '../sitios/pinar-taller';
import { dosBronces } from '../sitios/bronces';

const { PI, sin, cos, sqrt } = Math;
const madera = '#67382a',
  piedra = '#625a57',
  sombra = '#392a2d',
  hierro = '#302c33',
  dorado = '#dba955';
const blanco = '#fffef6';
const CAMPANA = 3.466,
  MEDIO = -1.237;

/** Paño definido de perfil. El vacío bajo el arco se conserva desde
 * cualquiera de los dos lados de la tapia. */
export function perfil(o: Obras, f: T.Shape, x: number, y: number, z: number, grosor: number, angulo = 0, color = blanco) {
  const g = new T.ExtrudeGeometry(f, { depth: grosor, bevelEnabled: false, curveSegments: 12 });
  g.translate(0, 0, -grosor / 2)
    .rotateY(angulo)
    .translate(x, y, z);
  o.anadir(g, color);
}
function sobreArco(o: Obras, x: number, z: number, ancho: number, alto: number, a = 0) {
  const f = new T.Shape();
  f.moveTo(-ancho, 0);
  f.bezierCurveTo(-ancho, alto * 1.336, ancho, alto * 1.336, ancho, 0);
  f.lineTo(ancho, 0.641);
  f.lineTo(-ancho, 0.641);
  perfil(o, f, x, 8.868, z, 0.267, a);
}

function espadaña(o: Obras) {
  const {
    cal,
    bloque,
    tocar,
    t: {
      pieza,
      formas: { caja, esfera },
    },
  } = o;
  const nombre = REYES.bronces.nombre;
  const x = CAMPANA,
    z = MEDIO;
  cal(x, 4.737, z, 1.601, 5.246, 2.411);
  tocar(nombre, '#fcf9eb', x, 5.032, z + 0.015, 1.59, 4.53, 2.443);
  for (const l of [-1, 1]) {
    for (const k of [-1, 1]) cal(x + l * 0.681, 8.418, z + k * 1.063, 0.291, 1.998, 0.285);
    sobreArco(o, x, z + l * 1.062, 0.557, 0.457);
    sobreArco(o, x + l * 0.683, z, 0.94, 0.523, PI / 2);
    bloque(madera, x, 8.776, z + l * 0.61, 1.329, 0.124, 0.135);
    bloque('#926044', x, 8.853, z + l * 0.61, 1.186, 0.054, 0.148);
  }
  for (const [h, w, d] of [
    [7.326, 1.703, 2.511],
    [7.471, 1.825, 2.617],
    [9.396, 1.741, 2.503],
    [9.563, 1.918, 2.676],
  ]) {
    cal(x, h, z, w, 0.189, d);
    bloque('#b8a797', x, h - 0.116, z, w - 0.051, 0.041, d - 0.077);
  }
  const chapitel = new T.CylinderGeometry(0.113, 1.053, 1.738, 4).rotateY(PI / 4);
  o.anadir(chapitel.scale(1.087, 1, 1.647).translate(x, 10.513, z), blanco);
  pieza(esfera, '#fff7dd', x, 11.38, z, 0.162, 0.148, 0.166);
  bloque(hierro, x, 11.804, z, 0.063, 0.952, 0.059);
  bloque(hierro, x, 11.983, z, 0.641, 0.077, 0.068);
  for (const l of [-1, 1]) bloque(hierro, x + 0.272 * l, 11.983, z, 0.046, 0.169, 0.073);
  bloque(hierro, x, 12.181, z, 0.183, 0.043, 0.063);
  // Placa a los pies del hueco y dos tramos de escalera exterior.
  bloque('#443b36', x, 6.821, 0.014, 0.683, 0.446, 0.14);
  o.rotulo(nombre, '1948', x, 6.821, 0.091, 0.613, 0.359, '#f8e6bf', '#63584f');
  for (let i = 0; i < 21; i++) {
    const h = (i + 1) * 0.233,
      b = -9.241 + i * 0.309;
    cal(4.079, PATIO + h / 2, b, 0.987, h, 0.331);
    bloque('#726663', 4.079, PATIO + h, b, 0.994, 0.091, 0.34);
    if (!(i % 5)) bloque(hierro, 4.518, PATIO + h + 0.369, b, 0.048, 0.826, 0.059);
  }
  o.barra(hierro, [4.515, 3.271, -9.348], [4.515, 8.097, -2.945], 0.071);
  cal(4.027, 4.654, -2.662, 1.054, 5.15, 0.539);
  pieza(caja, piedra, 4.027, 7.263, -2.662, 1.137, 0.085, 0.628);
  const campanas = dosBronces(o.t, [
    [x, 8.737, z + 0.637, 1.163, 293.66],
    [x, 8.737, z - 0.638, 1.006, 392],
  ]);
  for (const m of campanas.superficies) o.marcar(nombre, m);
  return campanas;
}

export function portada(o: Obras) {
  const {
    cal,
    bloque,
    tejado,
    tocar,
    t: {
      pieza,
      formas: { esfera, caja },
    },
  } = o;
  const nombre = REYES.fachada.nombre;
  cal(0, 4.24, -8.461, 6.846, 4.24, 16.612);
  tejado(0, 6.431, -8.427, 7.15, 16.911, 1.584, true, '#cd9577');
  // Antepecho triangular encalado y breve voladizo de las tejas.
  for (const z of [-0.088, -16.843]) {
    const f = new T.Shape();
    f.moveTo(-3.592, 0);
    f.lineTo(3.592, 0);
    f.lineTo(0, 1.666);
    f.lineTo(-3.592, 0);
    perfil(o, f, 0, 6.302, z, 0.214);
    for (const l of [-1, 1]) pieza(caja, '#fffdf4', l * 1.776, 7.256, z, 3.996, 0.153, 0.298, 0, 0, -l * 0.4249);
  }
  for (const l of [-1, 1]) {
    const extremo = REYES.alero.nombre;
    if (l > 0) tocar(extremo, '#603828', 3.529, 6.372, -11.893, 0.134, 0.171, 8.917);
    for (let j = 0; j < 82; j++) {
      const z = -0.273 - 0.202 * j;
      pieza(esfera, j % 3 ? '#ae5232' : '#853e2b', 3.555 * l, 6.414, z, 0.132, 0.066, 0.094, 0, 0, -0.453 * l);
    }
    for (const z of [-10.411, -14.742]) {
      const x = 3.437 * l;
      if (l > 0) tocar(extremo, madera, x, 4.913, z, 0.085, 1.497, 0.947);
      else bloque(madera, x, 4.913, z, 0.085, 1.497, 0.947);
      pieza(caja, '#394652', x * 1.015, 4.922, z, 0.043, 1.292, 0.739);
      for (const k of [-1, 0, 1]) bloque('#915b36', x * 1.023, 4.91, z + 0.232 * k, 0.052, 1.313, 0.054);
      for (const k of [-1, 0, 1]) bloque('#6c4930', x * 1.023, 4.91 + 0.341 * k, z, 0.054, 0.04, 0.822);
      cal(x, 4.141, z, 0.282, 0.112, 1.081);
      o.t.ventanas.push([x * 1.016, 4.922, z, 0.054, 1.286, 0.743]);
    }
  }
  for (const [i, y] of [2.91, 3.373, 4.291, 5.686].entries()) {
    const x = -3.216 - 0.059 * (i % 2);
    bloque(i % 2 ? piedra : '#504746', x, y, -0.294, 0.524 - (i % 2) * 0.101, 0.343, 0.412);
  }
  // Umbral en arco. Las tablas de las hojas acaban a distinta altura.
  const arco = new T.Shape();
  arco.moveTo(-0.983, 0);
  arco.lineTo(-0.983, 2.297);
  arco.absarc(0, 2.297, 0.983, PI, 0, true);
  arco.lineTo(0.983, 0);
  const hueco = new T.ExtrudeGeometry(arco, { depth: 0.127, bevelEnabled: false, curveSegments: 16 });
  // El toque en el muro encuadra la fachada. En las hojas entra en la nave.
  tocar(nombre, '#fff3d4', 0, 4.284, -0.253, 6.811, 4.108, 0.146);
  const maderaOscura = new T.MeshStandardMaterial({ color: sombra, roughness: 0.89 });
  o.recortables.push(maderaOscura);
  const puerta = o.t.superficie(hueco, maderaOscura, 0, PATIO + 0.133, -0.144, 1, 1, 1, 1);
  hueco.dispose();
  for (let i = 0; i < 16; i++) {
    const x = (i - 7.5) * 0.11,
      h = 2.16 + sqrt(0.885 ** 2 - x * x);
    bloque(i % 2 ? '#864f33' : '#75422e', x, PATIO + 0.239 + h / 2, 0.016, 0.105, h, 0.083);
  }
  for (let i = 0; i < 22; i++) {
    const a = (PI * (i + 0.5)) / 22;
    pieza(caja, '#53352a', 0.933 * cos(a), PATIO + 2.386 + 0.933 * sin(a), 0.035, 0.119, 0.149, 0.143, 0, 0, a);
  }
  for (const x of [-0.922, 0, 0.922]) bloque('#482b24', x, 3.597, 0.065, 0.102, 2.276, 0.082);
  for (const l of [-1, 1]) {
    for (const h of [2.758, 3.695, 4.553]) {
      bloque(madera, l * 0.46, h, 0.091, 0.843, 0.107, 0.079);
      for (const k of [0.149, 0.76]) pieza(esfera, '#b67e42', l * k, h, 0.141, 0.029, 0.036, 0.034);
    }
    pieza(esfera, dorado, 0.132 * l, 3.528, 0.177, 0.056, 0.054, 0.087);
    const x = l * 1.885;
    cal(x, 2.49, 0.117, 1.581, 0.537, 0.622);
    bloque('#766e6c', x, 2.789, 0.119, 1.629, 0.083, 0.651);
    bloque(piedra, l * 0.879, 2.369, 0.443, 0.47, 0.222, 0.827);
  }
  bloque('#85766f', 0, 2.357, 0.397, 1.942, 0.168, 0.707);
  bloque('#a2978b', 0, 2.309, 0.772, 2.422, 0.144, 0.339);
  for (let i = 0; i < 8; i++)
    pieza(caja, i % 2 ? '#b47742' : '#a66a3a', (i - 3.5) * 0.135, 2.402, 0.709, 0.131, 0.055, 1.013, 0.216);
  return { campanas: espadaña(o), puerta };
}
