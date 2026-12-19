import { describe, expect, it } from 'vitest';
import { PUEBLOS } from '../src/data/pueblos';
import { alturaPaseo, transitable, rutaPuerto } from '../src/puerto/paseo';
import {
  CARTEL,
  COTA,
  COMEDOR,
  GUAGUA,
  HORNO,
  TUBO,
  VIDRIO,
  destinoHilario,
  enElMirador,
  INICIO,
  PARADAS,
  RAMPA,
} from '../src/puerto/sitios/timanfaya-plano';
import { MISION, REFLEJO } from '../src/puerto/sitios/jameos-plano';
import { QuestManager } from '../src/sistemas/QuestManager';

describe('Timanfaya, Islote de Hilario', () => {
  const id = 'timanfaya';
  it('sube desde la guagua al islote sin escalones ni atajos laterales', () => {
    const [x0, z0, x1, z1] = RAMPA.r;
    for (let i = 0; i <= 26; i++) {
      const x = x0 + ((x1 - x0) * i) / 26;
      for (const z of [z0, (z0 + z1) / 2, z1]) {
        expect(transitable(x, z, id)).toBe(true);
        expect(alturaPaseo(x, z, id)).toBeCloseTo(COTA * (1 - i / 26));
      }
      if (i !== 0 && i !== 26) for (const z of [z0 - 0.07, z1 + 0.07]) expect(transitable(x, z, id)).toBe(false);
    }
    for (const p of [COMEDOR, GUAGUA, HORNO, TUBO, VIDRIO]) expect(transitable(p.x, p.z, id)).toBe(false);
  });
  it('deja libre el camino entre todos los rincones y el panel clásico', () => {
    expect(PUEBLOS[id].rastroDe).toEqual({ mision: MISION, mapa: id, siempre: true });
    const paradas = [...PUEBLOS[id].rincones, CARTEL, INICIO];
    for (const p of paradas) {
      expect(transitable(p.x, p.z, id)).toBe(true);
      for (const q of paradas) if (p !== q) expect(rutaPuerto(p, q, id).at(-1)).toEqual(q);
    }
  });
  it('el paseo continúa por el andén y vuelve a la explanada', () => {
    expect(destinoHilario()).toBe(PARADAS[0]);
    for (const [i, p] of PARADAS.entries()) expect(destinoHilario(undefined, p.nombre)).toBe(PARADAS[(i + 1) % PARADAS.length]);
  });
  it('el reflejo cambia de color al final del encargo, incluso si se llega dos veces', () => {
    const qm = new QuestManager({});
    const mirar = () => enElMirador(qm.exportar()[MISION]);
    const siguiente = () => destinoHilario(qm.exportar()[MISION]);
    const ir = () => qm.notificar({ tipo: 'llegar', objetivo: PARADAS[3].poi! });
    expect(mirar()).toBeUndefined();
    expect(ir()).toEqual([]);
    qm.activar(MISION);
    qm.notificar({ tipo: 'hablar', objetivo: 'guardiana-jameos' });
    qm.notificar({ tipo: 'llegar', objetivo: 'jameos-del-agua' });
    expect(mirar()).toBeUndefined();
    expect(ir()).toEqual([]);
    qm.sincronizarInventario([REFLEJO]);
    expect(mirar()).toBe('entrega');
    expect(siguiente().poi).toBe('crater-timanfaya');
    expect(ir()).toContain(MISION);
    expect(mirar()).toBe('recuerdo');
    expect(siguiente()).toBe(PARADAS[0]);
    expect(ir()).toEqual([]);
  });
});
