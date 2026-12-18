import { describe, expect, it } from 'vitest';
import { TuboGuinea, PARADAS, PASILLO, cruzarLuz, galeriasGuardadas } from '../src/sistemas/TuboGuinea';

const visor = { w: 360, h: 612, marcas: [-0.8, -0.4, 0, 0.4, 0.8].map(x => ({ x, y: 0.23 })) };

describe('La visita con guía en Guinea', () => {
  it('no atraviesa el borde del camino ni se adelanta a la parada', () => {
    const j = new TuboGuinea();
    for (let i = 0; i < 80; i++) j.avanzar(1 / 20, -1, -1);
    expect(j).toMatchObject({ s: 0, x: -PASILLO, marcha: 0 });
    j.irA({ s: 100, x: 7 });
    for (let i = 0; i < 150; i++) j.avanzar(1 / 30);
    expect(j.s).toBe(PARADAS[0].s);
    expect(j.x).toBeCloseTo(PASILLO);
    expect(j.conLuz).toBe(true);
    j.irA({ s: 99, x: 0 });
    j.seguir();
    expect(j.ganadas).toBe(0);
    expect(j.estoy).toBe('luz');
  });

  it('un barrido rápido sigue el orden de los puntos sin regalar la vuelta', () => {
    const j = new TuboGuinea(1, true);
    j.irA({ s: 99, x: 0 });
    const inicio = { x: -0.99, y: 0.23 }, fin = { x: 0.99, y: 0.23 };
    j.alumbrar(fin, visor);
    expect(j.visto).toBe(0);
    j.alumbrar(inicio, visor, true);
    expect(j.visto).toBe(1);
    j.alumbrar(fin, visor, true);
    expect(j.visto).toBe(5);
    expect(j.ganadas).toBe(2);
    j.seguir();
    expect(j.indice).toBe(2);
    expect(j.s).toBe(PARADAS[1].s);
    expect(j.visto).toBe(0);
  });

  it('mantiene la tolerancia de la luz en píxeles incluso en una pantalla alargada', () => {
    const centro = { x: 0, y: 0 };
    const vertical = { ...visor, w: 284, h: 633 };
    expect(cruzarLuz(centro, centro, { x: 0.163, y: 0 }, vertical)).toBe(0);
    expect(cruzarLuz(centro, centro, { x: 0, y: 0.093 }, vertical)).toBeUndefined();
    const j = new TuboGuinea(2, true);
    j.irA({ s: 99, x: 0 });
    const juntos = { ...visor, marcas: [centro, centro, centro, centro] };
    j.alumbrar(centro, juntos);
    expect(j.visto).toBe(1);
  });

  it('la pausa suelta la marcha y bloquea tanto la luz como la ayuda', () => {
    const j = new TuboGuinea();
    j.ayudar(visor);
    j.avanzar(0.1);
    const s = j.s;
    j.pausa();
    j.ayudar(visor);
    j.avanzar(0.1, 0, 1);
    j.pausa();
    j.avanzar(0.1);
    expect(j.s).toBe(s);
    j.ritmo(true);
    j.irA({ s: 99, x: 0 });
    j.pausa();
    j.alumbrar(visor.marcas[0], visor);
    j.ayudar(visor);
    expect(j.visto).toBe(0);
    expect(j.conLuz).toBe(true);
    j.pausa();
    j.ayudar(visor);
    expect(j.visto).toBe(1);
  });

  it('puede seguir a Mara en tiempo real o por pasos desde cualquiera de las cuatro paradas', () => {
    for (const n of [0, 1, 2, 3]) for (const ritmo of [0, 20, 30, 60, 120]) {
      const j = new TuboGuinea(n, !ritmo);
      for (let k = n; k < PARADAS.length; k++) {
        if (ritmo) {
          j.ayudar(visor);
          for (let f = 0; f < 6 * ritmo; f++) j.avanzar(1 / ritmo);
        } else {
          for (let p = 0; p < 6 && j.estoy === 'camino'; p++) j.ayudar(visor);
        }
        expect(j.conLuz).toBe(true);
        expect(j.ganadas).toBe(k);
        for (let i = 0; i < PARADAS[k].puntos; i++) j.ayudar(visor);
        expect(j.ganadas).toBe(k + 1);
        j.seguir();
      }
      expect(j.fin).toBe(true);
      expect(j.estoy).toBe('relato');
    }
  });

  it('filtra los avances que no corresponden a una parada', () => {
    for (const n of [-2, 0, 1.5, '2', null, 4, Infinity, {}, NaN]) expect(galeriasGuardadas(n)).toBe(0);
  });
});
