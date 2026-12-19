import * as T from 'three';
import { PINAR } from '../../data/dialogos';
import { ALCORQUES, CUBIERTAS, LIBROS, PLAZA as y } from './pinar-plano';
import type { Obras } from './pinar-taller';

const cal = '#fffbee', canela = '#ae4739', junco = '#ffdb91', verde = '#397374';
const madera = '#804530', sombra = '#4c3538', hierro = '#31434a';
const z = -4.155;
const { PI, sin, cos } = Math;

function balcon(o: Obras, x: number, h: number, frente: number, ancho: number, fondo: number, tinte = cal) {
  const { bloque } = o;
  const columna = new T.LatheGeometry([
    [0.072,0], [0.072,0.093], [0.048,0.11], [0.06,0.155],
    [0.09,0.228], [0.091,0.28], [0.043,0.54], [0.052,0.601],
    [0.082,0.649], [0.082,0.704], [0.054,0.724], [0.061,0.8],
  ].map(p => new T.Vector2(p[0],p[1])), 6);
  const a = frente + fondo - 0.058;
  const n = Math.round(ancho / 0.267);
  bloque(tinte, x, h, frente + fondo / 2, ancho + 0.103, 0.114, fondo);
  bloque(tinte, x, h + 0.853, a, ancho + 0.104, 0.091, 0.176);
  for (let k = 0; k < n; k++)
    o.t.pieza(columna, cal, x - ancho / 2 + ancho / n * (k + 0.5), h + 0.053, a, 1, 0.963, 1);
  if (fondo > 0.36) for (const lado of [-1,1]) {
    const u = x + ancho / 2 * lado;
    bloque(tinte, u, h + 0.853, frente + fondo / 2, 0.155, 0.098, fondo);
    for (let k = 0; k < 3; k++)
      o.t.pieza(columna, cal, u, h + 0.045, frente + k * fondo / 3, 1, 0.963, 1);
  }
  columna.dispose();
}

function casino(o: Obras) {
  const { t, cal: pared, bloque, tocar, rotulo, barra } = o;
  const cent = 0.101;
  pared(cent, y + 3.023, z - 2.71, 11.163, 6.328, 5.42);
  bloque(canela, cent, y + 0.444, z, 11.174, 0.893, 0.087);
  for (const a of [-1,1]) bloque(canela, cent + a * 5.372, y + 3.091, z, 0.423, 6.294, 0.227);
  for (const [nivel, alto, vuelo] of [[3.021,0.096,0.138],[6.033,0.176,0.217],[6.185,0.117,0.342],[6.301,0.178,0.395]])
    bloque(canela, cent, y + nivel, z, 11.271, alto, vuelo);
  for (const a of [-1,1]) {
    bloque(cal, cent + a * 5.421, y + 3.414, z - 2.711, 0.24, 6.93, 5.471);
    bloque(canela, cent + a * 5.421, y + 6.938, z - 2.711, 0.293, 0.116, 5.497);
    bloque(cal, cent + a * 2.465, y + 6.71, z - 0.087, 0.678, 0.681, 0.262);
  }
  bloque(cal, cent, y + 6.487, z - 5.278, 10.959, 0.762, 0.194);
  balcon(o, cent, y + 6.353, z - 0.188, 10.88, 0.242, canela);

  // Cuatro huecos con montante de abanico, balcón sobre las dos
  // puertas centrales y antepechos de balaustres en las exteriores.
  for (let i = 0; i < 4; i++) {
    const x = -3.98 + i * 2.714, nombre = i ? PINAR.bar.nombre : PINAR.casino.nombre;
    bloque(canela, x, y + 1.283, z + 0.034, 1.403, 2.646, 0.095);
    tocar(nombre, sombra, x, y + 1.218, z + 0.111, 1.178, 2.432, 0.112);
    t.ventanas.push([x, y + 2.239, z + 0.172, 1.027, 0.284, 0.029]);
    for (const s of [-1,1]) {
      bloque(madera, x + s * 0.453, y + 1.089, z + 0.184, 0.18, 2.03, 0.09);
      bloque('#a66235', x + s * 0.439, y + 0.53, z + 0.243, 0.125, 0.837, 0.054);
      bloque(madera, x + s * 0.199, y + 2.245, z + 0.203, 0.054, 0.314, 0.04);
    }
    const arco = new T.Shape();
    arco.moveTo(-0.717,0);
    arco.lineTo(0.717,0);
    arco.lineTo(0.717,2.104);
    arco.quadraticCurveTo(0,2.631,-0.717,2.104);
    arco.closePath();
    const molde = new T.ExtrudeGeometry(arco, { depth: 0.135, bevelEnabled: false, curveSegments: 6 });
    t.pieza(molde, canela, x, y + 3.314, z, 1, 1, 1);
    t.pieza(molde, sombra, x, y + 3.389, z + 0.031, 0.908, 0.93, 1);
    t.pieza(molde, '#f3bd71', x, y + 5.182, z + 0.064, 0.834, 0.171, 1);
    for (let k = -2; k <= 2; k++)
      barra(madera, [x, y + 5.212, z + 0.223], [x + 0.222*k, y + 5.584 - 0.023*k*k, z + 0.223], 0.044);
    molde.dispose();
    for (const s of [-1,1]) {
      bloque(madera, x + 0.299 * s, y + 4.285, z + 0.181, 0.568, 1.815, 0.084);
      for (let k = 0; k < 3; k++)
        bloque('#95553a', x + 0.299 * s, y + 3.683 + k*0.573, z + 0.229, 0.441, 0.477, 0.043);
    }
    if (i === 0 || i === 3) balcon(o, x, y + 3.367, z + 0.147, 1.369, 0.232);
  }
  bloque(canela, cent, y + 3.262, z + 0.467, 4.874, 0.209, 1.103);
  balcon(o, cent, y + 3.421, z + 0.165, 4.752, 0.807);
  rotulo(PINAR.bar.nombre, PINAR.mentidero, 0.116, y + 2.848, z + 0.157, 3.976, 0.488, '#684528', cal, 0, true);
  rotulo(PINAR.casino.nombre, PINAR.informacion, -2.985, y + 1.928, z + 0.118, 0.378, 0.467, cal, '#1776a6', 0, true);
  rotulo(PINAR.casino.nombre, PINAR.geologia, -4.987, y + 1.825, z + 0.157, 0.746, 0.273, verde, cal);
}

function esquina(o: Obras) {
  const { bloque, cal: pared, t, rotulo, tocar } = o;
  const x = 9.875, chachi = PINAR.chachi.nombre;
  pared(x, y + 1.131, z - 2.742, 8.344, 3.186, 5.45, '#efbcad');
  pared(x, y + 4.192, z - 2.742, 8.346, 2.937, 5.456, '#ffebc5');
  bloque(sombra, x, y + 0.268, z, 8.352, 0.548, 0.131);
  bloque('#ae6f57', x, y + 2.792, z, 8.41, 0.119, 0.187);
  bloque('#d58f6e', x, y + 5.713, z - 2.729, 8.526, 0.125, 5.781);
  for (let j = 0; j < 3; j++) {
    const u = 7.261 + 2.541 * j;
    bloque(madera, u, y + 4.014, z + 0.018, 1.127, 2.018, 0.132);
    t.ventanas.push([u, y + 4.058, z + 0.091, 0.883, 1.712, 0.026]);
    bloque('#fff4d8', u, y + 4.059, z + 0.119, 0.091, 1.804, 0.066);
    bloque('#fff4d8', u, y + 4.181, z + 0.119, 0.997, 0.086, 0.067);
    if (j === 2) continue;
    tocar(chachi, sombra, u, y + 1.57, z + 0.065, 1.296, 1.648, 0.077);
    t.ventanas.push([u, y + 1.569, z + 0.124, 1.151, 1.428, 0.066]);
    for (let l = -2; l <= 2; l++) bloque(hierro, u + l * 0.192, y + 1.586, z + 0.174, 0.034, 1.5, 0.042);
  }
  tocar(chachi, sombra, 12.35, y + 1.18, z + 0.078, 1.456, 2.399, 0.134);
  for (let j = 0; j < 9; j++)
    t.pieza(t.formas.caja, j % 2 ? cal : '#74babb', 11.502 + 0.212*j, y + 2.35, z + 0.392, 0.218, 0.087, 0.884, 0.396);
  bloque(sombra, 13.196, y + 2.935, z + 0.616, 1.302, 0.523, 0.162);
  rotulo(chachi, PINAR.rotulo, 13.196, y + 2.935, z + 0.719, 1.216, 0.41, junco, sombra);
  bloque('#ab775d', x, y + 2.893, z + 0.388, 3.376, 0.144, 0.899);
  bloque(hierro, x, y + 3.788, z + 0.793, 3.343, 0.078, 0.066);
  for (let i = -7; i <= 7; i++) bloque(hierro, x + 0.23 * i, y + 3.36, z + 0.793, 0.037, 0.874, 0.052);
  for (const a of [8.377,10.622]) {
    tocar(chachi, '#71c9aa', a, y + 0.742, -3.017, 0.768, 0.092, 0.748);
    t.pieza(t.formas.poste, '#3f7b68', a, y + 0.37, -3.017, 0.155, 0.72, 0.155);
    for (const s of [-1,1]) {
      bloque('#69b595', a + s*0.568, y + 0.37, -3.017, 0.301, 0.764, 0.473);
      bloque('#89dfb6', a + s*0.704, y + 0.727, -3.017, 0.066, 0.322, 0.486);
      t.pieza(t.formas.poste, cal, a + s*0.148, y + 0.86, -3.04, 0.115, 0.144, 0.115);
    }
    t.pieza(t.formas.poste, '#ffbe57', a + 0.056, y + 0.814, -2.824, 0.204, 0.058, 0.204);
  }
}

function publiteca(o: Obras) {
  const { t, bloque, tocar, rotulo, tejado } = o;
  const { x, z } = LIBROS;
  const nombre = PINAR.libros.nombre;
  const azul = '#245b74', ocre = '#c58447';
  const libros = ['#d2573b', '#418895', '#f4c768', '#9c4a59', '#577742', '#f3a761', '#4385ab', '#c07a50'];
  for (const [px, ancho, alto, color] of [[x - 2.094,1.19,1.941,ocre], [x,2.447,2.179,azul]] as const) {
    tocar(nombre, color, px, y + alto / 2, z, ancho, alto, 0.62);
    tejado(px, y + alto + 0.101, z, ancho + 0.315, 1.083, 0.262, true, undefined, nombre);
    for (const s of [-1,1]) bloque(color, px + s * (ancho / 2 - 0.061), y + alto / 2, z - 0.256, 0.121, alto, 0.572);
    for (let k = 0; k < 3; k++) {
      const estante = y + 0.376 + 0.444 * k;
      bloque('#ad6b3b', px, estante, z - 0.312, ancho - 0.142, 0.074, 0.443);
      for (let a = -ancho / 2 + 0.244; a < ancho / 2 - 0.143; ) {
        const h = 0.221 + t.azar() * 0.145, w = 0.049 + t.azar() * 0.077;
        const tinte = libros[Math.floor(t.azar() * libros.length)];
        bloque(tinte, px + a, estante + 0.042 + h / 2, z - 0.37, w, h, 0.239);
        bloque('#f9daa1', px + a, estante + h - 0.017, z - 0.492, w - 0.008, 0.014, 0.01);
        a += w + 0.015;
      }
    }
    bloque(madera, px, y + 1.716, z - 0.323, ancho - 0.126, 0.078, 0.416);
  }
  rotulo(nombre, PINAR.cartel, x, y + 1.944, z - 0.372, 2.131, 0.337, '#fff2be', azul, PI);
}

export function mentidero(o: Obras) {
  const { bloque, t, tocar, rotulo, tejado } = o;
  const { pieza, formas: { poste, esfera } } = t;
  casino(o);
  esquina(o);
  publiteca(o);
  const nombre = PINAR.plaza.nombre;
  // Los refugios miran a la travesía. Los dos bancos del fondo se
  // apoyan en el pretil de la plaza, por encima de las calles laterales.
  for (const x of CUBIERTAS) {
    for (const s of [-1,1]) {
      pieza(poste, madera, x + s * 1.616, y + 1.213, 4.875, 0.183, 2.42, 0.183);
      bloque('#a3917c', x + s*1.178, y + 0.216, 4.819, 0.254, 0.432, 0.537);
      bloque(madera, x + s * 1.621, y + 2.336, 4.878, 0.189, 0.147, 2.038);
    }
    tocar(nombre, '#97603b', x, y + 0.474, 4.836, 3.247, 0.137, 0.553);
    tocar(nombre, '#915632', x, y + 0.85, 5.079, 3.234, 0.458, 0.091);
    bloque(sombra, x, y + 2.385, 4.878, 4.048, 0.188, 0.162);
    tejado(x, y + 2.515, 4.878, 4.468, 2.327, 0.746, false, undefined, nombre);
    for (let i = 0; i < 21; i++) for (const s of [-1,1])
      pieza(poste, i % 3 ? '#c17449' : '#aa5837', x - 2.077 + i * 0.208,
        y + 2.619, 4.878 + 1.057 * s, 0.152, 0.424, 0.148, PI / 2 + s * 0.552);
  }
  for (const x of [-0.388,3.257]) {
    bloque(madera, x, y + 0.454, 11.57, 2.867, 0.117, 0.51);
    bloque('#9e653c', x, y + 0.817, 11.726, 2.867, 0.362, 0.101);
    for (const s of [-1,1]) bloque('#a78565', x + s, y + 0.22, 11.565, 0.35, 0.442, 0.451);
  }
  bloque(cal, 1.501, y - 0.346, 12.134, 17.147, 4.216, 0.317);
  for (const x of [-6.953,10.031]) {
    for (let i = 0; i < 8; i++) {
      const h = 1.185 + 0.176 * i;
      bloque(cal, x, y + 0.597 - h/2, 4.689 + i, 0.199, h, 1.012);
    }
    bloque('#dbcbb6', x, y + 0.633, 8.247, 0.246, 0.092, 8.087);
  }
  for (const [i,[x,pz]] of ALCORQUES.entries()) {
    bloque(cal, x, y + 0.233, pz, 1.173, 0.472, 1.173);
    bloque('#6d5039', x, y + 0.462, pz, 0.995, 0.062, 0.995);
    const h = i === 1 ? 2.61 : 3.057;
    pieza(poste, '#795038', x, y + (h + 0.42)/2, pz, 0.168, h - 0.38, 0.168, 0.024);
    for (let k = 0; k < 5; k++) {
      const a = i + k * PI * 0.4, u = x + cos(a) * 0.626, v = pz + sin(a) * 0.626;
      o.barra('#795038', [x, y + h - 0.93, pz], [u, y + h, v], 0.088);
      pieza(esfera, ['#80a04b','#6d9049','#617d40'][k%3], u, y + h + 0.055*k, v, 0.929, 0.915, 0.917);
      pieza(esfera, '#a7b94b', u + sin(a) * 0.5, y + h + 0.513, v, 0.497, 0.464, 0.556);
    }
    pieza(esfera, '#8eaa46', x, y + h + 0.687, pz, 0.951, 0.71, 0.878);
  }
  for (const [x,v] of [[-4.666,-2.413],[6.313,-2.419],[9.827,2.485],[-6.437,2.451]]) {
    pieza(poste, hierro, x, y + 1.515, v, 0.068, 3.027, 0.068);
    pieza(poste, hierro, x, y + 0.371, v, 0.148, 0.736, 0.148);
    pieza(poste, hierro, x, y + 3.028, v, 0.229, 0.059, 0.229);
    pieza(esfera, '#fff0b3', x, y + 3.296, v, 0.217, 0.283, 0.217);
    pieza(poste, '#d6a757', x, y + 3.574, v, 0.085, 0.143, 0.085);
    t.ventanas.push([x, y + 3.313, v, 0.269, 0.274, 0.269]);
  }
  rotulo(nombre, PINAR.guagua, 4.536, y + 2.224, 4.719, 1.07, 0.292, cal, verde, PI);
  for (let k = -3; k <= 3; k++)
    bloque(k % 2 ? '#f6edce' : '#7baf89', 8.341 + 0.544*k, y + 0.026, 0, 0.53, 0.032, 4.52);
  for (const s of [-1,1]) for (let k = 0; k < 2; k++) {
    const x = 10.221 + s * 0.293;
    const pz = 2.363 * (k ? 1 : -1);
    pieza(poste, verde, x, y + 0.362, pz, 0.112, 0.716, 0.112);
    pieza(poste, junco, x, y + 0.587, pz, 0.119, 0.105, 0.119);
  }
}
