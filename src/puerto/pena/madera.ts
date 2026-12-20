import * as T from 'three';
import { tallerDePiezas } from '../piezas';
import { canteria } from './basaltos';

export const nogal = '#663a27',
  cedro = '#9e5531',
  tea = '#ad6a3b',
  caoba = '#4e2a20',
  junco = '#ffc77a',
  cal = '#fff5de',
  carbon = '#383034';
export function grupo(padre: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  padre.add(g);
  return g;
}
export function tallerSalon(conPiedra = true) {
  const { pieza: p, reunir, cubo, bola } = tallerDePiezas();
  const cilindro = new T.CylinderGeometry(0.5, 0.5, 1, 18);
  const maceta = new T.CylinderGeometry(0.5, 0.358, 1, 14);
  const aro = new T.TorusGeometry(0.5, 0.047, 5, 21);
  const rama = new T.CylinderGeometry(0.422, 0.539, 1, 7);
  const taza = new T.SphereGeometry(0.5, 11, 7);
  let semilla = 87388;
  const azar = () => (semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0) / 4294967296;
  const sillar = () => new T.MeshStandardMaterial({ map: canteria(azar, true), roughness: 0.964 });
  let piedra = conPiedra ? sillar() : undefined;
  function viga(c: string, a: number[], b: number[], d: number, f = d, forma: T.BufferGeometry = cubo) {
    const x = b[0] - a[0],
      y = b[1] - a[1],
      z = b[2] - a[2],
      l = Math.hypot(x, y, z);
    p(c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, d, l, f, forma, Math.asin(z / l), 0, -Math.atan2(x, y));
  }
  function basalto(padre: T.Group, x: number, y: number, z: number, w: number, h: number, d: number) {
    const geo = new T.BoxGeometry(w, h, d);
    const uv = geo.attributes.uv,
      v = geo.attributes.position,
      n = geo.attributes.normal;
    for (let i = 0; i < v.count; i++) {
      uv.setXY(
        i,
        (Math.abs(n.getX(i)) > 0.5 ? v.getZ(i) : v.getX(i)) / 2.737,
        (Math.abs(n.getY(i)) > 0.5 ? v.getZ(i) : v.getY(i)) / 1.976,
      );
    }
    const a = new T.Mesh(geo, piedra ??= sillar());
    a.position.set(x, y, z);
    a.receiveShadow = true;
    padre.add(a);
    return a;
  }
  function unir(g: T.Group) {
    reunir(g, false);
    return g.children.at(-1) as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
  }
  function sombra(x: number, z: number, w: number, d: number) {
    p('#713d2d', x, 0.006, z, w, 0.009, d, cilindro);
    p('#573127', x, 0.014, z, w * 0.761, 0.009, d * 0.762, cilindro);
  }
  function cerrar() {
    for (const g of [cubo, bola, aro, cilindro, maceta, rama, taza]) g.dispose();
  }
  return { p, cubo, bola, aro, cilindro, maceta, rama, taza, viga, unir, basalto, sombra, cerrar, azar };
}
export type TallerSalon = ReturnType<typeof tallerSalon>;
