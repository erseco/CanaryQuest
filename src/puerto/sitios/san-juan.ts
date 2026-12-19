import * as T from 'three';
import type { Sitio, Taller } from '../maqueta';
import { GOLFO } from '../../data/dialogos';
import { aparcar } from './coches';

/** Calle General de Las Puntas, con el lado largo de la ermita en la acera.
 * La planta se estrecha hacia el nordeste (+X). La punta cortada, más alta,
 * lleva la cruz. La entrada queda en el extremo opuesto, bajo el vuelo. */
export function sanJuan(t: Taller, altura: (x: number, z: number) => number) {
  const { pieza, superficie, formas: { caja, poste, esfera } } = t;
  const hormigon = t.materiales.cal.clone();
  hormigon.color.set('#cac9c7');
  hormigon.side = T.DoubleSide;
  const vertices: number[] = [];
  type Punto = [number, number, number];
  function cara(a: Punto, b: Punto, c: Punto, d: Punto) {
    vertices.push(...a, ...b, ...c, ...c, ...d, ...a);
  }
  const izq = 47.04, der = 52.96, frente = 4.54, suelo = 0.39, dintel = 2.45;
  const a: Punto = [izq, 3.13, frente], b: Punto = [der, 4.91, frente];
  const c: Punto = [der, 4.91, 3.26], d: Punto = [izq, 3.13, 1.14];
  const pie = ([x, , z]: Punto): Punto => [x, suelo, z];
  cara(a, b, c, d);
  for (const [p, q] of [[b, c], [c, d], [d, a]]) cara(pie(p), pie(q), q, p);
  cara([izq, dintel, frente], [der, dintel, frente], b, a);
  cara([izq, dintel, frente], [izq, dintel, 4.13], [der, dintel, 4.13], [der, dintel, frente]);
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geo.computeVertexNormals();
  const nave = superficie(geo, hormigon, 0, 0, 0, 1, 1, 1, 2.2);
  geo.dispose();
  // Las juntas del encofrado continúan por la cara oblicua que mira al
  // mar. Quedan dentro de la reserva de la nave, detrás de la baranda.
  const largo = Math.hypot(der - izq, c[2] - d[2]);
  const giro = Math.atan2(d[2] - c[2], der - izq);
  for (let i = 1; i < 8; i++) {
    const x = izq + (der - izq) * i / 8;
    const z = d[2] + (c[2] - d[2]) * i / 8 - .017;
    const h = a[1] - suelo + (b[1] - a[1]) * i / 8;
    pieza(caja, '#a69d93', x, suelo + h * .49, z, .022, h * .98, .029, 0, giro);
  }
  for (const y of [.57, 1.451, 2.43]) {
    pieza(caja, y < 1 ? '#867973' : '#a69d93', 50, y, 2.167, largo - .073, y < 1 ? .35 : .021, .055, 0, giro);
  }
  const pilar = superficie(caja, hormigon, 52.33, 1.42, 4.33, 1.26, 2.06, 0.42, 2.2);
  pieza(caja, '#544e53', 53, 4.06, 3.93, 0.08, 0.8, 0.072);
  pieza(caja, '#544e53', 53, 4.13, 3.93, 0.08, 0.071, 0.73);
  // Sombra del dintel, paneles de encofrado y una hoja de acero que
  // descubre la pila y los primeros bancos al acercarse desde la acera.
  pieza(caja, '#979189', 47.12, 1.42, 4.22, 0.16, 2.06, 0.52);
  const fondo = superficie(caja, hormigon, 50.42, 1.42, 4.16, 2.58, 2.06, 0.15, 2.2);
  for (let i = 0; i < 4; i++) pieza(caja, '#938f8c', 49.27 + i * 0.61, 1.42, 4.24, 0.021, 2, 0.013);
  pieza(caja, '#453f40', 48.16, 2.38, 4.22, 2, 0.12, 0.21);
  pieza(caja, '#aa9e8e', 48.29, 0.421, 3.58, 2.43, 0.04, 1.93);
  pieza(caja, '#8e8176', 47.59, 0.71, 3.79, 0.28, 0.55, 0.28);
  pieza(poste, '#e1d1b3', 47.59, 1.03, 3.79, 0.52, 0.16, 0.52);
  pieza(poste, '#607f86', 47.59, 1.115, 3.79, 0.39, 0.02, 0.39);
  for (const x of [48.41, 49.17, 49.93]) {
    pieza(caja, '#ac683f', x, 0.69, 3.21, 0.39, 0.1, 1.22);
    pieza(caja, '#935638', x - 0.18, 0.84, 3.21, 0.09, 0.74, 1.22);
  }
  t.ventanas.push([48.16, 1.48, 2.33, 2.02, 2, 0.04]);
  const acero = new T.MeshStandardMaterial({ color: '#938881', metalness: 0.27, roughness: 0.54 });
  const hoja = superficie(caja, acero, 48.16, 1.39, 4.33, 1.94, 1.9, 0.08, 2);
  const asa = superficie(caja, acero, 48.16, 1.39, 4.43, 1.21, 0.071, 0.14, 2);
  const actualizar: Sitio['actualizar'] = (dt, _tiempo, pos, _texto, _hablar, reducir) => {
    const cerca = pos.z > 4.58 && (pos.x - 48.2) ** 2 + (pos.z - 4.5) ** 2 < 9;
    const destino = cerca ? 50.08 : 48.16;
    if (hoja.position.x === destino) return;
    const paso = reducir ? 2 : 2.62 * dt;
    hoja.position.x += Math.max(-paso, Math.min(paso, destino - hoja.position.x));
    asa.position.x = hoja.position.x;
  };

  // El alcorque florido encaja en el entrante del muro.
  pieza(poste, '#715749', 50.33, 1.03, 4.97, 0.103, 1.28, 0.106, 0, 0, -0.07);
  pieza(poste, '#756a5b', 50.3, 0.46, 4.97, 0.78, 0.12, 0.72);
  for (let i = 0; i < 14; i++) {
    const u = Math.cos(2.4 * i), v = Math.sin(2.4 * i);
    pieza(esfera, ['#71815d', '#a6b27b', '#92a674'][i % 3], 50.36 + u * 0.31, 1.66 + 0.048 * i,
      4.99 + v * 0.18, 0.3, 0.35, 0.25, v * 0.2, 0, -0.44 * u);
    pieza(esfera, i % 2 ? '#fbb739' : '#688337', 50.3 + 0.27 * u, 0.59, 4.97 + 0.26 * v, 0.104, 0.1, 0.09);
  }
  calle(t);
  // Pequeños rodales entre las coladas que bordean el aparcamiento.
  for (let i = 0; i < 44; i++) {
    const x = 43.8 + 14.96 * t.azar(), z = 10.77 + 4.93 * t.azar();
    if (x > 44.52 && x < 57 && z < 13.42) continue;
    const radio = 0.26 + 0.4 * t.azar();
    pieza(esfera, i % 2 ? '#768345' : '#9a9755', x, altura(x, z), z, radio, radio * 0.64, radio * 0.85);
  }
  return {
    hito: { nombre: GOLFO.ermita.nombre, superficies: [nave, pilar, fondo, hoja, asa] },
    actualizar, hormigon, acero,
  };
}

/** Paso de peatones a la izquierda, aparcamiento y casas con patio a la derecha.
 * Las distancias entre el paseo de costa y la calle se acortan en la maqueta. */
function calle(t: Taller) {
  const { pieza, formas: { caja } } = t;
  pieza(caja, '#bdb8ae', 52.69, 0.384, 5.57, 14.6, 0.05, 2.06);
  pieza(caja, '#636165', 55.8, 0.383, 8.33, 21.7, 0.049, 3.4);
  for (let i = 0; i < 19; i++) {
    const x = 45.71 + i * 0.77;
    pieza(caja, '#958e8a', x, 0.411, 5.56, 0.013, 0.008, 1.87);
    pieza(caja, '#e4dfd4', x, 0.398, 6.54, 0.75, 0.052, 0.14);
  }
  for (let j = 0; j < 5; j++) pieza(caja, '#f8f4e3', 46.5, 0.411, 7.07 + 0.627 * j, 1.63, 0.014, 0.34);
  for (const x of [47.85, 50, 52.15, 54.3, 56.45, 58.6, 60.75])
    pieza(caja, '#e0dbcf', x, 0.41, 8.33, 0.89, 0.013, 0.068);
  // El giro lleva desde la calle hasta el mirador del hotel.
  pieza(caja, '#636165', 65.26, 0.383, 13.78, 3.1, 0.048, 8.86);
  for (const z of [11.4, 13.55, 15.7])
    pieza(caja, '#e0dbcf', 65.26, 0.41, z, 0.068, 0.013, 0.89);
  pieza(caja, '#e0dbcf', 62.86, 0.41, 8.48, 0.89, 0.013, 0.068, 0, -0.23);
  pieza(caja, '#e0dbcf', 64.65, 0.41, 9.41, 0.89, 0.013, 0.068, 0, -0.88);
  // Aparcamiento en el margen interior. El desnivel de la lava se
  // salva con un muro bajo, dejando despejado el paso de peatones.
  pieza(caja, '#bdb8ae', 46.66, 0.395, 11.28, 3.19, 0.037, 2.45);
  for (const x of [44.98, 48.5]) pieza(caja, '#686061', x, 0.61, 11.48, 0.14, 0.52, 2.28);
  pieza(caja, '#766f6f', 46.74, 0.55, 12.66, 3.65, 0.51, 0.39);
  pieza(caja, '#e1cba5', 46.74, 0.85, 12.66, 3.73, 0.12, 0.5);
  pieza(caja, '#847c77', 51.98, 0.058, 11.63, 8.86, 0.69, 3.04);
  pieza(caja, '#464043', 51.98, 0.45, 13.18, 8.86, 0.69, 0.27);
  for (let i = 0; i <= 6; i++)
    pieza(caja, '#dcd5c5', 47.76 + 1.4 * i, 0.405, 11.61, 0.05, 0.017, 2.71);
  aparcar(t, '#4385bf', 49.86, 0.414, 11.58, -0.07);
  aparcar(t, '#eee8d8', 51.27, 0.414, 11.58, Math.PI);
  aparcar(t, '#873837', 55.45, 0.414, 11.58, 0.12);
  for (const [i, color, bajo] of [[0, '#f1b689', '#b46455'], [1, '#c4c48a', '#828955']] as const) {
    const x = 55.41 + i * 2.99;
    pieza(caja, bajo, x, 1.19, 2.01, 2.97, 1.71, 2.62);
    pieza(caja, color, x, 2.84, 2.01, 2.97, 1.61, 2.62);
    pieza(caja, color, x, 3.7, 2.01, 2.99, 0.17, 2.74);
    pieza(caja, bajo, x, 3.8, 2.01, 2.75, 0.059, 2.47);
    pieza(caja, color, x, 3.85, 3.3, 1.12, 0.34 - i * 0.09, 0.19);
    pieza(caja, '#baada2', x, 0.41, 3.84, 2.98, 0.12, 1.15);
    pieza(caja, '#443e40', x, 1.23, 3.34, 0.88, 1.57, 0.09);
    pieza(caja, '#43393e', x, 2.71, 3.36, 1.04, 1.36, 0.17);
    for (const l of [-1, 1]) {
      pieza(caja, '#484348', x + l * 1.01, 2.81, 3.34, 0.58, 1.07, 0.13);
      pieza(caja, bajo, x + l * 1.01, 3.41, 3.43, 0.75, 0.1, 0.23);
      t.ventanas.push([x + l * 1.01, 2.81, 3.42, 0.45, 0.89, 0.06]);
      pieza(caja, bajo, x + l * 1.36, 0.77, 3.9, 0.175, 0.69, 1.1);
      pieza(caja, '#dfded1', x + l * 1.36, 1.12, 3.9, 0.19, 0.067, 1.15);
      pieza(caja, '#483e36', x + l * 0.67, 1.4, 0.69, 0.54, 0.66, 0.07);
    }
    // Huecos del piso alto hacia el mar con repisas claras.
    for (const l of [-1, 1]) {
      pieza(caja, '#fff0d4', x + .669 * l, 2.746, .672, .78, 1.047, .094);
      t.ventanas.push([x + .669 * l, 2.746, .601, .621, .914, .057]);
      pieza(caja, '#745246', x + .669 * l, 2.894, .557, .659, .05, .047);
      pieza(caja, '#fff0d4', x + .669 * l, 2.196, .621, .885, .089, .211);
    }
    pieza(caja, '#555153', x, 2.6, 3.68, 1.11, 0.07, 0.06);
    pieza(caja, color, x, 2.04, 3.63, 1.18, 0.16, 0.49);
    for (let j = -4; j <= 4; j++)
      pieza(caja, '#55484a', x + 0.131 * j, 2.34, 3.68, 0.036, 0.53, 0.045);
  }
}
