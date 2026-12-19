import * as T from 'three';
import { PISCINAS } from '../../sistemas/Remolque';
import { tallerDePiezas } from '../piezas';
import { ORILLA } from '../sitios/maceta-plano';
import { nivelDelVaso } from '../sitios/vasos-plano';

const { PI, sin, cos } = Math;
const crema = '#fff1ca',
  madera = '#ae6138',
  oro = '#ffb32f',
  hierro = '#203044',
  rojo = '#de492f';
export const nivel = (i: number) => nivelDelVaso(ORILLA, PISCINAS[i].vaso);

/** Un casco de corcho en cuatro láminas. La proa mira hacia +z.
 * El bote tiene dos remos, la falúa lleva cajas y en el vapor se
 * reconocen la chimenea y la timonera del correíllo de Las Puntas. */
export function barquito(i: number) {
  const g = new T.Group();
  const { pieza, reunir, cubo } = tallerDePiezas();
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 14);
  const a = [0.288, 0.336, 0.379][i];
  const b = [0.141, 0.163, 0.144][i];
  const pintar = ['#007684', '#ca4b31', hierro][i];
  const puntos = [
    [-0.62, -0.91],
    [-1, -0.38],
    [-0.985, 0.28],
    [-0.751, 0.66],
    [-0.33, 0.936],
    [0, 1.08],
    [0.33, 0.936],
    [0.751, 0.66],
    [0.985, 0.28],
    [1, -0.38],
    [0.62, -0.91],
    [0, -1],
  ];
  const forma = new T.Shape(puntos.map(([x, z]) => new T.Vector2(x * b, -z * a)));
  const casco = new T.ExtrudeGeometry(forma, { depth: 0.097, bevelSize: 0.009, bevelThickness: 0.014, bevelSegments: 1 });
  casco.rotateX(-PI / 2);
  pieza(rojo, 0, -0.074, 0, 0.916, 0.745, 0.94, casco);
  pieza(pintar, 0, -0.011, 0, 1, 0.936, 1, casco);
  pieza(crema, 0, 0.066, 0, 1.042, 0.319, 1.029, casco);
  pieza(madera, 0, 0.091, 0, 0.94, 0.107, 0.887, casco);
  casco.dispose();
  if (i === 2) {
    pieza(crema, 0, 0.132, -0.016, 0.214, 0.073, 0.486);
    pieza(oro, 0, 0.182, -0.006, 0.239, 0.036, 0.425);
    pieza(crema, 0, 0.224, 0.117, 0.191, 0.077, 0.139);
    pieza('#26677e', 0, 0.231, 0.118, 0.194, 0.036, 0.148);
    pieza(rojo, 0, 0.274, 0.11, 0.221, 0.036, 0.172);
    pieza(oro, 0, 0.274, -0.066, 0.118, 0.204, 0.118, disco, -0.092);
    pieza(hierro, 0, 0.355, -0.073, 0.121, 0.059, 0.121, disco, -0.092);
    for (const s of [-1, 1]) {
      pieza(madera, 0, 0.208, s * 0.252, 0.018, 0.239, 0.018, disco);
      pieza(rojo, 0.052, 0.298, s * 0.252, 0.097, 0.046, 0.017);
      for (let j = 0; j < 4; j++) pieza(hierro, s * 0.112, 0.136, j * 0.095 - 0.146, 0.014, 0.032, 0.048);
    }
  } else {
    pieza('#683e2e', 0, 0.104, 0, 1.43 * b, 0.018, 1.49 * a);
    for (let n = -1; n <= 1; n++) pieza('#e9af5d', 0, 0.126, 0.116 * n, 1.65 * b, 0.024, 0.044);
    if (i === 1) {
      for (const s of [-1, 1]) {
        pieza('#ac6f3a', s * 0.074, 0.184, -0.068, 0.12, 0.124, 0.188);
        pieza('#ffce72', s * 0.074, 0.185, -0.068, 0.04, 0.133, 0.195);
        pieza('#7d4827', s * 0.074, 0.187, -0.068, 0.124, 0.136, 0.019);
      }
      pieza(crema, 0, 0.184, 0.131, 0.157, 0.115, 0.139);
      pieza(rojo, 0, 0.187, 0.131, 0.166, 0.119, 0.037);
    } else {
      for (const s of [-1, 1]) {
        pieza(oro, s * 0.054, 0.155, 0, 0.023, 0.023, 0.42, cubo, 0, -s * 0.408);
        pieza('#ec7c27', s * 0.126, 0.156, -0.177, 0.065, 0.028, 0.137, cubo, 0, -s * 0.408);
      }
    }
  }
  pieza(oro, 0, 0.125, a * 0.853, 0.036, 0.076, 0.036, disco);
  disco.dispose();
  reunir(g);
  return g.children[0] as T.Mesh;
}

/** Tanto en el paseo como al nadar se usan las tres mismas figuras.
 * Al salir del agua se devuelven al lugar en que estaban fondeadas. */
export function flotaDeCorcho(escena: T.Group) {
  const figuras = PISCINAS.map((p, i) => {
    const m = barquito(i);
    m.scale.setScalar(p.escala);
    escena.add(m);
    return m;
  });
  const flota = {
    figuras,
    activa: -1,
    mecer(t: number) {
      figuras.forEach((m, i) => {
        if (flota.activa === i) return;
        const {
          bote: [x, z],
        } = PISCINAS[i];
        const fase = t * 2.37 + i * 1.98;
        m.position.set(x + 0.049 * sin(fase * 0.31), nivel(i) + 0.016 * sin(fase), z + 0.033 * cos(fase * 0.67));
        m.rotation.set(0.061 * sin(fase), 1.16 + 0.42 * sin(fase * 0.29 + i), 0.085 * cos(fase * 0.87), 'YXZ');
      });
    },
  };
  flota.mecer(0);
  return flota;
}
