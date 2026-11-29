import { describe, expect, it } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { alturaPaseo, inicio, rutaPuerto, transitable } from '../src/puerto/paseo';

const pisa = (x: number, z: number) => transitable(x, z, 'frontera');
const alto = (x: number, z: number) => alturaPaseo(x, z, 'frontera');

describe('La Frontera (El Hierro)', () => {
  it('se pisa el paseo litoral y las explanadas, no los vasos ni los edificios', () => {
    expect(pisa(0, 3)).toBe(true); // paseo litoral
    expect(pisa(0, 0.3)).toBe(true); // carretera general
    expect(pisa(-80, 3)).toBe(true); // explanada de La Maceta
    expect(pisa(-58, 5)).toBe(true); // mirador Punta del Pozo
    expect(pisa(30, 1)).toBe(true); // plaza de Las Puntas
    expect(pisa(78, 0.5)).toBe(true); // Punta Grande, frente al hotel
    expect(pisa(-80, 6.5)).toBe(false); // vaso de una piscina
    expect(pisa(50, 2.8)).toBe(false); // ermita
    expect(pisa(78, 3.2)).toBe(false); // hotel Punta Grande
    expect(pisa(83, 2.5)).toBe(false); // restaurante
  });

  it('el paseo recorre de La Maceta al Hotel Punta Grande a ras de mar', () => {
    expect(alto(-80, 3)).toBeCloseTo(0.4, 1);
    expect(alto(0, 3)).toBeCloseTo(0.4, 1);
    expect(alto(78, 0.5)).toBeCloseTo(0.4, 1);
  });

  it('se llega del inicio a cada rincón, de oeste a este', () => {
    const { rincones } = PUEBLOS.frontera;
    for (const r of rincones) expect(rutaPuerto(inicio('frontera'), r, 'frontera').at(-1)).toEqual(r);
    // El recorrido avanza de La Maceta al hotel: los rincones quedan en orden a lo largo del eje x.
    const xs = rincones.map((r) => r.x);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
  });
});
