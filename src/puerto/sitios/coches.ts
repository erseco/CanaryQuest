import type { Taller } from '../maqueta';

/** Turismos y furgonetas de los aparcamientos en las dos costas de El Hierro.
 * Se funden con la geometría del lugar, sin una llamada de dibujo por rueda. */
export function aparcar(t: Taller, color: string, x: number, y: number, z: number, giro: number, furgoneta = false) {
  const { pieza, formas: { caja, poste } } = t;
  const local = (lx: number, lz: number): [number, number] => [
    x + lx * Math.cos(giro) + lz * Math.sin(giro),
    z - lx * Math.sin(giro) + lz * Math.cos(giro),
  ];
  const largo = furgoneta ? 2.3 : 1.9;
  pieza(caja, color, x, y + 0.34, z, 0.84, 0.36, largo, 0, giro);
  const [cx, cz] = local(0, furgoneta ? -0.15 : -0.12);
  pieza(caja, '#2d3940', cx, y + 0.66, cz, 0.76, 0.3, furgoneta ? 1.9 : 1.05, 0, giro);
  pieza(caja, color, cx, y + 0.83, cz, 0.78, 0.05, furgoneta ? 1.95 : 1, 0, giro);
  for (const [lx, lz] of [
    [-0.4, 0.6],
    [0.4, 0.6],
    [-0.4, -0.6],
    [0.4, -0.6],
  ]) {
    const [wx, wz] = local(lx, lz * (largo / 1.9));
    pieza(poste, '#1f1f1f', wx, y + 0.16, wz, 0.32, 0.12, 0.32, 0, giro, Math.PI / 2);
  }
  for (const lado of [-1, 1]) {
    for (const luz of [-1, 1]) {
      const [u, v] = local(0.27 * lado, largo * 0.502 * luz);
      pieza(caja, luz > 0 ? '#ffeead' : '#c84835', u, y + 0.39, v, 0.18, 0.09, 0.036, 0, giro);
    }
    const [u, v] = local(lado * 0.386, -0.07);
    pieza(caja, color, u, y + 0.67, v, 0.04, 0.3, 0.074, 0, giro);
  }
  for (const dz of [-1, 1]) {
    const [u, v] = local(0, dz * largo * 0.51);
    pieza(caja, '#34373e', u, y + 0.23, v, 0.76, 0.084, 0.06, 0, giro);
  }
}
