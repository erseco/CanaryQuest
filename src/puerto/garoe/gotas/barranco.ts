import * as T from 'three';
import { grupo, type TallerSalon } from '../../pena/madera';
import { TRAMOS } from '../../../sistemas/Gotas';
const { sin, cos, PI } = Math;
export function barranco(o: TallerSalon, g: T.Group, n: number) {
  const { p, bola, taza, viga, azar, cilindro } = o;
  const t = TRAMOS[n];
  const colores =
    n === 1
      ? ['#583835', '#6e4140', '#935749', '#50343a', '#412a31']
      : ['#8c392b', '#733729', '#a85532', '#b95d38', '#653738'];
  const gris = () => colores[Math.floor(azar() * colores.length)];
  for (const { x, z } of t.piedras) {
    p('#583137', x, 0.029, z, 1.161, 0.052, 1.056, cilindro);
    for (let j = 0; j < 5; j++) {
      const a = PI * 0.5 * j + 0.136;
      const u = j ? x + 0.371 * cos(a) : x,
        b = j ? z + 0.321 * sin(a) : z;
      const h = j ? 0.257 + azar() * 0.421 : 0.891 + azar() * 0.267;
      const w = j ? 0.47 + azar() * 0.19 : 0.957;
      p(gris(), u, 0.083, b, w, h * 1.516, w, bola, 0.161 * j, j * 4.137);
      if (n === 1) {
        for (let i = 0; i < 3; i++) {
          const q = azar() * PI * 2,
            d = 0.077 + azar() * 0.1;
          p(
            '#351f25',
            u + w * 0.181 * cos(q),
            h * 0.573 + 0.076,
            b + w * 0.173 * sin(q),
            d,
            0.047,
            d * 0.841,
            bola,
            0.281 * sin(q),
          );
        }
      } else if (j === 0) {
        p('#d7904f', u, h * 0.652 + 0.039, b, 0.418, 0.157, 0.396, bola, 0.081, 0.651);
        p('#ffe4a3', u + 0.042, h * 0.652 + 0.081, b, 0.116, 0.085, 0.261, bola);
      }
    }
  }
  const zonas = [];
  for (const [z, fila] of t.mapa.entries())
    for (const [x, c] of [...fila].entries()) {
      if (c === '#' || c === 'X') continue;
      if (c === '>') zonas.push({ x, z });
      const pasos = [
        [0, -1],
        [1, 0],
        [0, 1],
        [-1, 0],
      ];
      for (const [dx, dz] of pasos) {
        const fuera = t.mapa[z + dz]?.[x + dx];
        if (fuera && fuera !== '#') continue;
        for (let k = 0; k < 4; k++) {
          const e = azar() * 0.841 - 0.411,
            h = 0.136 + azar() * 0.243;
          const a = x + dx * 0.465 + dz * e,
            b = z + dz * 0.473 + dx * e;
          p(gris(), a, 0.081 - h * 0.573, b, h * 1.539, h * 1.743, h * 1.114, bola, h, k * 3.153);
          const w = 0.103 + azar() * 0.106;
          p(n === 1 ? '#bd8b64' : '#ffd279', a - dx * 0.113, 0.039, b - dz * 0.113, w, 0.097, w, bola, 0, k);
        }
      }
      for (let j = 0; j < 3; j++) {
        const a = x + azar() * 0.976 - 0.488,
          b = z + azar() * 0.976 - 0.488;
        const w = azar() * 0.059 + 0.025;
        p(j ? (n === 1 ? '#905641' : '#ad6435') : '#eaa76b', a, 0.003, b, w * 1.77, 0.045, w * 0.946, bola, 0, j);
      }
    }
  // Fisura entre los dos niveles y sombra del agua bajo las flechas.
  for (const { x, z } of zonas) {
    p('#367886', x, 0.012, z, 1, 0.038, 0.727);
    p('#389eaa', x, 0.039, z, 1, 0.029, 0.584);
    p('#93d8be', x, 0.063, z - 0.267, 1, 0.022, 0.031);
  }
  if (n === 2) {
    // La boca de la alberca rebosa al pie del suelo enterrado.
    const { x, z } = t.meta;
    for (let j = 0; j < 29; j++) {
      const a = j * 2.39;
      const w = 0.346 + 0.335 * azar();
      p(
        '#673a32',
        x + 0.917 + 1.182 * cos(a),
        -0.596 - 0.173 * azar(),
        z + 0.878 * sin(a),
        w * 1.384,
        w,
        w,
        bola,
        0.351,
        j,
      );
    }
    for (let i = 0; i < 3; i++)
      p(
        ['#207981', '#30a39b', '#40bfd0'][i],
        x + 0.974,
        -0.549 + i * 0.054,
        z,
        2.426 - 0.319 * i,
        0.117,
        1.784 - 0.276 * i,
        taza,
      );
  }
  o.unir(g);
  const chorros = grupo(g);
  for (const { x, z } of zonas) {
    for (const s of [-1, 1]) viga('#ddfff0', [x - 0.104, 0.084, z + s * 0.181], [x + 0.117, 0.084, z], 0.081, 0.068);
  }
  const perlas = grupo(g);
  if (zonas.length) {
    o.unir(chorros);
    for (let k = 0; k < 18; k++) {
      const a = k * 2.417,
        b = 0.233 + 0.034 * k;
      p(
        '#86ead9',
        t.meta.x + 0.902 + b * cos(a),
        -0.368,
        t.meta.z + b * 0.618 * sin(a),
        0.183,
        0.061,
        0.064,
        bola,
        0,
        -a,
      );
    }
    o.unir(perlas);
  }
  return (t: number) => {
    chorros.position.x = 0.13 * sin(t * 4.14);
    perlas.position.y = 0.059 * cos(t * 3.187);
  };
}

export function descenso(g: T.Group, x: number, z: number) {
  const a = grupo(g, x, 0.038, z);
  const m = new T.Mesh(
    new T.RingGeometry(0.151, 0.321, 18),
    new T.MeshBasicMaterial({ color: '#8bf8ff', side: T.DoubleSide }),
  );
  m.rotation.x = -PI / 2;
  a.add(m);
  return a;
}
