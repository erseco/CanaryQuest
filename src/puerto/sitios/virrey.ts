import * as T from 'three';
import { VALVERDE } from '../../data/dialogos';
import type { Sitio, Taller } from '../maqueta';
import { ALTA, MEDIA, BALDOSAS, ESCALINATAS, PEREZ, PALMAS } from './valverde-plano';
import { losa } from './terreno';

const cal = '#fff8e9', moldura = '#e5e3de', basalto = '#575260';
const { PI, sin, cos } = Math;

function torneado(perfil: number[][], lados = 6) {
  return new T.LatheGeometry(perfil.map(([r, h]) => new T.Vector2(r, h)), lados);
}

/** El hueco se abre de verdad. Una pieza continua forma las dos
 * enjutas y el intradós del arco rebajado de cada tramo del soportal. */
export function enjutas() {
  const puntos: number[] = [];
  for (let k = 0; k < 10; k++) {
    const a = PI * k / 10, b = PI * (k + 1) / 10;
    const x = cos(a), y = sin(a), u = cos(b), v = sin(b);
    for (const z of [-0.5, 0.5])
      puntos.push(x,y,z, u,v,z, u,1.08,z, u,1.08,z, x,1.08,z, x,y,z);
    puntos.push(x,y,-0.5, x,y,0.5, u,v,-0.5, u,v,-0.5, x,y,0.5, u,v,0.5);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(puntos, 3));
  geo.computeVertexNormals();
  return geo;
}

function galeria(t: Taller) {
  const { pieza, formas: { caja, poste }, ventanas } = t;
  const arco = enjutas();
  const x0 = -10.52, d = 2.038, frente = 9.008;
  pieza(caja, '#645f56', -4.406, 0.243, 9.286, 12.36, 1.04, 1.3);
  pieza(caja, '#3e4844', -4.406, 1.486, 9.978, 12.36, 2.98, 0.39);
  for (let i = 0; i <= 6; i++) {
    const x = x0 + i * d;
    pieza(caja, cal, x, 1.412, frente, 0.265, 2.032, 0.342);
    pieza(caja, moldura, x, 0.773, frente, 0.312, 0.134, 0.389);
    if (i === 6) break;
    const centro = x + d / 2;
    pieza(arco, cal, centro, 2.1, frente, d / 2 - 0.132, 0.528, 0.342);
    pieza(caja, '#305a51', centro, 1.625, 9.718, 1.754, 1.76, 0.16);
    for (let k = 0; k < 7; k++) pieza(caja, '#25453f', centro, 0.963 + k * 0.205, 9.632, 1.743, 0.038, 0.025);
    pieza(caja, '#243838', centro, 1.627, 9.618, 0.074, 1.78, 0.04);
    pieza(poste, '#3a4342', centro, 2.578, 9.47, 0.24, 0.068, 0.24);
    ventanas.push([centro, 2.533, 9.47, 0.15, 0.048, 0.15]);
  }
  pieza(caja, cal, -4.406, 2.898, 9.42, 12.498, 0.685, 1.205);
  pieza(caja, moldura, -4.406, 3.188, 9.42, 12.57, 0.121, 1.32);
  arco.dispose();
}

function balaustradas(t: Taller) {
  const { pieza, formas: { caja, poste } } = t;
  const balaustre = torneado([[0.068,0], [0.063,0.053], [0.039,0.155], [0.078,0.27], [0.076,0.32], [0.037,0.409], [0.055,0.486]]);
  const copa = torneado([[0.113,0], [0.073,0.068], [0.141,0.141], [0.132,0.171], [0.05,0.241], [0.067,0.296], [0,0.386]], 8);
  function pilastra(x: number, y: number, z: number) {
    pieza(caja, '#888893', x, y + 0.43, z, 0.34, 0.86, 0.34);
    for (const h of [0.13, 0.43, 0.794]) pieza(caja, moldura, x, y + h, z, 0.38, 0.052, 0.38);
    pieza(caja, cal, x, y + 0.874, z, 0.43, 0.098, 0.43);
    pieza(copa, cal, x, y + 0.917, z, 1, 1, 1);
  }
  function tramo(x0: number, z0: number, x1: number, z1: number, y: number, n: number) {
    const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz), a = -Math.atan2(dz, dx);
    const x = x0 + dx / 2, z = z0 + dz / 2;
    pieza(caja, basalto, x, y + 0.074, z, l, 0.215, 0.185, 0, a);
    pieza(caja, moldura, x, y + 0.18, z, l, 0.076, 0.21, 0, a);
    pieza(caja, cal, x, y + 0.728, z, l, 0.093, 0.196, 0, a);
    const pasos = Math.max(2, Math.round(l / (n * 0.246)));
    for (let k = 0; k <= n; k++) {
      pilastra(x0 + dx * k / n, y, z0 + dz * k / n);
      if (k === n) continue;
      for (let j = 1; j < pasos; j++) {
        const f = (k + j / pasos) / n;
        pieza(balaustre, cal, x0 + dx * f, y + 0.21, z0 + dz * f, 1, 1, 1);
      }
    }
  }
  tramo(-10.4, 9.035, 1.64, 9.035, ALTA, 4);
  tramo(-10.05, 2.936, -7.49, 2.936, MEDIA, 1);
  tramo(-7.177, 3.316, -7.177, 4.474, MEDIA, 1);
  tramo(-7.177, 7.165, -7.177, 8.534, MEDIA, 1);
  tramo(-10.05, 8.788, -7.737, 8.788, MEDIA, 1);
  tramo(-5.372, 7.316, -5.372, 8.495, 0, 1);
  tramo(-5.372, 3.273, -5.372, 4.361, 0, 1);
  tramo(2.121, 6.494, 2.121, 8.482, 0, 1);
  tramo(2.121, 3.381, 2.121, 4.502, 0, 1);
  tramo(-6.34, -0.5, -6.34, 2.74, 0, 1);
  for (const z of [4.533, 7.089]) {
    const a = Math.atan(MEDIA / 1.95);
    pieza(caja, basalto, -6.445, 0.254, z, 1.641, 1.05, 0.224, 0, 0, -a);
    pieza(caja, moldura, -6.445, 0.796, z, 1.657, 0.072, 0.269, 0, 0, -a);
  }
  for (const x of [2.089, 5.103]) {
    const a = Math.atan(ALTA / 6.5);
    if (x < 3) pieza(caja, basalto, x, 1.646, 6.25, 0.219, 0.86, 6.725, -a);
    pieza(caja, cal, x, 2.055, 6.25, 0.252, 0.091, 7.064, -a);
  }
  tramo(5.19, 9.723, 5.19, 12.549, ALTA, 1);
  for (const [x, z, y] of [[-10.55,3.8,MEDIA], [-6.19,-0.5,0], [5.21,12.76,ALTA], [5.18,3.24,0], [2.105,8.483,0]]) {
    pieza(poste, '#31363f', x, y + 1.413, z, 0.068, 2.826, 0.068);
    pieza(poste, '#383d45', x, y + 0.186, z, 0.151, 0.372, 0.151);
    pieza(poste, '#373f44', x, y + 2.904, z, 0.384, 0.065, 0.384);
    t.ventanas.push([x, y + 2.813, z, 0.187, 0.116, 0.187]);
  }
  balaustre.dispose();
  copa.dispose();
}


function enlosar(t: Taller) {
  const { pieza, formas: { caja } } = t;
  const tonos = ['#d3b694', '#e3c9a5', '#d2bc9e', '#e3c4a0', '#d5b896', '#e0bd91'];
  for (const { r: [x0, z0, x1, z1], y = 0 } of BALDOSAS) {
    const w = x1 - x0, d = z1 - z0, nx = Math.round(w / 0.88), nz = Math.round(d / 0.79);
    pieza(caja, '#826f67', (x0 + x1) / 2, y - 0.513, (z0 + z1) / 2, w + 0.056, 0.972, d + 0.056);
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const lado = i === 0 || j === 0 || i === nx - 1 || j === nz - 1;
      const color = lado ? '#d2c2aa' : tonos[(i * 13 + j * 7 + i * j * 5 + j * j) % tonos.length];
      pieza(caja, color, x0 + (i + 0.5) * w / nx, y - 0.026, z0 + (j + 0.5) * d / nz,
        w / nx - 0.015, 0.052, d / nz - 0.015);
    }
  }
  for (const { r: [x, z, fin, hasta], y = 0, y2 = 0 } of ESCALINATAS) {
    const n = Math.max(5, Math.ceil(Math.abs(y - y2) / 0.146));
    const dx = (fin - x) / n;
    for (let k = 0; k < n; k++) {
      const alto = y + (y2 - y) * (k + 0.5) / n;
      const h = alto + 0.3;
      pieza(caja, '#93816c', x + dx * (k + 0.5), alto - h / 2 - 0.026, (z + hasta) / 2, dx, h, hasta - z);
      pieza(caja, k % 2 ? '#dcc4a1' : '#ecd5b4', x + dx * (k + 0.5), alto - 0.021,
        (z + hasta) / 2, dx + 0.034, 0.042, hasta - z + 0.03);
    }
  }
  losa(t, PEREZ, '#ada69a');
  const largo = Math.hypot(ALTA, 6.5), a = -Math.atan(ALTA / 6.5);
  for (const x of [2.468, 4.731])
    pieza(caja, '#dfd6c6', x, ALTA / 2, 6.25, 0.463, 0.096, largo, a);
  for (let i = 1; i < 27; i++)
    pieza(caja, '#817d7b', 3.6, ALTA * i / 27 + 0.002, 3 + 6.5 * i / 27, 1.874, 0.008, 0.018, a);
  // Zócalos cierran el canto de las terrazas sobre el talud.
  for (let j = 0; j < 17; j++) {
    const y = ALTA * (j + 0.57) / 17;
    pieza(caja, j % 2 ? '#665d5c' : '#625a5a', 3.604, y / 2 - 0.187, 3 + (j + 0.5) * 6.5 / 17, 2.828, y + 0.21, 0.389);
  }
  pieza(caja, basalto, 3.61, 1.174, 10.959, 2.86, 2.781, 3.005);
  pieza(caja, basalto, -4.051, 1.37, 11.314, 12.842, 2.55, 2.672);
  pieza(caja, '#686064', -8.885, 0.094, 5.86, 3.12, 1.19, 5.49);
  for (const [x0, x1, z, y0, y1] of [[-12.5,-10.2,7,1.28,MEDIA], [-12.5,-10.37,11.1,1.936,ALTA]]) {
    for (const a of [-1, 1]) {
      const l = Math.hypot(x1-x0, y1-y0) - 0.718, giro = Math.atan2(y1-y0, x1-x0);
      pieza(caja, basalto, (x0+x1)/2, (y0+y1)/2, z+a*1.14, l, 0.953, 0.21, 0, 0, giro);
      pieza(caja, moldura, (x0+x1)/2, (y0+y1)/2+0.531, z+a*1.14, l, 0.087, 0.271, 0, 0, giro);
    }
  }
}

function sombra(t: Taller) {
  const { pieza, formas: { caja, esfera, poste } } = t;
  function banco(x: number, z: number, giro: number) {
    for (const lado of [-1, 1]) {
      const px = x + cos(giro) * 0.636 * lado, pz = z - sin(giro) * 0.636 * lado;
      pieza(caja, '#53433b', px, 0.184, pz, 0.113, 0.368, 0.42, 0, giro);
      pieza(caja, '#53433b', px + 0.204 * sin(giro), 0.624, pz + 0.204 * cos(giro), 0.067, 0.57, 0.071, 0, giro);
    }
    for (let i = 0; i < 3; i++)
      pieza(caja, '#ca5939', x + (i - 1) * 0.154 * sin(giro), 0.405, z + (i - 1) * 0.154 * cos(giro),
        1.68, 0.089, 0.14, 0, giro);
    for (const y of [0.679, 0.847])
      pieza(caja, '#bd4933', x + 0.177 * sin(giro), y, z + 0.177 * cos(giro), 1.68, 0.136, 0.067, 0, giro);
  }
  banco(-1.206,8.084,0);
  banco(-5.641,-5.98,-PI/2);
  for (const [x, z] of PALMAS) {
    const y = z > 9 ? ALTA : x < -7 ? MEDIA : 0;
    pieza(poste, moldura, x, y + 0.068, z, 0.988, 0.156, 0.988);
    pieza(poste, '#685342', x, y + 0.157, z, 0.845, 0.056, 0.845);
  }
  for (const [x,z,r,tilt] of [[-4.5,-7.4,1.01,0], [0.6,-7.4,0.93,0], [0.64,5.57,1.38,0.219]]) {
    pieza(poste, '#857467', x, 0.124, z, r * 1.063, 0.256, r * 1.063);
    pieza(poste, '#ac9683', x, 0.262, z, r * 1.114, 0.107, r * 1.114);
    pieza(poste, '#544133', x, 0.305, z, r * 0.967, 0.063, r * 0.967);
    pieza(poste, '#6d4934', x - tilt, 1.576, z, 0.244, 2.872, 0.272, 0, 0, tilt);
    for (let j = 0; j < 4; j++) {
      const a = 1.67 * j;
      pieza(poste, '#735039', x - tilt * 1.78 + cos(a) * 0.31, 2.814, z + sin(a) * 0.34, 0.163, 1.31, 0.17, 0, -a, -0.626);
    }
    for (let j = 0; j < 24; j++) {
      const a = j * 2.4, h = j / 24;
      const d = r * Math.sqrt(1 - h * h);
      const color = ['#335744','#306b50','#498448','#709341','#98ab51'][Math.floor(h*3 + (j%3)*0.742)];
      pieza(esfera, color, x - 2*tilt + d*cos(a), 2.871 + 1.37*r*h, z + d*sin(a), r*0.702, r*0.644, r*0.686, 0.5, a);
    }
    for (let j = 0; j < 8; j++) {
      const a = j * 2.4;
      pieza(esfera, j%2 ? '#f0a03b' : '#d75750', x+0.34*r*cos(a), 0.365, z+0.34*r*sin(a), 0.114,0.096,0.128);
    }
  }
  pieza(poste, '#b8a189', -8.126, MEDIA + 0.139, 7.945, 1.28, 0.329, 1.124);
  for (const [x,z,h] of [[-8.412,7.815,1.747],[-7.992,8.049,2.54],[-8.093,7.682,0.856]]) {
    pieza(poste, '#896954', x, MEDIA + h/2, z, 0.106, h, 0.12);
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4, d = 0.269 - i * 0.01;
      pieza(esfera, ['#69833e','#80943b','#adb44c'][i%3], x + d*cos(a), MEDIA + h + 0.028*i,
        z + d*sin(a), 0.058, 0.446, 0.068, 0, -a, -1.5 + 0.085*i);
    }
  }
}

/** Plaza Virrey de Manila y calle Pérez Galdós. */
export function plazaVirrey(t: Taller, hitos: NonNullable<Sitio['hitos']>) {
  enlosar(t);
  galeria(t);
  balaustradas(t);
  sombra(t);
  const gris = new T.MeshStandardMaterial({ color: '#555561' });
  const tramo = t.superficie(t.formas.caja, gris, -7.303, 0.31, 3.838, 0.27, 1.128, 1.444, 1);
  const otro = t.superficie(t.formas.caja, gris, -7.303, 0.31, 7.903, 0.27, 1.128, 1.513, 1);
  hitos.push({ nombre: VALVERDE.plaza.nombre, superficies: [tramo, otro] });
  const tapia = t.superficie(t.formas.caja, gris, 5.103, 1.646, 6.25, 0.219, 0.86,
    6.725, 1, -Math.atan(ALTA / 6.5));
  hitos.push({ nombre: VALVERDE.calle.nombre, superficies: [tapia] });
  return gris;
}
