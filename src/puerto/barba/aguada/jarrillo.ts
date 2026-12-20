import * as T from 'three';
import { tallerDePiezas } from '../../piezas';
import { CANAL } from './tablado';

const { PI, cos, sin } = Math;

/** El cuello y el asa comparten la cenefa que se ve en el cuaderno. */
export function jarrillo(padre: T.Group) {
  const { pieza, reunir, bola } = tallerDePiezas();
  const cuerpo = new T.LatheGeometry(
    [
      [0.026, 0],
      [0.314, 0.008],
      [0.334, 0.063],
      [0.313, 0.097],
      [0.482, 0.294],
      [0.555, 0.547],
      [0.502, 0.814],
      [0.293, 1.011],
      [0.238, 1.136],
      [0.237, 1.32],
      [0.312, 1.392],
      [0.291, 1.432],
      [0.234, 1.433],
      [0.184, 1.364],
      [0.177, 1.119],
      [0.051, 0.803],
    ].map(([x, y]) => new T.Vector2(x, y)),
    28,
  );
  const borde = new T.TorusGeometry(0.5, 0.041, 6, 30),
    asa = new T.TorusGeometry(0.313, 0.091, 8, 18),
    disco = new T.CylinderGeometry(0.206, 0.202, 0.04, 24);
  pieza('#de6b32', 0, 0, 0, 1, 1, 1, cuerpo);
  pieza('#b84220', 0.481, 0.868, 0, 0.828, 1.206, 0.974, asa);
  pieza('#126c82', 0, 1.329, 0, 1, 1, 1, disco);
  for (const [h, r, c] of [
    [0.096, 0.312, '#942f25'],
    [0.298, 0.469, '#ffeac9'],
    [0.373, 0.499, '#277a91'],
    [0.729, 0.513, '#277a91'],
    [0.797, 0.494, '#ffeac9'],
    [1.212, 0.221, '#f9d991'],
    [1.379, 0.272, '#fec676'],
  ] as const)
    pieza(c, 0, h, 0, 2 * r, 2 * r, 2 * r, borde, -PI / 2);
  for (let i = 0; i < 16; i++) {
    const a = (2 * PI * i) / 16;
    pieza(i % 2 ? '#ffebbf' : '#195d75', 0.557 * cos(a), 0.544, 0.557 * sin(a), 0.202, i % 2 ? 0.28 : 0.181, 0.195, bola, 0, -a);
  }
  const objeto = new T.Group();
  reunir(objeto);
  padre.add(objeto);
  for (const geo of [cuerpo, borde, asa, disco]) geo.dispose();
  objeto.name = 'Jarrillo del jable';
  return (fase: number) => {
    objeto.visible = fase > 0;
    if (!objeto.visible) return;
    objeto.position.set(CANAL, 0.082 + 0.621 * fase + 0.166 * sin(fase * PI), CANAL);
    objeto.scale.setScalar(0.87 * fase + 0.179 * sin(fase * PI));
    objeto.rotation.y = -0.781 + 2.01 * (1 - fase);
    objeto.rotation.z = -0.131 * sin(fase * PI);
  };
}
