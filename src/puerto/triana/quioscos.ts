import * as T from 'three';
import type { Taller } from '../maqueta';
import { CAFE, MUSICA } from '../sitios/san-telmo-plano';
import { bronce, marfil, negro, type tallerFachadas } from './canteria';
import type { Pintar } from './vitrinas';

type Fachada = ReturnType<typeof tallerFachadas>['frente'];
const mar = '#237990',
  azul = '#7fc8ce',
  tinta = '#1d4e5e',
  verde = '#317868',
  lima = '#698b3e',
  fresa = '#ce4536',
  sol = '#edb843';
const PI = Math.PI;

/** Esquinas achaflanadas. Las cuatro caras con puertas sobresalen entre los paños cortos.
 * El zócalo de cada puerta se prolonga en su escalera. */
export function cafeModernista(t: Taller, frente: Fachada, letras: Pintar) {
  const { x, z } = CAFE;
  const octogono = new T.CylinderGeometry(1, 1, 1, 8, 1, false, PI / 8);
  const cazoleta = new T.SphereGeometry(1, 24, 8, 0, 2 * PI, 0, PI / 2);
  const aguja = new T.ConeGeometry(1, 1, 8);
  t.pieza(octogono, '#bd9c7d', x, 0.207, z, 3.126, 0.434, 3.126);
  t.pieza(octogono, tinta, x, 1.956, z, 2.526, 3.13, 2.526);
  for (let i = 0; i < 8; i++) {
    const a = (PI * i) / 4,
      larga = i % 2 === 0;
    const dist = larga ? 2.447 : 2.687;
    const ancho = larga ? 2.706 : 1.55;
    const f = frente(x + dist * Math.sin(a), z + dist * Math.cos(a), a);
    const { caja, flor, arco, pieza } = f;
    caja(azul, 0, 2.057, -0.22, ancho + 0.039, 3.342, 0.474);
    caja(mar, 0, 0.596, 0.059, ancho + 0.051, 0.344, 0.122);
    caja(marfil, 0, 0.798, 0.086, ancho + 0.093, 0.115, 0.187);
    for (let k = 0; k < 4; k++) {
      const n = (k - 1.5) * ancho * 0.23;
      caja(tinta, n, 0.612, 0.134, 0.202, 0.202, 0.057, PI / 4);
      caja(azul, n, 0.616, 0.172, 0.122, 0.122, 0.034, PI / 4);
    }
    const r = larga ? 0.743 : 0.477,
      y = larga ? 2.59 : 2.427;
    arco('medio', marfil, 0, y, 0.041, r + 0.181, r * 0.86 + 0.186, 0.161);
    arco('medio', tinta, 0, y, 0.196, r + 0.084, r * 0.86 + 0.057, 0.053);
    arco('medio', '#df9438', 0, y, 0.242, r, r * 0.86, 0.019);
    arco('medio', mar, 0, y, 0.263, r * 0.847, r * 0.713, 0.022);
    const base = larga ? 0.421 : 1.131;
    const h = y - base;
    caja(marfil, 0, base + h / 2, 0.081, 2 * r + 0.372, h, 0.234);
    caja(tinta, 0, base + h / 2, 0.19, 2 * r + 0.129, h, 0.114);
    caja('#844e35', 0, base + h / 2, 0.249, 2 * r, h, 0.064);
    for (const signo of [-1, 1]) {
      const u = signo * r * 0.479;
      caja('#80b0a7', u, y - 0.523, 0.294, r * 0.739, 0.829, 0.047);
      caja(tinta, u, y - 0.523, 0.317, 0.033, 0.85, 0.042);
      if (larga) {
        caja('#513332', u, 0.972, 0.294, r * 0.792, 0.912, 0.043);
        caja('#a66a42', u, 0.96, 0.315, r * 0.626, 0.769, 0.024);
        flor(bronce, signo * 0.108, 1.302, 0.349, 0.052, 0.064, 0.057);
      }
      // Vidriera con tallo, hojas y pétalos de color.
      const escala = r / 0.735;
      flor(verde, u, y - 0.63, 0.332, 0.079 * escala, 0.191, 0.043, -0.773 * signo);
      flor(lima, u, y - 0.71, 0.331, 0.077 * escala, 0.171, 0.037, 0.864 * signo);
      for (let j = 0; j < 5; j++) {
        const g = (2 * j * PI) / 5;
        flor(
          j % 2 ? '#f88661' : fresa,
          u + 0.084 * escala * Math.sin(g),
          y - 0.387 + 0.086 * Math.cos(g),
          0.344,
          0.062 * escala,
          0.064,
          0.027,
        );
      }
      flor(sol, u, y - 0.387, 0.365, 0.061, 0.071, 0.025);
      flor(marfil, signo * r * 0.368, y + 0.163, 0.287, 0.058, 0.158, 0.031, -0.534 * signo);
    }
    flor(sol, 0, y + 0.142, 0.295, 0.11, 0.153, 0.045);
    caja('#663b2d', 0, y - 0.016, 0.292, 2 * r + 0.122, 0.093, 0.052);
    if (larga) {
      for (let j = 0; j < 3; j++)
        caja(j === 0 ? '#ab8d79' : '#d6b798', 0, 0.073 + j * 0.137, 0.637 - j * 0.131, 1.955, 0.143, 1.221 - j * 0.263);
      if (i === 0) {
        caja(tinta, 0, 3.436, 0.291, 1.539, 0.332, 0.132);
        letras(f, 6, 0, 3.444, 0.374, 1.211, 0.267);
      }
    }
    const u = ancho / 2;
    pieza(t.formas.poste, marfil, u, 2.078, 0.104, 0.266, 3.326, 0.266);
    for (const y of [0.576, 1.121, 2.994, 3.584]) caja(y === 1.121 ? mar : marfil, u, y, 0.111, 0.356, 0.161, 0.347);
    caja(tinta, 0, 3.694, 0.091, ancho + 0.238, 0.181, 0.543);
    caja(azul, 0, 3.804, 0.114, ancho + 0.414, 0.147, 0.647);
    caja(marfil, 0, 3.924, 0.081, ancho + 0.446, 0.109, 0.723);
    for (let k = -1; k <= 1; k++) {
      const p = k * ancho * 0.302;
      flor(lima, p - 0.113, 4.039, 0.318, 0.156, 0.074, 0.098, -0.277);
      flor(verde, p + 0.113, 4.073, 0.337, 0.147, 0.055, 0.086, 0.491);
      flor(k ? sol : fresa, p, 4.141 + (k ? 0 : 0.044), 0.372, 0.121, 0.133, 0.119);
    }
  }
  t.pieza(octogono, mar, x, 4.011, z, 3.082, 0.166, 3.082);
  t.pieza(cazoleta, '#3b8c91', x, 4.039, z, 2.791, 1.049, 2.791);
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4;
    for (let j = 0; j < 7; j++) {
      const b = ((j + 0.5) * PI) / 14;
      const r = 2.803 * Math.cos(b);
      t.pieza(
        t.formas.esfera,
        j % 2 ? '#b8aa68' : '#dbc477',
        x + r * Math.sin(a),
        4.043 + 1.052 * Math.sin(b),
        z + r * Math.cos(a),
        0.079,
        0.153,
        0.349,
        -Math.atan(0.381 / Math.tan(b)),
        a,
      );
    }
  }
  t.pieza(aguja, tinta, x, 5.221, z, 0.729, 0.532, 0.729);
  t.pieza(t.formas.poste, bronce, x, 5.666, z, 0.084, 0.832, 0.084);
  t.pieza(t.formas.esfera, sol, x, 5.516, z, 0.194, 0.186, 0.194);
  t.pieza(t.formas.caja, negro, x, 5.896, z, 0.744, 0.05, 0.083);
  t.pieza(aguja, negro, x - 0.387, 5.896, z, 0.122, 0.255, 0.122, 0, 0, PI / 2);
  octogono.dispose();
  cazoleta.dispose();
  aguja.dispose();
}

/** Templete octogonal de música. El lado que mira a Triana queda abierto. */
export function templete(t: Taller, frente: Fachada) {
  const { x, z } = MUSICA;
  const octogono = new T.CylinderGeometry(1, 1, 1, 8, 1, false, PI / 8);
  const techo = new T.CylinderGeometry(0.201, 1, 1, 8, 1, false, PI / 8);
  const capa = (color: string, y: number, r: number, h: number) => t.pieza(octogono, color, x, y, z, r, h, r);
  capa('#98857c', 0.304, 3.271, 0.609);
  capa('#c5a385', 0.624, 3.362, 0.189);
  capa('#dfc7a2', 0.766, 3.317, 0.125);
  capa('#265f50', 3.944, 3.517, 0.161);
  capa(marfil, 4.049, 3.579, 0.089);
  capa(verde, 4.133, 3.635, 0.103);
  t.pieza(techo, '#398677', x, 4.638, z, 3.662, 1.016, 3.662);
  capa(marfil, 5.151, 0.792, 0.094);
  t.pieza(techo, '#1c5d56', x, 5.359, z, 0.836, 0.352, 0.836);
  t.pieza(t.formas.poste, negro, x, 5.731, z, 0.067, 0.466, 0.067);
  t.pieza(t.formas.esfera, bronce, x, 5.941, z, 0.113, 0.171, 0.113);
  for (let i = 0; i < 8; i++) {
    const a = (PI * i) / 4;
    const f = frente(x + 2.768 * Math.sin(a), z + 2.768 * Math.cos(a), a);
    const { caja, flor, pieza } = f;
    const u = 2.768 * Math.tan(PI / 8);
    pieza(t.formas.poste, verde, u, 2.38, 0, 0.191, 3.11, 0.191);
    pieza(t.formas.poste, verde, u, 1.133, 0, 0.311, 0.743, 0.311);
    for (const dy of [0.914, 1.519, 3.308, 3.522, 3.812]) {
      pieza(t.formas.poste, dy === 3.522 ? verde : marfil, u, dy, 0, 0.268, 0.096, 0.268);
    }
    // Tres curvas abiertas de hierro fundido y dados blancos en los arranques.
    for (let k = 0; k < 14; k++) {
      const arco = (j: number) => [1.141 * Math.cos((PI * j) / 14), 2.882 + 0.881 * Math.sin((PI * j) / 14)];
      const [x0, y0] = arco(k),
        [x1, y1] = arco(k + 1);
      const largo = Math.hypot(x1 - x0, y1 - y0);
      caja(verde, (x0 + x1) / 2, (y0 + y1) / 2, 0.023, largo + 0.029, 0.135, 0.158, Math.atan2(y1 - y0, x1 - x0));
    }
    for (const lado of [-1, 1]) {
      caja(verde, lado * 0.723, 3.799, 0, 0.908, 0.172, 0.177);
      flor(marfil, lado * 0.898, 3.569, 0.077, 0.102);
      caja(verde, lado * 0.535, 3.725, 0, 0.051, 0.292, 0.061);
    }
    caja(marfil, u, 3.083, 0, 0.318, 0.266, 0.276);
    caja(negro, 0, 3.596, 0, 0.031, 0.329, 0.046);
    caja(verde, 0, 3.387, 0, 0.32, 0.096, 0.301);
    caja(verde, 0, 3.061, 0, 0.271, 0.075, 0.29);
    flor('#ffda85', 0, 3.227, 0, 0.126, 0.184, 0.131);
    if (i === 0) {
      for (let j = 0; j < 4; j++)
        caja(j % 2 ? '#c2af9c' : '#d7c6ad', 0, 0.106 + j * 0.205, 0.435 - j * 0.092, 1.956, 0.22, 0.821 - j * 0.171);
    } else {
      for (const h of [0.967, 1.571]) caja(verde, 0, h, 0, 2 * u, 0.083, 0.093);
      for (let j = -4; j <= 4; j++) {
        caja(verde, j * 0.223, 1.285, 0, 0.052, 0.628, 0.068);
        if (j % 2 === 0) flor(marfil, j * 0.223, 1.277, 0, 0.078, 0.099, 0.085);
      }
    }
  }
  octogono.dispose();
  techo.dispose();
}
