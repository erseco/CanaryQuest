import { describe, expect, it } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { alturaPaseo, inicio, rutaPuerto, transitable } from '../src/puerto/paseo';

const pisa = (x: number, z: number) => transitable(x, z, 'risco-san-nicolas');
const rincon = (nombre: string) => PUEBLOS['risco-san-nicolas'].rincones.find((r) => r.nombre === nombre)!;

describe('Risco de San Nicolás', () => {
  it('se sube por las cuestas hasta la plazoleta y no se entra en el castillo ni en la tapia', () => {
    expect(pisa(0, 6)).toBe(true); // calle baja
    expect(pisa(0, 3.5)).toBe(true); // primera cuesta
    expect(pisa(2.5, 1)).toBe(true); // rellano, junto a Bizcocho
    expect(pisa(0, -2.5)).toBe(true); // segunda cuesta
    expect(pisa(0, -8)).toBe(true); // subida al castillo
    expect(pisa(-6.5, -11.6)).toBe(true); // plazoleta, mirador
    expect(pisa(0, -12.5)).toBe(false); // la torre de Mata
    expect(pisa(3.4, 1)).toBe(false); // la tapia de Bizcocho
  });

  it('la cuesta sube de la calle al castillo', () => {
    expect(alturaPaseo(0, 6, 'risco-san-nicolas')).toBe(0);
    expect(alturaPaseo(0, 1, 'risco-san-nicolas')).toBeCloseTo(1.2, 2);
    expect(alturaPaseo(0, -5, 'risco-san-nicolas')).toBeCloseTo(2.6, 2);
    expect(alturaPaseo(0, -12, 'risco-san-nicolas')).toBeCloseTo(4.2, 2);
  });

  it('desde la calle se llega andando a cada rincón', () => {
    for (const r of PUEBLOS['risco-san-nicolas'].rincones) {
      expect(rutaPuerto(inicio('risco-san-nicolas'), r, 'risco-san-nicolas').at(-1)).toEqual(r);
    }
    expect(rincon('Bizcocho').npc).toBe('bizcocho');
  });
});
