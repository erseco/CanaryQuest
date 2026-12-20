import * as T from 'three';
import { tallerDePiezas } from '../piezas';
export type Punto = [x: number, y: number, z: number];
export const { PI, sin, cos, hypot } = Math;
export const grado = PI / 180;
export const rojo = '#ba342d',
  granate = '#762532',
  bermellon = '#ee5337',
  senal = '#f3b12c';
export const blanco = '#fff4e3',
  niebla = '#dbe4e6',
  acero = '#8496a7',
  humo = '#485c70',
  hondo = '#263244',
  tinta = '#111c30';

export function grupo(padre: T.Group, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  padre.add(g);
  return g;
}
export function tallerGtc() {
  const { pieza: p, reunir, cubo, bola } = tallerDePiezas();
  const disco = new T.CylinderGeometry(1, 1, 1, 32);
  const poste = new T.CylinderGeometry(0.5, 0.5, 1, 7);
  const aro = new T.TorusGeometry(1, 0.018, 6, 40);
  const borde = new T.TorusGeometry(1, 0.064, 6, 24);
  const tubo = new T.CylinderGeometry(1, 1, 1, 32, 1, true);
  function viga(color: string, [x, y, z]: Punto, [a, b, c]: Punto, d: number, forma: T.BufferGeometry = cubo) {
    const l = hypot(a - x, b - y, c - z);
    if (l < 1e-5) return;
    p(color, (x + a) / 2, (y + b) / 2, (z + c) / 2, d, l, d, forma, Math.asin((c - z) / l), 0, -Math.atan2(a - x, b - y));
  }
  function unir(padre: T.Group) {
    reunir(padre, false);
    return padre.children.at(-1) as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
  }
  function cerrar() {
    for (const g of [cubo, bola, disco, poste, aro, borde, tubo]) g.dispose();
  }
  return { p, viga, unir, disco, cubo, bola, poste, aro, borde, tubo, cerrar };
}
export type TallerGtc = ReturnType<typeof tallerGtc>;
