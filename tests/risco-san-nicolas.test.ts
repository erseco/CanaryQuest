import { describe, expect, it } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { alturaPaseo, inicio, rutaPuerto, transitable } from '../src/puerto/paseo';

const pisa = (x: number, z: number) => transitable(x, z, 'risco-san-nicolas');

describe('Risco de San Nicolás', () => {
  it('conecta Primero de Mayo, la gasolinera, el Castillo de Mata, Domingo Guerra del Río y sus ramificaciones', () => {
    expect(pisa(14, 10.5)).toBe(true); // Calle Primero de Mayo (inicio)
    expect(pisa(8.2, 6.2)).toBe(true); // Explanada de la gasolinera
    expect(pisa(7.9, 5.2)).toBe(false); // Isla de surtidores
    expect(pisa(11.5, 4.0)).toBe(false); // Tienda de la gasolinera
    expect(pisa(-10.5, 1.5)).toBe(true); // Plazoleta del Castillo de Mata
    expect(pisa(-11, -4.5)).toBe(false); // Baluarte del Castillo de Mata
    expect(pisa(0, -4.5)).toBe(true); // Calle Domingo Guerra del Río
    expect(pisa(8.4, -4.5)).toBe(true); // Ramificación este baja
    expect(pisa(-11, -13.2)).toBe(true); // Ramificación oeste alta
    expect(pisa(8.2, -23.4)).toBe(true); // Fondo del callejón sin salida de Bizcocho
    expect(pisa(8.2, -25.2)).toBe(false); // Muro al fondo del callejón
    expect(pisa(0, -26)).toBe(true); // Mirador alto del Risco
  });

  it('la cuesta sube desde Primero de Mayo hasta el mirador alto del Risco', () => {
    expect(alturaPaseo(14, 10.5, 'risco-san-nicolas')).toBe(0);
    expect(alturaPaseo(0, 0, 'risco-san-nicolas')).toBeCloseTo(1.0, 2);
    expect(alturaPaseo(-10.5, 1.5, 'risco-san-nicolas')).toBeCloseTo(2.2, 2);
    expect(alturaPaseo(0, -10, 'risco-san-nicolas')).toBeCloseTo(3.0, 2);
    expect(alturaPaseo(8.2, -23.4, 'risco-san-nicolas')).toBeCloseTo(5.2, 2);
    expect(alturaPaseo(0, -26, 'risco-san-nicolas')).toBeCloseTo(6.2, 2);
  });

  it('desde Primero de Mayo se llega andando a cada rincón y al callejón sin salida', () => {
    const origen = inicio('risco-san-nicolas');
    for (const r of PUEBLOS['risco-san-nicolas'].rincones) {
      expect(rutaPuerto(origen, r, 'risco-san-nicolas').at(-1)).toEqual(r);
    }
    const callejon = { x: 8.2, z: -23.4 };
    expect(rutaPuerto(origen, callejon, 'risco-san-nicolas').at(-1)).toEqual(callejon);
    expect(PUEBLOS['risco-san-nicolas'].personaje?.npc).toBe('vecina-risco');
  });
});
