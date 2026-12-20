import { describe, expect, it } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { alturaPaseo, inicio, rutaPuerto, transitable } from '../src/puerto/paseo';

const pisa = (x: number, z: number) => transitable(x, z, 'risco-san-nicolas');

describe('Risco de San Nicolás', () => {
  it('conecta Avenida Primero de Mayo, Gasolinera Moeve, Castillo de Mata, Domingo Guerra del Río y sus ramificaciones', () => {
    expect(pisa(29.5, 16.0)).toBe(true); // Avenida Primero de Mayo (inicio)
    expect(pisa(33.8, -8.2)).toBe(true); // Explanada Gasolinera Moeve
    expect(pisa(34.1, -10.3)).toBe(false); // Isla de surtidores Moeve
    expect(pisa(37.6, -12.3)).toBe(false); // Tienda Moeve
    expect(pisa(-14.0, -11.0)).toBe(true); // Subida de Mata (oeste)
    expect(pisa(40.0, 4.0)).toBe(true); // Calle Bravo Murillo (este)
    expect(pisa(6.5, -6.5)).toBe(true); // Plazoleta del Castillo de Mata
    expect(pisa(5.4, -0.8)).toBe(false); // Baluarte del Castillo de Mata
    expect(pisa(21.0, 10.0)).toBe(true); // Escaleras de Primero de Mayo al Risco
    expect(pisa(14.5, 3.0)).toBe(true); // Calle Domingo Guerra del Río
    expect(pisa(6.5, 9.8)).toBe(true); // Calle Turia
    expect(pisa(5.5, 10.0)).toBe(true); // Calle Turia, 3
    expect(pisa(5.5, 19.0)).toBe(true); // Calle Tajo
    expect(pisa(5.0, 27.5)).toBe(true); // Calle Venus
    expect(pisa(5.0, 41.8)).toBe(true); // Fondo del callejón Saturno (Bizcocho)
    expect(pisa(5.0, 44.0)).toBe(false); // Muro al fondo del callejón Saturno
    expect(pisa(14.5, 37.5)).toBe(true); // Mirador alto del Risco
  });

  it('las cotas suben desde Primero de Mayo hacia el Castillo de Mata y el Risco', () => {
    expect(alturaPaseo(29.5, 16.0, 'risco-san-nicolas')).toBe(0);
    expect(alturaPaseo(40.0, 4.0, 'risco-san-nicolas')).toBe(0);
    expect(alturaPaseo(6.5, -6.5, 'risco-san-nicolas')).toBeCloseTo(1.6, 2);
    expect(alturaPaseo(-14.0, -11.0, 'risco-san-nicolas')).toBeCloseTo(2.1, 1);
    expect(alturaPaseo(14.5, 9.8, 'risco-san-nicolas')).toBeCloseTo(2.4, 2);
    expect(alturaPaseo(14.5, 19.0, 'risco-san-nicolas')).toBeCloseTo(3.1, 2);
    expect(alturaPaseo(14.5, 27.5, 'risco-san-nicolas')).toBeCloseTo(3.8, 2);
    expect(alturaPaseo(5.0, 41.8, 'risco-san-nicolas')).toBeCloseTo(5.0, 2);
  });

  it('une sin saltos la plazoleta, las escaleras y los rellanos por los que corre Bizcocho', () => {
    const suelo = (x: number, z: number) => alturaPaseo(x, z, 'risco-san-nicolas');
    let desnivel = 0;
    let cruces = 0;
    function cruzar(x: number, z: number, dx: number, dz: number) {
      if (!pisa(x - dx, z - dz) || !pisa(x + dx, z + dz)) return;
      cruces++;
      desnivel = Math.max(desnivel, Math.abs(suelo(x - dx, z - dz) - suelo(x + dx, z + dz)));
    }
    for (const { r: [x0, z0, x1, z1] } of PUEBLOS['risco-san-nicolas'].plano.suelos!) {
      for (let x = x0; x <= x1; x += 0.125) {
        cruzar(x, z0, 0, 0.035);
        cruzar(x, z1, 0, 0.035);
      }
      for (let z = z0; z <= z1; z += 0.125) {
        cruzar(x0, z, 0.035, 0);
        cruzar(x1, z, 0.035, 0);
      }
    }
    expect(cruces).toBeGreaterThan(500);
    expect(desnivel).toBeLessThan(0.018);
  });

  it('desde Primero de Mayo se llega andando a cada rincón y al callejón Saturno', () => {
    const origen = inicio('risco-san-nicolas');
    for (const r of PUEBLOS['risco-san-nicolas'].rincones) {
      expect(rutaPuerto(origen, r, 'risco-san-nicolas').at(-1)).toEqual(r);
    }
    const callejon = { x: 5.0, z: 41.8 };
    expect(rutaPuerto(origen, callejon, 'risco-san-nicolas').at(-1)).toEqual(callejon);
    expect(PUEBLOS['risco-san-nicolas'].personaje).toMatchObject({
      npc: 'vecina-risco', nombre: 'Doña Ana', mision: 'bizcocho',
    });
  });
});
