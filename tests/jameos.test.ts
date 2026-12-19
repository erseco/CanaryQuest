import { describe, expect, it } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { alturaPaseo, rutaPuerto, transitable } from '../src/puerto/paseo';
import {
  destinoJameos,
  ESCALERA,
  INICIO,
  NIRA,
  PIE,
  JARDIN,
  PARADAS,
  MISION,
  REFLEJO,
} from '../src/puerto/sitios/jameos-plano';
import { QuestManager } from '../src/sistemas/QuestManager';

describe('Jameos del Agua, Haría', () => {
  const sitio = 'jameos';
  it('accede a la visita en píxeles desde ambos extremos incluso con el símbolo', () => {
    expect(PUEBLOS[sitio].rastroDe).toEqual({ mision: MISION, mapa: sitio, siempre: true });
    const pasos = [INICIO, { x: NIRA.x - 0.75, z: NIRA.z }, ESCALERA, ...PARADAS];
    for (const p of pasos) {
      expect(transitable(p.x, p.z, sitio)).toBe(true);
      for (const q of pasos) if (p !== q) expect(rutaPuerto(p, q, sitio).at(-1)).toEqual(q);
    }
  });
  it('mantiene el paseo al borde del lago y excluye ambos vasos', () => {
    for (const [x, y] of [
      [15, PIE],
      [14, PIE],
      [11.5, PIE / 2],
      [9, 0],
      [0, 0],
      [-8, 0],
      [-11, JARDIN / 2],
      [-14, JARDIN],
      [-15, JARDIN],
    ]) {
      expect(alturaPaseo(x, 3.376, sitio)).toBeCloseTo(y);
      expect(transitable(x, 3.376, sitio)).toBe(true);
    }
    for (const p of [NIRA, ...PARADAS.slice(1, 5).map(r => r.detalle!)])
      expect(transitable(p.x, p.z, sitio)).toBe(false);
  });
  it('la guía enlaza las dos bocas sin omitir los animales ni el auditorio', () => {
    expect(PARADAS).toHaveLength(6);
    for (const [i, p] of PARADAS.entries())
      expect(destinoJameos(undefined, p.nombre)).toBe(PARADAS[(i + 1) % PARADAS.length]);
  });
  it.each([true, false])('comparte misión con el mapa clásico, cofre previo = %s', previo => {
    const qm = new QuestManager({});
    expect(qm.notificar({ tipo: 'llegar', objetivo: PARADAS[1].llegar! })).toEqual([]);
    expect(destinoJameos()).toBeUndefined();
    qm.activar(MISION);
    qm.notificar({ tipo: 'hablar', objetivo: 'guardiana-jameos' });
    expect(destinoJameos(qm.exportar()[MISION])).toBe(PARADAS[1]);
    qm.notificar({ tipo: 'llegar', objetivo: PARADAS[1].llegar! });
    qm.sincronizarInventario(previo ? [REFLEJO] : []);
    if (!previo) {
      expect(destinoJameos(qm.exportar()[MISION])).toBe(PARADAS[3]);
      qm.notificar({ tipo: 'recoger', objetivo: REFLEJO });
    }
    const copia = new QuestManager(qm.exportar());
    expect(copia.pasoActual(MISION)).toEqual({ tipo: 'llegar', poi: 'crater-timanfaya' });
    expect(copia.notificar({ tipo: 'llegar', objetivo: 'crater-timanfaya' })).toContain(MISION);
    expect(copia.estaCompletada(MISION)).toBe(true);
    expect(copia.notificar({ tipo: 'llegar', objetivo: 'crater-timanfaya' })).toEqual([]);
  });
});
