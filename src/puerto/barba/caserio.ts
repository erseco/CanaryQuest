import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { BARBA, PASEO_BARBA } from '../../data/dialogos';
import { PARCELAS } from '../sitios/barba-plano';
import { jardin, sombra } from './jardines';

const contras = ['#387778', '#217ca3', '#267961', '#a74e3a', '#447986', '#497b58', '#275674', '#567946'];
const cales = ['#fffdf4', '#fffffe', '#faf6e9', '#fffced'];

function hueco(o: Obras, x: number, z: number, color: string, paso = false, abierta = false, nombre?: string) {
  const { bloque, cal } = o;
  const h = paso ? 2.16 : 1.034,
    w = paso ? 0.976 : 1.064,
    y = paso ? 1.13 : 1.584;
  cal(x, y, z + 0.035, w + 0.254, h + 0.227, 0.148, '#e1d6c6');
  if (nombre) o.tocar(nombre, color, x, y, z + 0.121, w, h, 0.076);
  else bloque(color, x, y, z + 0.121, w, h, 0.076);
  if (!paso || abierta) {
    bloque('#304452', x, y + (paso ? 0.272 : 0), z + 0.168, w - 0.164, h - (paso ? 0.771 : 0.152), 0.038);
    if (!paso) o.t.ventanas.push([x, y, z + 0.191, w - 0.222, h - 0.237, 0.02]);
    for (const a of [-1, 0, 1])
      bloque(color, x, y + (paso ? 0.272 : 0) + a * 0.237, z + 0.209, w - 0.081, 0.057, 0.073);
    bloque(color, x, y + (paso ? 0.272 : 0), z + 0.201, 0.065, h - (paso ? 0.7 : 0), 0.086);
  } else {
    for (let i = 0; i < 5; i++) bloque('#293e40', x + (i - 2) * 0.164, y, z + 0.167, 0.009, 1.93, 0.014);
    for (const a of [-1, 1]) bloque(color, x, y + a * 0.722, z + 0.184, w - 0.099, 0.136, 0.092);
  }
  if (paso) {
    bloque('#efbd61', x + 0.324, 1.076, z + 0.248, 0.092, 0.116, 0.085);
    cal(x, 0.108, z + 0.25, 1.27, 0.179, 0.47, '#d7cabe');
  } else {
    cal(x, 1.017, z + 0.167, 1.365, 0.107, 0.301);
    if (abierta)
      for (const lado of [-1, 1]) {
        const u = x + lado * 0.752;
        bloque(color, u, y, z + 0.14, 0.376, h, 0.082);
        for (let j = 0; j < 4; j++) bloque('#284947', u, y + j * 0.178 - 0.294, z + 0.186, 0.266, 0.033, 0.031);
      }
  }
}

function azotea(o: Obras, x: number, z: number, w: number, d: number, h: number, i: number) {
  const { bloque, cal } = o;
  cal(x, h * 0.5, z, w, h, d, cales[i % 4]);
  cal(x, h, z, w + 0.14, 0.154, d + 0.147);
  bloque(i % 3 ? '#d7c19f' : '#e5d8be', x, h + 0.076, z, w - 0.308, 0.047, d - 0.274);
  for (const l of [-1, 1]) {
    cal(x + l * (w * 0.5 - 0.064), h + 0.14, z, 0.132, 0.276, d + 0.011);
    cal(x, h + 0.14, z + l * (d * 0.5 - 0.061), w - 0.13, 0.276, 0.138);
  }
  if (i % 3 !== 0) {
    const u = x + (i % 2 ? 0.31 : -0.29) * w,
      v = z - 0.182 * d;
    cal(u, h + 0.416, v, 0.526, 0.886, 0.518);
    for (const l of [-1, 1]) cal(u + 0.177 * l, h + 0.961, v, 0.078, 0.326, 0.387);
    bloque('#4e624e', u, h + 0.946, v, 0.325, 0.171, 0.227);
    cal(u, h + 1.153, v, 0.678, 0.092, 0.67);
  }
  if ([3, 5, 7, 9, 10, 14, 16].includes(i)) {
    const u = x - 0.224 * w;
    for (let a = 0; a < 3; a++) {
      o.t.pieza(o.t.formas.caja, '#244664', u + a * 0.704, h + 0.434, z, 0.699, 0.083, 1.432, 0.294);
      for (let j = 0; j < 5; j++)
        bloque('#76949c', u + a * 0.704, h + 0.469 - 0.081 * (j - 2), z + (j - 2) * 0.271, 0.718, 0.044, 0.024);
    }
  }
}

function escuela(o: Obras) {
  const n = BARBA.escuela.nombre,
    x = 1.735,
    z = -16.484;
  azotea(o, x, z - 2.329, 6.897, 4.658, 3.376, 8);
  for (const a of [-1, 1]) {
    hueco(o, x + 2.523 * a, z, '#437e8c', a < 0, false, n);
    o.cal(x + a * 3.303, 1.714, z + 0.112, 0.253, 3.423, 0.347);
  }
  o.bloque('#588790', x, 0.339, z + 0.037, 6.751, 0.68, 0.094);
  o.tocar(n, '#674036', x, 1.875, z + 0.112, 3.274, 1.757, 0.119);
  o.rotulo(n, PASEO_BARBA.colegio, x, 3.062, z + 0.126, 2.053, 0.445, '#fbebc5', '#295a63');
  // Dibujo escolar original de El Río entre las dos islas.
  const papel = document.createElement('canvas');
  papel.width = 632;
  papel.height = 332;
  const c = papel.getContext('2d')!;
  c.fillStyle = '#4597bd';
  c.fillRect(0, 0, 632, 332);
  c.fillStyle = '#fff3c9';
  c.beginPath();
  c.arc(431, 68, 31, 0, Math.PI * 2);
  c.fill();
  const loma = (y: number, tinte: string, cima: number[]) => {
    c.fillStyle = tinte;
    c.beginPath();
    c.moveTo(0, y);
    cima.forEach((v, j) => c.lineTo((j * 632) / (cima.length - 1), v));
    c.lineTo(632, y);
    c.closePath();
    c.fill();
  };
  loma(162, '#9b6150', [147, 123, 101, 82, 121, 117, 131, 117, 104, 121, 99, 81]);
  loma(177, '#c17754', [166, 154, 112, 143, 131, 139, 145, 129, 161, 154, 98, 144]);
  loma(191, '#e8c27d', [177, 169, 154, 139, 166, 154, 165, 148, 158, 135, 174]);
  c.fillStyle = '#158597';
  c.fillRect(0, 190, 632, 142);
  c.fillStyle = '#a1e7db';
  for (let i = 0; i < 27; i++)
    c.fillRect(637 * ((i * 0.319) % 1), 204 + Math.sin(i * 1.52) * 12 + 1.642 * i, 12 + 19 * Math.sin(i), 4);
  loma(332, '#efcf83', [236, 242, 262, 263, 288, 301, 298, 284]);
  for (let i = 0; i < 7; i++) {
    const u = 22 + i * 34,
      v = 229 + i * 5;
    c.fillStyle = '#fff6dc';
    c.fillRect(u, v, 31, 22);
    c.fillStyle = '#276575';
    c.fillRect(u + 19, v + 9, 8, 13);
  }
  c.fillStyle = '#fff2c4';
  c.font = 'bold 34px Georgia, serif';
  c.fillText(PASEO_BARBA.rio, 323, 236);
  c.fillText(PASEO_BARBA.famara, 83, 65);
  c.fillStyle = '#684d35';
  c.fillText(PASEO_BARBA.isla, 49, 312);
  const map = new T.CanvasTexture(papel);
  map.colorSpace = T.SRGBColorSpace;
  const lamina = new T.Mesh(new T.PlaneGeometry(3.128, 1.643), new T.MeshStandardMaterial({ map, roughness: 0.957 }));
  lamina.position.set(x, 1.875, z + 0.18);
  lamina.receiveShadow = true;
  o.t.escena.add(lamina);
  o.marcar(n, lamina);
}
function casaSola(o: Obras) {
  const x = -99.64,
    z = -7.55,
    nombre = BARBA.ladrillos.nombre;
  azotea(o, x, z - 2.37, 5.363, 4.74, 2.73, 2);
  for (const a of [-1, 1]) hueco(o, x + a * 1.683, z, '#447f7a', false, true, nombre);
  hueco(o, x, z, '#326e70', true, false, nombre);
  o.cal(x + 3.696, 1.171, z - 1.742, 2.045, 2.341, 3.13);
  o.cal(x + 3.69, 2.344, z - 1.742, 2.139, 0.162, 3.242);
  for (let i = 0; i < 3; i++) o.t.maceta(x + 2.947 + i * 0.558, z + 0.363);
  for (let j = 0; j < 8; j++) {
    o.bloque('#ad7550', x - 3.63 + (j % 3) * 0.56, 0.137 + 0.253 * Math.floor(j / 3), z - 0.19, 0.52, 0.256, 0.324);
  }
}
export function caserio(o: Obras) {
  casaSola(o);
  for (let i = 0; i < PARCELAS.length; i++) {
    if (i === 8) {
      escuela(o);
      continue;
    }
    const r = PARCELAS[i],
      [a, f, b, z] = r;
    const w = b - a - 0.314,
      x = (a + b) * 0.5,
      d = (z - f) * (i < 6 ? 0.57 : i < 12 ? 0.597 : 0.785);
    const h = [2.825, 3.13, 3.074, 2.761, 3.46, 2.919, 3.656][i % 7],
      color = contras[i % 8];
    const frente = f + d;
    azotea(o, x, f + d * 0.5, w, d, h, i);
    const entrada = x + (i % 3 === 0 ? -0.695 : i % 3 === 1 ? 0.362 : 0);
    const nombre = i === 2 ? BARBA.jardin.nombre : undefined;
    hueco(o, entrada, frente, color, true, i % 3 === 1, nombre);
    for (const lado of [-1, 1]) {
      const u = x + w * 0.303 * lado;
      if (Math.abs(u - entrada) > 1.111) hueco(o, u, frente, color, false, w > 5.32, nombre);
      o.bloque(color, x + lado * w * 0.502, 1.596, f + 0.426 * d, 0.102, 0.946, 0.836);
      o.bloque('#264652', x + lado * (w * 0.5 + 0.068), 1.576, f + 0.426 * d, 0.043, 0.762, 0.113);
    }
    if (i < 11 || i === 15) jardin(o, r, entrada, frente, i, color);
    if ([0, 2, 4, 5, 6, 9, 11].includes(i)) sombra(o, x, z - 0.467, w * 0.906, z - frente - 0.277, i);
    if (i === 1 || i === 5 || i === 10 || i === 13) {
      const c = x - w * 0.363;
      o.cal(c, 1.19, frente + 0.503, w * 0.275, 2.381, 1.024);
      o.bloque(color, c, 1.476, frente + 1.055, 0.671, 0.877, 0.083);
    }
  }
  o.rotulo(BARBA.jardin.nombre, PASEO_BARBA.grafia, 0.327, 0.377, -5.025, 1.414, 0.284, '#295760', '#f7efdc');
}
