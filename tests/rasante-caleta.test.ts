import { describe, expect, it } from 'vitest';
import { alturaPaseo, sueloParaBotas, tocarPaseo, transitable } from '../src/puerto/paseo';
import { SUELOS, VUELTA } from '../src/puerto/sitios/caleta-plano';
import { muestrear, rasante } from '../src/puerto/caleta/rasante';

const id = 'la-caleta';
describe('El camino de la barandilla de La Caleta', () => {
  it('hace coincidir la pisada con los dos cantos en cada giro del pavimento', () => {
    const curva = rasante(VUELTA);
    for (const { x, y, z, dx, dz } of muestrear(VUELTA, 0.8)) {
      for (const borde of [-0.49, 0, 0.49]) {
        expect(curva(x - dz * borde, z + dx * borde)).toBeCloseTo(y, 4);
      }
    }
  });
  it('cruza las uniones de la calle, el aparcamiento y la caseta sin dar un salto', () => {
    let salto = 0,
      cruces = 0;
    const medir = (x: number, z: number, u: number, v: number) => {
      if (!transitable(x - u, z - v, id) || !transitable(x + u, z + v, id)) return;
      salto = Math.max(salto, Math.abs(alturaPaseo(x - u, z - v, id) - alturaPaseo(x + u, z + v, id)));
      cruces++;
    };
    for (const {
      r: [a, b, c, d],
      cota,
    } of SUELOS) {
      if (!cota) continue;
      for (let i = 0; i <= 6; i++) {
        const x = a + ((c - a) * i) / 6,
          z = b + ((d - b) * i) / 6;
        medir(a, z, 0.001, 0);
        medir(c, z, 0.001, 0);
        medir(x, b, 0, 0.001);
        medir(x, d, 0, 0.001);
      }
    }
    expect(cruces).toBeGreaterThan(500);
    expect(salto).toBeLessThan(0.009);
  });
  it('usa la misma altura bajo las botas y al tocar de lado o desde arriba', () => {
    const apoyo = sueloParaBotas(id);
    for (const [x, z] of [
      [30.531, 10.673],
      [33.58, 7.43],
      [12.065, 0.962],
      [14.5, 0.87],
      [-16.388, 5.75],
      [-18.54, 7.205],
      [21, -1.757],
      [13.905, -19.373],
      [16.009, -18.475],
      [14.5, 8.52],
      [18.07, -5.822],
      [42.96, 5.034],
    ]) {
      expect(transitable(x, z, id)).toBe(true);
      const y = alturaPaseo(x, z, id);
      expect(apoyo(x, z)).toBeCloseTo(y, 3);
      for (const [u, v] of [
        [0, 0],
        [0.6, 0],
        [-0.6, 0],
        [0, 0.6],
        [0, -0.6],
      ]) {
        const dir = { x: u, y: -Math.sqrt(1 - u * u - v * v), z: v };
        const hit = tocarPaseo({ x: x - 10 * u, y: y - 10 * dir.y, z: z - 10 * v }, dir, id, 30);
        expect(hit?.distancia, `${x} / ${z}`).toBeCloseTo(10, 2);
      }
    }
  });
});
