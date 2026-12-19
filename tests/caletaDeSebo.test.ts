import { describe, expect, it } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { destinosDesde } from '../src/sistemas/viajes';
import { alturaPaseo, inicio, muelle, puebloDeTerminal, rutaPuerto, transitable } from '../src/puerto/paseo';
import { RINCONES, siguientePez } from '../src/puerto/sitios/sebo-plano';

describe('Caleta de Sebo, de El Río al jable', () => {
  const id = 'caleta-de-sebo',
    terminal = PUEBLOS[id].poi;
  it('desembarca en el mismo muelle que permite volver a Órzola', () => {
    expect(puebloDeTerminal(terminal)).toBe(id);
    expect(PUEBLOS[id].salidas.mar).toBe('ferry');
    expect(destinosDesde(terminal).map(d => d.terminal.id)).toContain('lz-orzola');
    expect(destinosDesde('lz-orzola').map(d => d.terminal.id)).toContain(terminal);
    const p = muelle(id);
    expect(transitable(p.x, p.z, id)).toBe(true);
    expect(alturaPaseo(p.x, p.z, id)).toBe(0);
    expect(rutaPuerto(p, inicio(id), id).at(-1)).toEqual(inicio(id));
  });
  it('encadena las seis vistas con vuelta a la lonja y dos accesos independientes', () => {
    expect(RINCONES).toHaveLength(6);
    for (const [i, p] of RINCONES.entries()) {
      expect(transitable(p.x, p.z, id)).toBe(true);
      expect(p.reverso).toBeTruthy();
      expect(p.detalle?.motivo).toBeDefined();
      const q = siguientePez(p.nombre);
      expect(q).toBe(RINCONES[(i + 1) % RINCONES.length]);
      for (const a of [inicio(id), muelle(id), q]) {
        expect(rutaPuerto(p, a, id).at(-1)).toEqual(a);
        expect(rutaPuerto(a, p, id).at(-1)).toEqual(p);
      }
    }
  });
  it('se puede bajar a la orilla entre las barquillas sin caminar por encima de ellas', () => {
    for (const z of [0, 1.21, 2.1, 4.629, 5.4]) {
      expect(transitable(-11.64, z, id)).toBe(true);
      expect(alturaPaseo(-11.64, z, id)).toBeCloseTo(-z / 8, 5);
    }
    for (const [x, z] of [
      [-8.6, 2.9],
      [-15, 2.1],
      [16.4, 6],
      [-11.6, 6.56],
      [8.56, 8.82],
      [5.4, 21.3],
      [3.82, -6.76],
    ])
      expect(transitable(x, z, id)).toBe(false);
  });
  it('el tablón une los dos niveles sin escalón y se alcanza desde tierra firme', () => {
    for (const [x, y] of [
      [-20, 0],
      [-18.415, -0.184],
      [-16.83, -0.368],
      [-8, -0.368],
    ]) {
      expect(transitable(x, 13, id)).toBe(true);
      expect(alturaPaseo(x, 13, id)).toBeCloseTo(y, 5);
    }
    const ruta = rutaPuerto({ x: 12, z: 21.8 }, { x: -6, z: 13 }, id);
    expect(ruta.some(p => p.x <= -20)).toBe(true);
    expect(ruta.at(-1)).toEqual({ x: -6, z: 13 });
  });
});
