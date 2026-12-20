import * as T from 'three';
import { tallerDePiezas } from './piezas';
const { hypot, PI } = Math;

export type Punto3 = [number, number, number];

export function tallerIglesia() {
  const { pieza: p, reunir, bola, cubo } = tallerDePiezas();
  const poste = new T.CylinderGeometry(0.5, 0.5, 1, 10);
  const elipse = new T.IcosahedronGeometry(0.5, 1);
  const aro = new T.TorusGeometry(0.469, 0.031, 7, 32),
    arco = new T.TorusGeometry(0.455, 0.045, 7, 24, PI);
  const vaso = new T.CylinderGeometry(0.42, 0.54, 1, 13);
  function palo(color: string, [x, y, z]: Punto3, [a, b, c]: Punto3, d: number, forma: T.BufferGeometry = poste) {
    const l = hypot(a - x, b - y, c - z);
    if (l < 1e-6) return;
    p(color, (x + a) / 2, (y + b) / 2, (z + c) / 2, d, l, d, forma, Math.asin((c - z) / l), 0, -Math.atan2(a - x, b - y));
  }
  function cerrar() {
    for (const g of [cubo, poste, elipse, aro, arco, vaso, bola]) g.dispose();
  }
  return { p, reunir, palo, cubo, poste, elipse, aro, arco, vaso, bola, cerrar };
}

export type TallerIglesia = ReturnType<typeof tallerIglesia>;
