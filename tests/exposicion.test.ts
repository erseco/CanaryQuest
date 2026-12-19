import { describe, it, expect } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { JULAN } from '../src/data/dialogos';
import { camino, inicio, plantaInterior, rutaPuerto, sueloInterior, transitable, umbral } from '../src/puerto/paseo';
import { fichaJulan, posicionMuestra, RADIO_MUESTRA, surco, TERCIO } from '../src/sistemas/Exposicion';

describe('Salas de El Julan', () => {
  const id = 'el-julan',
    p = PUEBLOS[id],
    casa = p.casas[0];
  it('entra por el testero desde el porche y vuelve por la misma puerta', () => {
    const q = umbral(casa);
    expect(q.x).toBeLessThan(casa.x - casa.ancho / 2);
    expect(transitable(q.x, q.z, id)).toBe(true);
    for (const origen of [inicio(id), camino(id), ...p.rincones]) {
      expect(rutaPuerto(origen, q, id).at(-1)).toEqual(q);
      expect(rutaPuerto(q, origen, id).at(-1)).toEqual(origen);
    }
  });
  it('mantiene un pasillo entre la escalera y la mesa en las dos plantas', () => {
    const mesa = plantaInterior(casa);
    expect(sueloInterior(mesa.x, mesa.z, casa)).toBe(false);
    expect(sueloInterior(-2.885, 0.025, casa)).toBe(false);
    expect(sueloInterior(0, -1.99, casa)).toBe(false); // repisa del lagarto
    for (let z = -1.64; z < 2.8; z += 0.125) expect(sueloInterior(0, z, casa)).toBe(true);
    expect(sueloInterior(-1.414, 1.284, casa)).toBe(true);
  });
  it('al avanzar o retroceder deja la pieza rotulada en primer plano', () => {
    for (const sala of JULAN.salas) expect(sala.muestras.length).toBe(3);
    for (let n = -17; n <= 16; n++) {
      const i = fichaJulan(n);
      const muestra = posicionMuestra(i, n * TERCIO);
      expect(muestra.z).toBeCloseTo(RADIO_MUESTRA);
      expect(muestra.x).toBeCloseTo(0);
      expect(posicionMuestra(fichaJulan(n + 1), n * TERCIO).z).toBeLessThan(0);
      expect(fichaJulan(n + 3)).toBe(i);
    }
  });
  it('rebaja el surco en la piedra y conserva la planicie a sus dos lados', () => {
    for (const [i, x, z] of [
      [0, -0.284, -0.15],
      [1, -0.235, 0.188],
      [2, 0.25, 0.172],
    ]) {
      expect(surco(i, x, z)).toBeCloseTo(0.033, 5);
      expect(surco(i, 0.413, 0.321)).toBe(0);
      expect(surco(i, x + 0.011, z)).toBeGreaterThan(0);
    }
    expect(surco(0, 0.25, 0.172)).toBe(0);
  });
});
