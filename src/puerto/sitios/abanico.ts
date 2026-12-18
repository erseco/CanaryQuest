import * as T from 'three';
import type { Taller } from '../maqueta';

/** Columnas del fondo de los charcos. Cada sección es perpendicular a
 * la dirección local de la curva. Las fracturas aclaran los cantos, el
 * pie de cada prisma queda oscuro hasta donde le llegan las salpicaduras. */
export function abanicoBasaltico() {
  const pos: number[] = [], color: number[] = [];
  const piedras = ['#514754', '#5b5256', '#554e56', '#524852', '#635552'].map(c => new T.Color(c));
  type Punto = [number, number, number];
  function cara(a: Punto, b: Punto, c: Punto, base: T.Color, luz: number) {
    pos.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) color.push(luz * base.r, luz * base.g, luz * base.b);
  }
  for (let j = 0; j < 5; j++) for (let i = 0; i < 14; i++) {
    const k = j * 14 + i;
    const x = -90.16 - 0.578 * j - 0.284 * Math.sin(i * 0.83 + 0.5);
    const z = -0.83 + 0.637 * (i + 0.5 * (j % 2));
    const altura = 2.67 - 0.054 * (i - 7) ** 2 + 0.33 * j + 0.382 * Math.sin(k * 3.64) + 0.25 * Math.cos(i * 1.65);
    if (altura < 0.22) continue;
    const radio = 0.392 - 0.022 * Math.sin(k * 2.72);
    const curva = 0.152 + 0.04 * Math.sin(i * 0.431) - 0.008 * j;
    const lados = k % 9 === 1 ? 5 : k % 13 === 4 ? 7 : 6;
    const piedra = piedras[(i + 3 * j) % piedras.length];
    const centro = (y: number): Punto => [
      x + 0.055 * Math.sin(y * 1.86 + k),
      y,
      z - curva * Math.max(0, y - 0.13) ** 2,
    ];
    function seccion(y: number, escala: number) {
      const [u, v, w] = centro(y);
      const giro = Math.atan(-2 * curva * Math.max(0, y - 0.13));
      const puntos: Punto[] = [];
      for (let a = 0; a < lados; a++) {
        const angulo = a * 2 * Math.PI / lados + 0.51 + 0.079 * Math.cos(k);
        const r = radio * escala * (1 + 0.061 * Math.sin(k * 2.16 + a * 3.73));
        const dz = r * Math.cos(angulo);
        puntos.push([u + r * Math.sin(angulo), v - dz * Math.sin(giro), w + dz * Math.cos(giro)]);
      }
      return puntos;
    }
    let abajo = seccion(-1.75, 1.11);
    const tramo = (y: number, escala: number, luz: number) => {
      const arriba = seccion(y, escala);
      for (let a = 0; a < lados; a++) {
        const b = (a + 1) % lados;
        const intensidad = (1 + 0.147 * Math.cos(a * 2.54 + k * 0.34)) * luz;
        cara(abajo[a], abajo[b], arriba[b], piedra, intensidad);
        cara(abajo[a], arriba[b], arriba[a], piedra, intensidad);
      }
      abajo = arriba;
    };
    tramo(0.048, 1, 0.52);
    const n = Math.ceil(altura / 0.532);
    for (let f = 1; f < n; f++) {
      const y = altura * f / n;
      if ((f + k) % 4 === 2) {
        tramo(y - 0.027, 1, 1.05);
        tramo(y, 0.926, 0.43);
      }
      tramo(y + 0.027, 0.988, f === 1 ? 0.72 : 0.96);
    }
    tramo(altura - 0.08, 0.964, 1.08);
    tramo(altura, 0.831, 1.83);
    for (let a = 0; a < lados; a++)
      cara(centro(altura), abajo[a], abajo[(a + 1) % lados], piedra, 1.56 + 0.067 * Math.cos(a + k));
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(color, 3));
  geo.computeVertexNormals();
  return geo;
}

export function rocaCurva(t: Taller, lava: T.MeshStandardMaterial) {
  const geo = abanicoBasaltico();
  const pared = t.superficie(geo, lava, 0, 0, 0, 1, 1, 1, 1);
  pared.name = 'Abanico de basalto';
  geo.dispose();
  return pared;
}
