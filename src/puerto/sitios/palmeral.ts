import * as T from 'three';
import type { Taller } from '../maqueta';

const { sin, cos, PI, pow } = Math;
const verdes = ['#388664', '#4c9059', '#719e44', '#a5b750', '#b4c85b'];

/** El raquis dibuja un arco en vertical. Cada par de hojuelas deja un
 * pequeño corte hacia la punta. El peso de la brisa se anula en la base. */
function penca(largo: number, subida: number, caida: number, tramos: number) {
  const pos: number[] = [],
    pesos: number[] = [];
  function punto(u: number, s: number) {
    const ancho = s * (0.038 + 0.314 * pow(Math.max(0, sin(u * PI)), 0.71));
    const y = subida * sin(PI * u * 0.787) - caida * u * u;
    pos.push(ancho, y - 0.374 * Math.abs(ancho), largo * u);
    pesos.push(pow(u, 1.64));
  }
  for (let i = 0; i < tramos; i++) {
    const a = i / tramos,
      b = (i + 1) / tramos,
      f = (i + 0.294) / tramos;
    for (const s of [-1, 1]) {
      punto(a, 0);
      punto(b, 0);
      punto(b, s);
      punto(f, 0);
      punto(a, s);
      punto(b, s * 0.536);
      punto(a, 0);
      punto(a, s);
      punto(f, 0);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('flexion', new T.Float32BufferAttribute(pesos, 1));
  g.computeVertexNormals();
  return g;
}

/** Las frondas se unen en la misma malla flexible que las palmas de la costa.
 * Las palmeras de las huertas lejanas llevan menos foliolos y un tronco liso. */
export function palmeraDelValle(t: Taller, x: number, y: number, z: number, h: number) {
  const {
    pieza,
    formas: { poste, esfera },
    azar,
  } = t;
  const ladeo = (azar() - 0.5) * 0.24,
    giro = azar() * 6;
  const cerca = x > 4 && x < 28 && z > -48 && z < 26;
  const escala = Math.min(1.047, h / 5.577);
  const curva = (u: number) => x + ladeo * h * u * u;
  const segmentos = cerca ? 9 : 5;
  for (let j = 0; j < segmentos; j++) {
    const a = j / segmentos,
      b = (j + 1) / segmentos;
    const alto = h / segmentos,
      dx = curva(b) - curva(a);
    const ancho = 0.47 - 0.173 * a + 0.136 * pow(Math.max(0, a - 0.681) * 3, 2);
    pieza(
      poste,
      j % 2 ? '#9d754a' : '#82543a',
      (curva(a) + curva(b)) / 2,
      y + (h * (a + b)) / 2,
      z,
      ancho,
      Math.hypot(alto, dx) + 0.068,
      ancho,
      0,
      0,
      -Math.atan2(dx, alto),
    );
  }
  const cx = curva(1),
    cy = y + h;
  pieza(esfera, '#756238', cx, cy - 0.132, z, 0.39, 0.584, 0.414);
  if (cerca) {
    for (let i = 0; i < 15; i++) {
      const a = i * 2.4;
      pieza(
        esfera,
        i % 3 ? '#ae7240' : '#b68c52',
        cx + 0.26 * sin(a),
        cy - 0.711 + i * 0.054,
        z + 0.26 * cos(a),
        0.136,
        0.174,
        0.149,
        0,
        a,
        0.25,
      );
    }
    for (const s of [-1, 1]) {
      const a = giro + s * 1.676;
      pieza(esfera, '#cf8027', cx + 0.403 * sin(a), cy - 0.418, z + 0.403 * cos(a), 0.154, 0.278, 0.154, 0.184, a, s * 0.15);
      for (let i = 0; i < 6; i++)
        pieza(
          esfera,
          i % 3 ? '#e89929' : '#ffc137',
          cx + 0.442 * sin(a + 0.249 * cos(i * 2.42)),
          cy - 0.268 - i * 0.074,
          z + 0.442 * cos(a + 0.23 * sin(i * 2.42)),
          0.078,
          0.104,
          0.079,
        );
    }
  }
  const n = cerca ? 23 : 13;
  for (let i = 0; i < n; i++) {
    const u = i / n;
    const a = i * 2.401 + giro;
    const largo = (1.68 + 1.123 * sin(PI * (u + 0.112)) + 0.226 * cos(i * 4.183)) * escala;
    const subida = (0.632 + 1.195 * u + 0.176 * cos(a * 3.294)) * escala;
    const caida = (2.078 - 2.441 * u + 0.249 * cos(a)) * escala;
    const g = penca(largo, subida, caida, cerca ? 8 : 4);
    const color = verdes[Math.min(4, Math.floor(4 * u) + (i % 2))];
    t.fronda(g, color, cx, cy - 0.084 + 0.342 * u, z, a);
    g.dispose();
  }
}
