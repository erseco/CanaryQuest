import * as T from 'three';
import type { Taller } from '../maqueta';
import { aparcar } from './coches';
import { ALUMBRADO, ARAUCARIAS, BANCOS, COCHES, MESAS, PLAZAS } from './restinga-plano';

const granito = '#ece4d0', hierro = '#2c3742', teca = '#915339';

/** Losetas a matajunta. La textura se repite a ambos lados de la calzada. */
function acera(t: Taller) {
  const suelo = document.createElement('canvas');
  suelo.width = 384;
  suelo.height = 256;
  const c = suelo.getContext('2d')!;
  c.fillStyle = '#b7a08a';
  c.fillRect(0, 0, 384, 256);
  for (let fila = 0; fila < 8; fila++) for (let i = 0; i < 6; i++) {
    const x = 64 * i - 32 * (fila % 2), y = fila * 32;
    c.fillStyle = ['#e5d3b9', '#dcc9b0', '#e3ceb5', '#e5cdb1'][(t.azar() * 4) | 0];
    for (const u of x < 0 ? [x, x + 384] : [x]) c.fillRect(u + 1, y + 1, 63, 31);
    c.fillStyle = '#f9eacf';
    for (const u of x < 0 ? [x, x + 384] : [x]) c.fillRect(u + 1, y + 1, 62, 1);
  }
  for (let i = 0; i < 5300; i++) {
    c.fillStyle = i % 2 ? '#f5ebd462' : '#96725d29';
    c.fillRect(t.azar() * 384, t.azar() * 256, 1.4, 1.25);
  }
  const map = new T.CanvasTexture(suelo);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 4;
  map.colorSpace = T.SRGBColorSpace;
  const loseta = new T.MeshStandardMaterial({ map, roughness: 0.94 });
  const tramo = new T.BoxGeometry(1, 1, 1, 16, 1, 5);
  t.superficie(tramo, loseta, -8.5, -0.09, -2.15, 43, 0.18, 11.7, 3.14);
  tramo.dispose();
}

/** La calle termina en la plazoleta de la playa. El paso de peatones
 * apunta al centro del muelle viejo entre las dos hileras de coches. */
function calzada(t: Taller, asfalto: T.MeshStandardMaterial) {
  const { pieza, formas: { caja } } = t;
  const pavimento = new T.BoxGeometry(1, 1, 1, 10, 1, 1);
  t.superficie(pavimento, asfalto, -17.25, -0.016, -0.4, 25.5, 0.052, 1.86, 5);
  pavimento.dispose();
  for (const z of [-1.32, 1.5]) {
    pieza(caja, '#bda58e', -17.25, 0.014, z, 25.5, 0.037, 0.1);
  }
  pieza(caja, '#c08967', -17.25, 0.001, 1, 25.5, 0.024, 1.02);
  for (const x of PLAZAS) {
    for (const lado of [-1, 1]) {
      pieza(caja, '#ffdc6b', x + lado * 1.26, 0.017, 1, 0.046, 0.01, 0.91);
      pieza(caja, '#ffdc6b', x + lado * 1.09, 0.017, 0.57, 0.32, 0.01, 0.046);
    }
  }
  for (const { x, color, furgo } of COCHES) aparcar(t, color, x, 0.016, 0.97, -Math.PI / 2, furgo);
  pieza(caja, '#6d6c6d', -18, 0.015, 0.074, 1.97, 0.008, 2.73);
  for (let i = 0; i < 7; i++) pieza(caja, '#f2eadc', -18, 0.023, -1.04 + i * 0.37, 1.66, 0.01, 0.18);
  for (const x of [-19.21, -16.8]) pieza(caja, '#f5ebde', x, 0.016, -0.44, 0.076, 0.012, 1.44);
}

function malecon(t: Taller) {
  const { pieza, ventanas, formas: { caja, poste, esfera } } = t;
  for (const [a, b] of [[-20.16, -19.4], [-16.6, -0.15]]) {
    const x = (a + b) / 2;
    pieza(caja, '#534e51', x, 0.208, 3.58, b - a, 0.43, 0.26);
    pieza(caja, granito, x, 0.46, 3.58, b - a + 0.025, 0.083, 0.33);
    for (let u = a + 0.19; u < b - 0.12; u += 0.37) {
      for (const z of [3.454, 3.706]) {
        pieza(esfera, t.azar() > 0.42 ? '#67585a' : '#3f3c45',
          u, 0.19 + t.azar() * 0.041, z, 0.207, 0.2, 0.048, 0, 0, t.azar());
      }
    }
  }
  for (const x of BANCOS) {
    for (const lado of [-1, 1]) {
      pieza(caja, granito, x + lado * 0.68, 0.218, 2.92, 0.166, 0.436, 0.54);
      pieza(caja, granito, x + lado * 0.68, 0.572, 2.718, 0.149, 0.473, 0.121, -0.14);
    }
    for (let i = 0; i < 3; i++) pieza(caja, teca, x, 0.449, 2.79 + i * 0.158, 1.66, 0.063, 0.137);
    for (let i = 0; i < 2; i++) pieza(caja, '#774531', x, 0.609 + i * 0.15, 2.776 - i * 0.025, 1.66, 0.126, 0.073, -0.14);
  }
  const arco = new T.TorusGeometry(0.223, 0.031, 5, 9, Math.PI);
  for (const x of ALUMBRADO) {
    pieza(poste, hierro, x, 0.28, 3.22, 0.153, 0.56, 0.153);
    pieza(poste, hierro, x, 1.37, 3.22, 0.076, 1.94, 0.076);
    pieza(arco, hierro, x, 2.34, 3, 1, 1, 1, 0, Math.PI / 2);
    pieza(poste, hierro, x, 2.315, 2.777, 0.218, 0.107, 0.218);
    pieza(poste, hierro, x, 2.26, 2.777, 0.388, 0.05, 0.388);
    ventanas.push([x, 2.151, 2.777, 0.212, 0.181, 0.219]);
    pieza(poste, hierro, x, 2.043, 2.777, 0.223, 0.06, 0.223);
  }
  arco.dispose();
}

/** Ramas en pisos separados. Cada verticilo gira unos grados respecto
 * al de abajo. La guía queda visible entre las ramas de la copa. */
function araucaria(t: Taller, x: number, alto: number) {
  const { pieza, formas: { caja, poste, esfera } } = t;
  const z = 2.92;
  pieza(caja, '#64524c', x, 0.012, z, 0.78, 0.045, 0.78);
  pieza(poste, '#755549', x, alto / 2, z, 0.139, alto, 0.139);
  for (let piso = 0; piso < 8; piso++) {
    const y = 2.26 + (alto - 2.26) * piso / 7, largo = 1.36 - 0.14 * piso;
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + piso * 0.47;
      const dx = Math.cos(a) * largo, dz = -Math.sin(a) * largo;
      pieza(caja, '#4f5344', x + dx / 2, y, z + dz / 2, largo, 0.05, 0.061, 0, a);
      for (let j = 0; j < 3; j++) {
        const s = 0.36 + j * 0.285;
        const color = ['#245648', '#346e4f', '#498151', '#688d55'][(i + piso) % 2 + j];
        pieza(esfera, color, x + dx * s, y + j * j * 0.026, z + dz * s,
          largo * 0.302, 0.135, largo * (0.238 - j * 0.069), 0, a, j * 0.21);
      }
    }
  }
  pieza(esfera, '#82a254', x, alto + 0.13, z, 0.14, 0.335, 0.14);
}

function terrazas(t: Taller) {
  const { pieza, formas: { poste, caja } } = t;
  const lona = new T.ConeGeometry(1, 1, 10);
  const pliegue = new T.CylinderGeometry(0.055, 0.172, 1.11, 8);
  for (const [i, x] of MESAS.entries()) {
    const z = -2.01, sillas = ['#34578a', '#fdfbf4', '#303c45', '#ebeff1'][i];
    pieza(poste, hierro, x, 0.297, z, 0.09, 0.59, 0.09);
    pieza(caja, granito, x, 0.587, z, 0.694, 0.066, 0.694);
    for (const d of [-1, 1]) {
      const u = x + d * 0.525;
      pieza(caja, sillas, u, 0.327, z, 0.365, 0.06, 0.372);
      pieza(caja, sillas, u + d * 0.159, 0.53, z, 0.065, 0.368, 0.372, 0, 0, -d * 0.126);
      for (const dz of [-0.125, 0.125]) for (const dx of [-0.13, 0.13]) {
        pieza(caja, sillas, u + dx, 0.155, z + dz, 0.047, 0.311, 0.046);
      }
    }
    pieza(poste, '#f4f1e7', x + 0.17, 0.678, z + 0.162, 0.123, 0.12, 0.123);
    pieza(poste, '#763f28', x + 0.17, 0.739, z + 0.162, 0.103, 0.012, 0.103);
    pieza(poste, teca, x, 1.11, z, 0.046, 2.22, 0.046);
    if (i === 1 || i === 2) {
      pieza(pliegue, '#fff7de', x, 1.54, z, 1, 1, 1);
      pieza(poste, '#3f5975', x, 1.245, z, 0.277, 0.069, 0.277);
    } else {
      pieza(lona, '#fffaf0', x, 2.067, z, 0.959, 0.32, 0.959);
      pieza(lona, i ? '#274878' : '#eadfc1', x, 2.021, z, 0.975, 0.313, 0.975);
    }
  }
  pliegue.dispose();
  lona.dispose();
}

export function avenidaMaritima(t: Taller, asfalto: T.MeshStandardMaterial) {
  acera(t);
  calzada(t, asfalto);
  malecon(t);
  terrazas(t);
  ARAUCARIAS.forEach((x, i) => araucaria(t, x, i ? 4.85 : 5.26));
}
