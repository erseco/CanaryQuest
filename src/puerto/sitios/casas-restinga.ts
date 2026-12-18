import * as T from 'three';
import { PUEBLOS } from '../../data/pueblos';
import type { Taller } from '../maqueta';

/** El frente bajo del pueblo se reconoce desde los pantalanes. Cada puerta
 * sigue en el centro de su volumen para coincidir con el umbral del paseo. */
export function casasDeLaRestinga(t: Taller) {
  const { pieza, superficie, ventanas, blanco, formas: { caja, poste, esfera } } = t;
  const cal = t.materiales.cal.clone(), oceano = t.materiales.cal.clone();
  cal.color.setRGB(1.48, 1.53, 1.6);
  oceano.color.set('#2676c9');
  const hierro = '#394851', cristal = '#30505f', teja = '#b4563d', espuma = '#eeebdd';
  const curva = new T.CylinderGeometry(0.5, 0.5, 1, 16);

  function ventanal(x: number, y: number, z: number, w: number, h: number, marco: string, luz = false) {
    pieza(caja, marco, x, y, z + 0.023, w, h, 0.055);
    if (luz) ventanas.push([x, y, z + 0.06, w - 0.101, h - 0.104, 0.023]);
    else {
      pieza(caja, cristal, x, y, z + 0.06, w - 0.097, h - 0.098, 0.026);
      pieza(caja, '#588196', x - w * 0.207, y + h * 0.15, z + 0.077, w * 0.273, h * 0.539, 0.01);
    }
    pieza(caja, marco, x, y, z + 0.087, 0.038, h, 0.026);
  }

  /** Botellas, máscara con junta de goma y bandera de buceo en la fachada. */
  function escuela(x: number, z: number) {
    const azul = '#154a7c';
    pieza(caja, hierro, x + 1.59, 0.143, z + 0.36, 0.901, 0.24, 0.54);
    for (let i = 0; i < 3; i++) {
      const u = x + 1.33 + i * 0.272;
      pieza(poste, i === 2 ? '#f5bc40' : '#c1d9e1', u, 0.612, z + 0.36, 0.219, 0.702, 0.219);
      pieza(esfera, '#bbcbd3', u, 0.946, z + 0.36, 0.119, 0.127, 0.12);
      pieza(poste, hierro, u, 0.605, z + 0.36, 0.234, 0.094, 0.234);
      pieza(caja, hierro, u, 1.094, z + 0.36, 0.069, 0.145, 0.066);
      pieza(poste, azul, u + 0.053, 1.139, z + 0.36, 0.092, 0.11, 0.092, 0, 0, Math.PI / 2);
    }
    pieza(caja, azul, x, 2.082, z + 0.117, 1.591, 0.514, 0.168);
    for (const lado of [-1, 1]) {
      pieza(esfera, blanco, x + lado * 0.199, 2.065, z + 0.223, 0.25, 0.17, 0.051);
      pieza(esfera, '#4dd4da', x + lado * 0.199, 2.056, z + 0.244, 0.191, 0.118, 0.051);
    }
    pieza(caja, '#ffb543', x + 0.491, 2.163, z + 0.263, 0.062, 0.392, 0.065, 0, 0, -0.225);
    pieza(caja, hierro, x - 1.99, 2.288, z + 0.432, 0.041, 0.041, 0.874);
    pieza(caja, '#d43d33', x - 1.99, 2.058, z + 0.51, 0.054, 0.44, 0.62);
    pieza(caja, blanco, x - 1.99, 2.058, z + 0.51, 0.06, 0.096, 0.68, 0.592);
  }

  function balcon(x: number, y: number, z: number, w: number, canto: string, redondo: boolean, lamas: boolean) {
    const ancho = redondo ? w - 0.78 : w;
    pieza(caja, blanco, x, y, z + 0.366, ancho, 0.143, 0.752);
    if (redondo) for (const d of [-1, 1]) {
      const esquina = x + d * ancho / 2;
      pieza(curva, blanco, esquina, y, z + 0.363, 0.758, 0.14, 0.758);
      pieza(curva, canto, esquina, y + 0.269, z + 0.363, 0.737, 0.409, 0.738);
      pieza(curva, blanco, esquina, y + 0.488, z + 0.363, 0.759, 0.056, 0.759);
    }
    for (const lado of [-1, 1]) {
      const u = x + lado * ancho / 2;
      pieza(caja, canto, u, y + 0.3, z + 0.38, 0.089, 0.512, 0.72);
    }
    if (lamas) {
      for (let i = 0; i < 4; i++) pieza(caja, canto, x, y + 0.168 + i * 0.118, z + 0.707, ancho, 0.059, 0.05);
      for (const d of [-1, 0, 1]) pieza(caja, hierro, x + d * ancho * 0.36, y + 0.287, z + 0.668, 0.04, 0.472, 0.046);
    } else {
      pieza(caja, canto, x, y + 0.27, z + 0.683, ancho, 0.399, 0.091);
      pieza(caja, blanco, x, y + 0.498, z + 0.682, ancho + 0.025, 0.069, 0.121);
    }
  }

  const fachadas = PUEBLOS['la-restinga'].casas.map((c, i) => {
    const { x, z, ancho: w, fondo: d, alto: h } = c;
    const buceo = c.interior === 'nautica', tasca = c.interior === 'taberna';
    const cofradia = z > 0;
    const frente = z + d / 2;
    const marco = ['#2b7088', '#536372', blanco, '#166a78', '#815036',
      '#1a686f', '#3b6586', '#628c8e', '#285485'][i];
    const canto = ['#fde6bd', '#909a9f', blanco, '#ae7343', '#ce7b63',
      '#4f807b', '#e08668', '#c17953', '#265883'][i];
    const pared = superficie(caja, buceo ? oceano : cal, x, h / 2, z, w, h, d, 2.77);
    const base = buceo ? 0.882 : tasca ? 0.445 : 0.335;
    pieza(caja, buceo ? '#726d6c' : canto, x, base / 2, z, w + 0.026, base, d + 0.028);
    pieza(caja, blanco, x, 0.877, frente + 0.038, 0.985, 1.784, 0.081);
    pieza(caja, buceo ? '#174472' : c.color, x, 0.853, frente + 0.095, 0.865, 1.705, 0.056);
    ventanal(x, 1.098, frente + 0.105, 0.646, 0.942, marco, i === 3);
    pieza(esfera, '#f1bf56', x + 0.342, 0.643, frente + 0.174, 0.057, 0.057, 0.058);
    pieza(caja, '#ccbb9f', x, 0.027, frente + 0.193, 1.153, 0.082, 0.38);
    for (const lado of [-1, 1]) {
      const u = x + w * 0.302 * lado;
      if (!buceo || lado < 0) ventanal(u, 0.901, frente, w * (tasca || buceo ? 0.307 : 0.261), 0.965, marco, tasca);
      if (i === 3 || i === 7) {
        for (const signo of [-1, 1]) {
          pieza(caja, marco, u + signo * w * 0.16, 0.91, frente + 0.065, 0.175, 0.995, 0.092);
        }
      }
      for (let j = 0; j < Math.floor(h / 1.62); j++) {
        const y = 0.99 + j * 1.663;
        pieza(caja, marco, x + lado * (w * 0.5 + 0.019), y, z + d * 0.123, 0.068, 0.871, 0.72);
        pieza(caja, cristal, x + lado * (w * 0.5 + 0.05), y, z + d * 0.123, 0.06, 0.76, 0.61);
      }
    }
    const pisos = h > 5 ? 2 : h > 3.35 ? 1 : 0;
    const arranque = buceo ? 2.36 : 2.028;
    for (let j = 0; j < pisos; j++) {
      const y = arranque + j * 1.73;
      if (i === 1) pieza(caja, '#4b5762', x, y + 0.88, frente + 0.006, w - 0.269, 1.74, 0.035);
      const n = i === 6 || buceo ? 3 : 2;
      for (let k = 0; k < n; k++) {
        const u = x + (k - (n - 1) / 2) * w * 0.789 / n;
        ventanal(u, y + 0.702, frente + 0.016, w * 0.576 / n, 1.183, marco, (i + j + k) % 4 === 2);
      }
      balcon(x, y, frente, w * (i === 4 ? 0.692 : 0.932), canto, i === 6, buceo || i === 5);
      if (i === 1 || i === 4) for (const lado of [-1, 1]) {
        const u = x + lado * w * (i === 1 ? 0.464 : 0.349);
        pieza(caja, blanco, u, y + 0.859, frente + 0.346, 0.124, 1.728, 0.764);
      }
    }
    if (tasca || cofradia || i === 5) {
      const n = 13;
      for (let k = 0; k < n; k++) {
        const u = x + (k - (n - 1) / 2) * w * 0.968 / n;
        const color = k % 2 ? espuma : cofradia ? marco : i === 4 ? teja : c.color;
        pieza(caja, color, u, 1.959, frente + 0.376, w * 0.974 / n, 0.058, 0.808, 0.161);
        pieza(caja, color, u, 1.869, frente + 0.772, w * 0.974 / n, 0.131, 0.048);
      }
    }
    if (buceo) escuela(x, frente);
    if (i === 5) {
      pieza(esfera, '#298491', x, 2.81, frente + 0.23, 0.56, 0.235, 0.091);
      pieza(t.formas.piramide, '#298491', x - 0.444, 2.81, frente + 0.233, 0.208, 0.295, 0.08, 0, 0, -Math.PI / 2);
      pieza(esfera, blanco, x + 0.322, 2.833, frente + 0.284, 0.05, 0.05, 0.04);
    }
    // Cubiertas soleadas con distinta altura y ocupación.
    pieza(caja, blanco, x, h + 0.064, z, w + 0.138, 0.166, d + 0.183);
    pieza(caja, i % 3 ? '#d8cbb8' : teja, x, h + 0.137, z, w - 0.16, 0.099, d - 0.138);
    for (const s of [-1, 1]) {
      pieza(caja, blanco, x, h + 0.236, z + s * (d - 0.069) / 2, w, 0.271, 0.099);
      pieza(caja, blanco, x + s * (w - 0.069) / 2, h + 0.24, z, 0.097, 0.266, d);
    }
    if (i % 3 !== 0) {
      pieza(caja, blanco, x - w * 0.22, h + 0.546, z - d * 0.208, 1.323, 0.767, 1.053);
      pieza(caja, canto, x - w * 0.22, h + 0.946, z - d * 0.208, 1.456, 0.087, 1.153);
      pieza(caja, marco, x - w * 0.256, h + 0.517, z - d * 0.208 + 0.535, 0.374, 0.66, 0.044);
    }
    if (i === 6 || i === 4 || i === 0) {
      for (const s of [-1, 1]) {
        pieza(caja, '#1b3d59', x + 0.462 + s * 0.456, h + 0.306, z + 0.35, 0.858, 0.066, 0.77, 0.31);
      }
    }
    if (i === 0 || i === 3 || i === 7) pieza(poste, espuma, x + 0.965, h + 0.498, z - 0.528, 0.688, 0.658, 0.688);
    return pared;
  });
  curva.dispose();
  return { fachadas, paredes: [cal, oceano] };
}
