import { describe, expect, it } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { inicio, rutaPuerto, transitable } from '../src/puerto/paseo';

const pisa = (x: number, z: number) => transitable(x, z, 'triana');

describe('Triana', () => {
  it('se pasea por la calle Mayor y no se entra en el teatro', () => {
    expect(pisa(0, 0)).toBe(true); // calle Mayor de Triana
    expect(pisa(3.5, 8)).toBe(true); // aceras
    expect(pisa(0, -9.2)).toBe(true); // ante el teatro
    expect(pisa(0, -12)).toBe(false); // el teatro Pérez Galdós
  });

  it('desde la calle se llega andando a cada rincón', () => {
    for (const r of PUEBLOS.triana.rincones) {
      expect(rutaPuerto(inicio('triana'), r, 'triana').at(-1)).toEqual(r);
    }
  });
});
