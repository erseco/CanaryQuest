import * as T from 'three';
import type { Sitio, Taller } from '../maqueta';
import { tallerDePiezas } from '../piezas';
import { PORTAL } from './frontera-plano';
import { AMARRE, FLETES } from '../../sistemas/Pescante';
import { falua, mercancia } from '../falua';
import { GOLFO } from '../../data/dialogos';
import { lajasDeCosta } from './lajas';

/** Letras de cinco filas en relieve, fundidas con las demás piezas. */
const glifos: Record<string, number[]> = {
  A: [2, 5, 7, 5, 5], E: [7, 4, 6, 4, 7], F: [7, 4, 6, 4, 4], H: [5, 5, 7, 5, 5],
  L: [4, 4, 4, 4, 7], N: [5, 7, 7, 7, 5], O: [7, 5, 5, 5, 7], R: [6, 5, 6, 5, 5], T: [7, 2, 2, 2, 2],
};
function letras(t: Taller, texto: string, x: number, y: number, z: number, p: number, colores: string[]) {
  const inicio = x - (2 * texto.length - 1) * p;
  for (let i = 0; i < texto.length; i++) {
    const color = colores[i % colores.length];
    glifos[texto[i]]?.forEach((mascara, fila) => {
      for (let j = 0; j < 3; j++) if (mascara & (4 >> j)) {
        t.pieza(t.formas.caja, color, inicio + (4 * i + j) * p, y + (4.5 - fila) * p, z, p, p, 1.28 * p);
      }
    });
  }
}

/** Baranda de madera redonda. Los postes quedan fuera del corredor libre. */
export function baranda(t: Taller, x: number, z: number, u: number, v: number, y = 0.4) {
  const { pieza, formas: { poste, caja } } = t;
  const n = Math.ceil(Math.hypot(u - x, v - z) / 1.54);
  for (let i = 0; i <= n; i++) {
    const a = x + (u - x) * i / n, b = z + (v - z) * i / n;
    pieza(poste, '#845439', a, y + 0.37, b, 0.145, 1.04, 0.145);
    pieza(poste, '#cfa071', a, y + 0.905, b, 0.15, 0.04, 0.15);
  }
  for (const h of [0.34, 0.78]) pieza(caja, h > 0.6 ? '#b88455' : '#936442', (x + u) / 2, y + h,
    (z + v) / 2, Math.hypot(u - x, v - z), 0.096, 0.088, 0, Math.atan2(z - v, u - x));
}

/** Casa de La Punta. Representación exterior y embarcadero de época. */
export function puntagrande(t: Taller) {
  const { pieza, superficie, ventanas, formas: { caja, esfera, poste } } = t;
  const muro = lajasDeCosta(true);
  const x = PORTAL.x, crema = '#ebdfc9', azul = '#195676', laton = '#d7a254';
  // Macizo engastado en la punta, ligeramente retranqueado en la planta alta.
  superficie(caja, muro, x, -0.49, 5.7, 6.4, 1.68, 8.53, 3.9);
  const baja = superficie(caja, muro, x, 1.45, 5.57, 5.92, 2.26, 7.92, 3);
  const alta = superficie(caja, muro, x, 3.57, 5.72, 5.59, 2.12, 7.56, 3);
  pieza(caja, '#544846', x, 4.62, 5.72, 5.46, 0.07, 7.37);
  // Hastial y petos ondulados que se levantan en las esquinas.
  for (const lado of [-1, 1]) {
    const a = x + lado * 2.7;
    for (let i = 0; i < 10; i++) {
      const h = 0.18 + 0.55 * Math.cos(i * Math.PI / 9) ** 4;
      pieza(caja, '#524949', a, 4.57 + h / 2, 2.28 + i * 0.77, 0.28, h, 0.79);
    }
    superficie(caja, muro, x + lado * 2.42, 2.9, 9.5, 0.79, 4.54, 0.49, 3);
    pieza(caja, '#4b4242', x + lado * 2.42, 5.18, 9.5, 0.84, 0.11, 0.54);
    for (const z of [2.67, 4.1, 5.56, 7.02, 8.48]) {
      // Dintel profundo blanco y carpintería oscura, escotillas en el piso bajo.
      pieza(caja, crema, x + lado * 2.82, 3.48, z, 0.15, 1.46, 0.85);
      pieza(caja, '#383b44', x + lado * 2.91, 3.48, z, 0.06, 1.26, 0.65);
      ventanas.push([x + lado * 2.95, 3.48, z, 0.026, 1.08, 0.47]);
      pieza(caja, '#493d37', x + lado * 2.98, 3.76, z, 0.04, 0.05, 0.62);
      pieza(caja, crema, x + lado * 2.89, 2.76, z, 0.29, 0.09, 0.95);
      pieza(poste, laton, x + lado * 2.99, 1.6, z, 0.58, 0.09, 0.58, 0, 0, Math.PI / 2);
      pieza(poste, '#1e4151', x + lado * 3.05, 1.6, z, 0.44, 0.06, 0.44, 0, 0, Math.PI / 2);
    }
  }
  for (const z of [1.89, 9.57]) {
    const lado = z < 5 ? -1 : 1;
    const fila = z < 5 ? [-1.57, 0, 1.57] : [-1.62, 1.62];
    for (const a of fila) {
      pieza(caja, crema, x + a, 3.5, z, 0.66, 1.29, 0.16);
      pieza(caja, azul, x + a, 3.5, z + lado * 0.09, 0.52, 1.1, 0.06);
      ventanas.push([x + a, 3.5, z + lado * 0.13, 0.39, 0.96, 0.045]);
    }
  }
  // Testero hacia el agua. El pretil de la cubierta sube en las
  // esquinas. Las tres escotillas repiten el latón de los costados.
  for (let j = -5; j <= 5; j++) {
    const h = .149 + .478 * (j / 5) ** 4;
    pieza(caja, j % 3 ? '#504643' : '#514849', x + .466 * j, 4.603 + h / 2, 2.021, .477, h, .226);
  }
  for (const a of [-1.57, 0, 1.57]) {
    pieza(poste, laton, x + a, 1.61, 1.57, .528, .081, .528, Math.PI / 2);
    pieza(poste, '#234455', x + a, 1.61, 1.508, .41, .061, .41, Math.PI / 2);
    pieza(caja, crema, x + a, 2.833, 1.754, .822, .094, .269);
    pieza(caja, '#544842', x + a, 3.717, 1.72, .445, .046, .036);
  }
  // Puerta azul sobre el rellano. Los escalones reciben el sol desde un lado.
  superficie(caja, muro, x, 4.73, 9.47, 4.25, 0.43, 0.43, 3);
  const entrada = portal(t);
  pieza(caja, '#c5b7a4', x, 4.22, 9.64, 2.08, 0.19, 0.48);
  for (const lado of [-1, 1]) {
    pieza(poste, '#334047', x + lado * 1.18, 1.17, 11.57, 0.12, 1.46, 0.12);
    pieza(poste, laton, x + lado * 1.18, 1.87, 11.57, 0.34, 0.12, 0.34);
    pieza(esfera, '#fff3d4', x + lado * 1.18, 2.11, 11.57, 0.246, 0.26, 0.246);
  }
  for (const dx of [-1.02, 1.02]) pieza(poste, '#32383b', x + dx, 5.05, 9.4, 0.06, 0.71, 0.06);
  pieza(caja, '#333139', x, 5.41, 9.4, 2.7, 0.8, 0.09);
  for (const dx of [-1.02, 1.02]) {
    pieza(caja, '#7b6f61', x + dx, 5.276, 9.323, .069, .879, .065);
    pieza(caja, '#7b6f61', x + dx, 5.021, 8.929, .061, .097, 1.112, -.748);
  }
  letras(t, GOLFO.rotulo, x, 5.14, 9.485, 0.108, ['#ffeab1']);
  baranda(t, 79.45, 12.94, 79.45, 15.92);
  baranda(t, 84.65, 12.86, 84.65, 15.76);
  baranda(t, 85.65, -1.02, 85.65, 10.86);
  baranda(t, 85.65, -1.02, 80.98, -1.02);
  baranda(t, 84.68, 15.76, 86.57, 15.76);
  const letrasFrontera = superficie(caja, muro, 76.94, 0.23, 15.59, 5.28, 0.96, 0.72, 3);
  letras(t, GOLFO.letrero, 76.94, 0.71, 15.76, 0.112, ['#fbcd69', '#e27748', '#fff6db', '#69b7ad', '#84afe0']);

  // Cambio de pavimento y bordillo en el mirador. Los parterres liberan la salida al sendero.
  pieza(caja, '#ccbaa5', 82.04, 0.406, 15.92, 4.86, 0.023, 0.21);
  for (const a of [79.57, 84.53]) {
    pieza(caja, '#cebca2', a, 0.402, 14.19, 0.12, 0.02, 3.51);
    for (let i = 0; i < 10; i++) pieza(caja, '#6d6261', a, 0.417, 12.57 + 0.345 * i, 0.12, 0.012, 0.036);
  }
  for (const a of [75.3, 83.8]) {
    pieza(caja, '#544945', a, 0.23, 21.93, 5.19, 0.69, 1.17);
    pieza(caja, '#c6b69b', a, 0.58, 21.46, 5.21, 0.13, 0.23);
    for (let i = 0; i < 8; i++) {
      const px = a - 2.19 + i * 0.62;
      pieza(esfera, i % 2 ? '#829657' : '#739278', px, 0.61, 21.92, 0.47, 0.28 + i % 3 * 0.12, 0.46);
      if (i % 3) continue;
      for (let j = 0; j < 5; j++) {
        pieza(esfera, j % 2 ? '#acb667' : '#7b994d', px + 0.31 * Math.cos(j * 1.25), 0.85,
          22 + 0.22 * Math.sin(j * 1.25), 0.23, 0.56, 0.14, 0.62 * Math.sin(j * 1.25), 0, -0.75 * Math.cos(j * 1.25));
      }
    }
  }
  for (let i = 0; i < 10; i++) {
    pieza(caja, '#a5978d', 75.17 + i * 1.14, 0.403, 20.86, 1.09, 0.015, 0.33);
  }
  const indicador = posteSendero(t, 77.89, 15.18, 0.64, true);

  // Recreación del pescante del embarcadero. El aparejo queda sobre el agua.
  const metal = '#484147', ocre = '#a66b42';
  const hierro = new T.MeshStandardMaterial({ color: metal });
  const mastil = superficie(poste, hierro, 79.91, 1.09, -1.06, 0.28, 3.26, 0.28, 1);
  pieza(poste, ocre, 79.91, 2.83, -1.06, 0.35, 0.23, 0.35);
  const pluma = superficie(caja, hierro, 79.91, 2.56, -2.31, 0.13, 0.15, 2.93, 1, 0.18);
  pieza(caja, ocre, 79.91, 1.93, -2.28, 0.11, 0.11, 2.69, 0.52);
  pieza(poste, ocre, 79.91, 2.77, -3.64, 0.42, 0.18, 0.42, 0, 0, Math.PI / 2);
  pieza(poste, metal, 79.91, 1.89, -3.78, 0.034, 1.94, 0.034);
  pieza(esfera, ocre, 79.91, 0.91, -3.78, 0.124, 0.18, 0.124);
  // Los bultos salen del bote y se quedan en la plataforma al oeste del camino.
  superficie(caja, muro, 76.48, -0.5, 0.24, 1.32, 1.69, 2.78, 2);
  for (let i = 0; i < 9; i++) pieza(caja, i % 2 ? '#a0694a' : '#bf8760', 76.48, 0.38, -1 + i * 0.31, 1.31, 0.093, 0.3);
  const amarre = new T.Group(), bote = falua(), bultos = FLETES.map(f => mercancia(f.id));
  const pescante: T.Mesh[] = [mastil, pluma];
  amarre.position.set(79.91, -1.03, -3.95);
  amarre.userData.rumbo = 0;
  bote.position.y = 0.59;
  bote.scale.setScalar(0.8);
  amarre.add(bote);
  t.escena.add(amarre);
  const descargar = (n: number) => bultos.forEach((b, i) => {
    if (i < n) {
      t.escena.add(b);
      b.scale.setScalar(0.8);
      b.position.set(76.46, 0.43 + 0.8 * AMARRE, -0.63 + i * 0.87);
    } else {
      bote.add(b);
      b.scale.setScalar(1);
      b.position.set(FLETES[i].banco, AMARRE, 0);
    }
  });
  descargar(0);
  bote.traverse(m => { if (m instanceof T.Mesh) pescante.push(m); });
  return { muro, entrada, falua: { amarre, descargar }, hitos: [
    { nombre: GOLFO.pescante, superficies: pescante },
    { nombre: GOLFO.hotel, superficies: [alta, baja] },
    { nombre: GOLFO.maceta, superficies: [indicador] },
    { nombre: GOLFO.mirador, superficies: [letrasFrontera] },
  ] };
}


/** Los dos extremos del paseo se pueden escoger tocando la propia señal. */
export function posteSendero(t: Taller, x: number, z: number, y: number, oeste: boolean, destino?: string) {
  const tabla = document.createElement('canvas');
  tabla.width = 512;
  tabla.height = 112;
  const c = tabla.getContext('2d')!;
  c.fillStyle = '#294e50';
  c.fillRect(0, 0, 512, 112);
  c.strokeStyle = '#ffdb8d';
  c.lineWidth = 6;
  c.strokeRect(4, 4, 504, 104);
  c.fillStyle = '#fff8dd';
  c.font = 'bold 66px sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(destino ?? (oeste ? GOLFO.aMaceta : GOLFO.aPuntas), oeste ? 305 : 207, 58, 367);
  c.translate(oeste ? 73 : 439, 56);
  if (!oeste) c.scale(-1, 1);
  c.beginPath();
  c.moveTo(-36, 0);
  c.lineTo(1, -30);
  c.lineTo(1, -8);
  c.lineTo(36, -8);
  c.lineTo(36, 8);
  c.lineTo(1, 8);
  c.lineTo(1, 30);
  c.fill();
  const map = new T.CanvasTexture(tabla);
  map.colorSpace = T.SRGBColorSpace;
  const material = new T.MeshStandardMaterial({ map, roughness: 0.85 });
  t.pieza(t.formas.poste, '#925839', x, y + 0.94, z, 0.19, 2.12, 0.19);
  t.pieza(t.formas.caja, '#70442f', x, y + 1.67, z + 0.1, 3.19, 0.74, 0.14);
  const senal = new T.Mesh(new T.PlaneGeometry(3.12, 0.6825), material);
  senal.position.set(x, y + 1.67, z + 0.18);
  senal.receiveShadow = true;
  t.escena.add(senal);
  return senal;
}

/** Subida entre pretiles, umbral y dos hojas que giran en sus goznes.
 * La abertura iluminada es el destino táctil. El resto de la fachada
 * mantiene la visita histórica al pie de las escaleras. */
function portal(t: Taller) {
  const { caja, poste } = t.formas;
  const { x, rellano, inicio, alto, pasos } = PORTAL;
  const d = (inicio - rellano) / pasos;
  const h = (alto - 0.4) / pasos;
  for (let i = 0; i <= pasos; i++) {
    const cima = i === pasos;
    const z = cima ? (rellano + 9.56) / 2 : inicio - (i + 0.5) * d;
    const fondo = cima ? rellano - 9.56 : d;
    const y = cima ? alto : 0.4 + (i + 0.5) * h;
    t.pieza(caja, '#847770', x, (y + 0.35) / 2, z, 1.93, y - 0.39, fondo + 0.009);
    t.pieza(caja, cima ? '#ad9380' : '#c7baa5', x, y - 0.018, z + 0.01, 1.93, 0.036, fondo + 0.021);
    for (const lado of [-1, 1]) {
      t.pieza(caja, i % 3 ? '#51494c' : '#615456', x + lado * 1.14, 0.563 + y / 2, z,
        0.41, y + 0.355, fondo + 0.008);
      t.pieza(caja, '#766964', x + lado * 1.14, y + 0.786, z, 0.44, 0.111, fondo * (cima ? 1 : 1.48),
        cima ? 0 : Math.atan(h / d));
    }
  }
  const fondo = new T.MeshStandardMaterial({ color: '#bd713c', emissive: '#844119' });
  const puerta = t.superficie(caja, fondo, x, 2.848, 9.662, 1.848, 2.404, 0.183, 2);
  puerta.name = 'Portal azul';
  t.pieza(caja, '#584035', x, 1.936, 9.762, 1.798, 0.464, 0.053);
  for (const lado of [-1, 1]) {
    t.pieza(caja, '#473e3b', x + lado * 0.944, 2.785, 9.684, 0.122, 2.68, 0.319);
    t.pieza(caja, '#aa703f', x + lado * 0.698, 3.029, 9.759, 0.105, 2.06, 0.053);
  }
  t.pieza(caja, '#594336', x, 3.779, 9.785, 0.031, 0.521, 0.038);
  t.pieza(poste, '#f5ae45', x, 3.512, 9.786, 0.516, 0.102, 0.102);
  t.ventanas.push([x, 3.369, 9.8, 0.308, 0.202, 0.046]);
  t.pieza(caja, '#a63d2b', x, 1.696, 10.105, 1.362, 0.024, 0.404);
  const { pieza, reunir, bola } = tallerDePiezas();
  const hojas = [-1, 1].map(lado => {
    const hoja = new T.Group();
    hoja.position.set(x + lado * 0.883, alto, 9.906);
    t.escena.add(hoja);
    const centro = -lado * 0.437;
    for (let i = 0; i < 5; i++)
      pieza(i % 2 ? '#195676' : '#265d79', -lado * (i + 0.5) * 0.175, 1.176, 0, 0.169, 2.314, 0.089);
    pieza('#15334b', centro, 1.618, 0, 0.672, 1.068, 0.121);
    pieza('#67acb1', centro, 1.618, 0, 0.563, 0.924, 0.149);
    for (const y of [1.459, 1.802]) pieza('#103e56', centro, y, 0, 0.642, 0.048, 0.183);
    pieza('#15455c', centro, 1.618, 0, 0.061, 0.982, 0.159);
    pieza('#0f435c', centro, 0.529, 0, 0.676, 0.73, 0.121);
    pieza('#2a6680', centro, 0.529, 0, 0.573, 0.62, 0.133);
    pieza('#e7af52', -lado * 0.755, 0.932, 0.092, 0.119, 0.121, 0.113, bola);
    reunir(hoja);
    return { hoja, lado };
  });
  let apertura = 0;
  const actualizar: NonNullable<Sitio['actualizar']> = (dt, _t, pos, _texto, _hablar, reducido) => {
    const proximo = pos.z >= 9.66 && Math.hypot(pos.x - x, pos.z - 10.23) <= 4.24;
    const f = proximo ? 1 : 0;
    if (apertura === f) return;
    apertura = reducido ? f : T.MathUtils.clamp(apertura + (proximo ? dt : -dt) * 2.48, 0, 1);
    for (const { hoja, lado } of hojas) hoja.rotation.y = lado * 1.987 * T.MathUtils.smoothstep(apertura, 0, 1);
  };
  return { puerta, actualizar, fondo };
}
