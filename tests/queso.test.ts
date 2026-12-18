import { describe, expect, it } from 'vitest';
import { avanceQueso, Molde, PASOS_QUESO, VUELTA } from '../src/sistemas/Queso';
import { PUEBLOS } from '../src/data/pueblos';
import { alturaPaseo, inicio, rutaPuerto, sueloInterior, transitable, umbral } from '../src/puerto/paseo';

describe('El taller de la quesera', () => {
  it('solo deja marcar después de dar una vuelta y permite deshacer el trenzado', () => {
    const m = new Molde();
    m.girar(-4);
    expect(m.pasos).toBe(0);
    m.girar(5);
    m.girar(-1);
    expect(m.pasos).toBe(4);
    expect(m.prensar()).toBe(false);
    expect(m.voltear()).toBe(false);
    m.girar(50);
    expect(m.pasos).toBe(VUELTA);
    expect(m.fase).toBe('arriba');
    expect(m.prensar()).toBe(false);
  });

  it('distingue las dos caras y admite vueltas enteras en ambos sentidos', () => {
    const m = new Molde(VUELTA);
    m.girar(-32);
    expect(m.prensar()).toBe(true);
    expect(m.prensar()).toBe(false);
    expect(m.voltear()).toBe(true);
    expect(m.voltear()).toBe(false);
    expect(m.prensar()).toBe(false);
    m.girar(33);
    expect(m.prensar()).toBe(true);
    expect(m.fase).toBe('listo');
    m.girar(-1);
    expect(m.prensar()).toBe(false);
    expect(m.pasos).toBe(PASOS_QUESO);
  });

  it('permite reanudar cualquier impresión a medio hacer sin saltarse ninguna', () => {
    for (let n = 0; n <= PASOS_QUESO; n++) {
      const m = new Molde(n);
      if (m.fase === 'pleita') m.girar(VUELTA - n);
      if (m.fase === 'arriba') { m.girar(4); m.prensar(); }
      if (m.fase === 'vuelta') m.voltear();
      if (m.fase === 'abajo') { m.girar(-3); m.prensar(); }
      expect(m.fase).toBe('listo');
    }
    for (const n of [undefined, -1, 1.5, '12', NaN, Infinity, PASOS_QUESO + 1])
      expect(avanceQueso(n)).toBe(0);
  });

  it('se cruza el puente en ambos sentidos y se accede a la mesa sin atravesar el porche', () => {
    const taller = PUEBLOS.betancuria.casas.find(c => c.interior === 'queseria')!;
    const puerta = umbral(taller);
    const plaza = inicio('betancuria');
    expect(taller.anfitrion?.npc).toBe('quesera');
    expect(transitable(puerta.x, puerta.z, 'betancuria')).toBe(true);
    expect(alturaPaseo(puerta.x, puerta.z, 'betancuria')).toBe(0);
    expect(transitable(taller.x - 2.48, puerta.z, 'betancuria')).toBe(false);
    expect(rutaPuerto(plaza, puerta, 'betancuria').length).toBeGreaterThan(1);
    expect(rutaPuerto(puerta, plaza, 'betancuria').length).toBeGreaterThan(1);
    expect(sueloInterior(0, 2.25, taller)).toBe(true);
    expect(sueloInterior(1, 0, taller)).toBe(true);
    expect(sueloInterior(2, 0, taller)).toBe(false);
    expect(sueloInterior(-2.39, -0.15, taller)).toBe(false);
  });
});
