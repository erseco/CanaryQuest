import { describe, expect, it } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { alturaPaseo, inicio, rutaPuerto, transitable } from '../src/puerto/paseo';

const pisa = (x: number, z: number) => transitable(x, z, 'puerto-de-la-cruz');

describe('Puerto de la Cruz', () => {
  it('se pisan la orilla, las plazas y el Lago, no el agua ni los edificios', () => {
    expect(pisa(0, 1)).toBe(true); // calle de la orilla
    expect(pisa(0, -10)).toBe(true); // plaza del Charco
    expect(pisa(-26, -9)).toBe(true); // plaza de la Iglesia
    expect(pisa(-20, 10)).toBe(true); // plaza de Europa
    expect(pisa(-63, 4)).toBe(true); // borde del Lago Martiánez
    expect(pisa(-4, 8)).toBe(false); // dársena del muelle
    expect(pisa(-63, 12)).toBe(false); // el lago
    expect(pisa(-13.75, 5.75)).toBe(false); // Casa de la Aduana
    expect(pisa(46.5, 5.5)).toBe(false); // castillo de San Felipe
    expect(pisa(-35, -9)).toBe(false); // iglesia
    expect(pisa(-40, 5)).toBe(false); // mar frente a San Telmo
  });

  it('se llega a cada rincón desde el muelle', () => {
    for (const r of PUEBLOS['puerto-de-la-cruz'].rincones) {
      const ruta = rutaPuerto(inicio('puerto-de-la-cruz'), r, 'puerto-de-la-cruz');
      expect(ruta.at(-1), r.nombre).toMatchObject({ x: r.x, z: r.z });
    }
  });
});


it('baja a la playita por el centro y vuelve a los dos lados del cantil sin saltar el muro', () => {
  const pueblo = 'puerto-de-la-cruz';
  for (const z of [2.8, 3.5, 4.3]) {
    expect(pisa(-4, z)).toBe(true);
    for (const x of [-7.5, -6.14, -1.86, -0.5]) expect(pisa(x, z)).toBe(false);
  }
  for (const x of [-8.75, 0.1]) {
    let a = { x: -4, z: 4.42 };
    const b = { x, z: 4.45 };
    const ruta = rutaPuerto(a, b, pueblo);
    expect(ruta.at(-1)).toMatchObject(b);
    expect(ruta.some(p => p.z < 2.5)).toBe(true);
    for (const punto of ruta) {
      const n = Math.ceil(Math.hypot(punto.x - a.x, punto.z - a.z) / 0.06);
      let h = alturaPaseo(a.x, a.z, pueblo);
      for (let i = 1; i <= n; i++) {
        const xx = a.x + (punto.x - a.x) * i / n, zz = a.z + (punto.z - a.z) * i / n;
        expect(pisa(xx, zz)).toBe(true);
        const y = alturaPaseo(xx, zz, pueblo);
        expect(Math.abs(y - h)).toBeLessThan(0.019);
        h = y;
      }
      a = punto;
    }
  }
});
