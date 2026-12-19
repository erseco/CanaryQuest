import * as T from 'three';
import { CAMISAS, type Atuendo } from '../sistemas/Viajero';
import type { persona } from './persona';
import { tallerDePiezas } from './piezas';

/** La camisa y las mangas comparten malla con las manos y la mochila. */
export function prepararRopa(modelo: ReturnType<typeof persona>) {
  const tela = new T.Color(CAMISAS.mar);
  const r = Math.fround(tela.r), g = Math.fround(tela.g), b = Math.fround(tela.b);
  const mangas: { colores: T.BufferAttribute; indices: number[] }[] = [];
  modelo.traverse(o => {
    if (!(o instanceof T.Mesh)) return;
    const colores = o.geometry.getAttribute('color') as T.BufferAttribute;
    const indices = [];
    for (let i = 0; i < colores.count; i++) {
      if (colores.getX(i) === r && colores.getY(i) === g && colores.getZ(i) === b) indices.push(i);
    }
    if (indices.length) mangas.push({ colores, indices });
  });
  const { pieza, reunir, bola } = tallerDePiezas();
  const gafas = new T.Group(), sombrero = new T.Group();
  modelo.cabeza.add(gafas, sombrero);
  const montura = '#2c2127';
  pieza(montura, 0, 0.024, 0.287, 0.112, 0.026, 0.023);
  for (const l of [-1, 1]) {
    pieza(montura, l * 0.265, 0.026, 0.13, 0.028, 0.03, 0.284, undefined, 0, -l * 0.32);
    pieza(montura, l * 0.119, 0.009, 0.266, 0.21, 0.173, 0.076, bola, 0, l * 0.22);
    pieza('#164a5b', l * 0.119, 0.009, 0.281, 0.185, 0.139, 0.068, bola, 0, l * 0.22);
    pieza('#9adde0', l * 0.119 - 0.024, 0.037, 0.309, 0.056, 0.017, 0.014, undefined, 0, l * 0.22, 0.54);
  }
  reunir(gafas);
  const palma = new T.CylinderGeometry(0.44, 0.52, 1, 16);
  pieza('#c78232', 0, 0.179, 0, 1.03, 0.049, 0.99, palma);
  pieza('#ffdc83', 0, 0.201, 0, 1.08, 0.039, 1.02, palma);
  pieza('#ebb354', 0, 0.321, -0.01, 0.696, 0.247, 0.679, palma);
  pieza('#1d737b', 0, 0.257, -0.01, 0.709, 0.094, 0.691, palma);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    pieza('#ea513d', 0.297 + 0.064 * Math.cos(a), 0.267 + 0.064 * Math.sin(a), 0.21, 0.109, 0.116, 0.085, bola);
  }
  pieza('#ffdc66', 0.3, 0.267, 0.254, 0.072, 0.072, 0.068, bola);
  reunir(sombrero);
  return (a: Atuendo) => {
    const color = tela.set(CAMISAS[a.camisa]);
    for (const { colores, indices } of mangas) {
      for (const i of indices) colores.setXYZ(i, color.r, color.g, color.b);
      colores.needsUpdate = true;
    }
    gafas.visible = a.gafas;
    sombrero.visible = a.sombrero;
  };
}
