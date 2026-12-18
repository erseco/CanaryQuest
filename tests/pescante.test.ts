import { describe, expect, it } from 'vitest';
import { AMARRE, FLETES, PISO, Pescante, contarFletes } from '../src/sistemas/Pescante';
import { PUEBLOS } from '../src/data/pueblos';
import { rutaPuerto, transitable } from '../src/puerto/paseo';

describe('El pescante de La Punta', () => {
  it('solo deja descargar junto a la anilla, nunca en mitad del viaje', () => {
    const m = new Pescante(0, true);
    expect(m.accionar()).toBe(false);
    m.apuntar(m.blanco.x);
    expect(m.accionar()).toBe(true);
    expect(m.suspendido).toBe(true);
    expect(m.accionar()).toBe(false);
    expect(m.entregas).toBe(0);
    expect(new Pescante(m.entregas).fase).toBe('buscar');
    m.apuntar(m.blanco.x);
    m.sinPrisa(false);
    expect(m.accionar()).toBe(true);
    for (let i = 0; i < 10; i++) m.actualizar(0.1);
    expect(m.fase).toBe('depositar');
    expect(m.entregas).toBe(0);
    expect(m.accionar()).toBe(false);
    m.actualizar(0.04);
    expect(m.fase).toBe('recoger');
    expect(m.entregas).toBe(1);
    expect(m.gancho.y).toBeCloseTo(PISO + AMARRE, 1);
    m.sinPrisa(true);
    expect(m.fase).toBe('buscar');
    expect(m.entregas).toBe(1);
  });

  it.each([20, 30, 60, 120])('descarga con oleaje a %i fotogramas por segundo', hz => {
    const m = new Pescante();
    const fases = new Set<string>();
    let libre = 0, margen = Infinity, oscilacion = 0;
    for (let i = 0; i < 80 * hz && m.fase !== 'listo'; i++) {
      fases.add(m.fase);
      if (m.libre) {
        if (libre % Math.round(hz / 4) === 0) m.apuntar(m.blanco.x);
        if (m.guia === 'centro' && libre > 0) m.accionar();
        libre++;
      } else libre = 0;
      m.actualizar(1 / hz);
      if (m.fase === 'llevar') {
        margen = Math.min(margen, m.gancho.y - AMARRE - PISO);
        oscilacion = Math.max(oscilacion, Math.abs(m.pluma - m.gancho.x));
      }
    }
    expect([...fases]).toEqual(['buscar', 'enganchar', 'izar', 'llevar', 'depositar', 'recoger']);
    expect(margen).toBeGreaterThan(1);
    expect(oscilacion).toBeGreaterThan(0.15);
    expect(m.entregas).toBe(3);
    expect(m.fase).toBe('listo');
    expect(m.accionar()).toBe(false);
  });

  it('admite cualquier pausa y todos los bultos se pueden colocar paso a paso', () => {
    for (let inicio = 0; inicio <= FLETES.length; inicio++) {
      const m = new Pescante(inicio, true);
      const antes = m.barca;
      let acciones = 0;
      for (let i = 0; i < 180 && m.libre; i++) {
        m.actualizar(0.1);
        if (m.guia === 'centro') {
          if (m.fase === 'buscar') {
            m.sinPrisa(false);
            expect(m.accionar()).toBe(true);
            expect(m.fase).toBe('enganchar');
            m.sinPrisa(true);
            expect(m.fase).toBe('llevar');
          } else expect(m.accionar()).toBe(true);
          acciones++;
        } else m.mover(m.guia === 'derecha' ? 1 : -1);
      }
      expect(m.barca).toEqual(antes);
      expect(acciones).toBe(2 * (FLETES.length - inicio));
      expect(m.fase).toBe('listo');
    }
  });

  it('frena antes de recoger y al cambiar de modo apoya una sola vez', () => {
    const m = new Pescante(2, true);
    m.apuntar(m.blanco.x);
    m.accionar();
    m.sinPrisa(false);
    m.apuntar(4.12);
    for (let i = 0; i < 240 && m.guia !== 'frenar'; i++) m.actualizar(1 / 60);
    expect(m.guia).toBe('frenar');
    expect(m.accionar()).toBe(false);
    m.sinPrisa(true);
    m.apuntar(m.blanco.x);
    m.sinPrisa(false);
    expect(m.accionar()).toBe(true);
    m.actualizar(0.24);
    m.sinPrisa(true);
    expect(m.fase).toBe('listo');
    m.sinPrisa(false);
    m.actualizar(0.25);
    expect(m.entregas).toBe(3);
    for (const n of [undefined, -1, 0.4, '2', NaN, Infinity, FLETES.length + 1])
      expect(contarFletes(n)).toBe(0);
  });

  it('se llega desde el hotel y también desde las piscinas', () => {
    const rincones = PUEBLOS.frontera.rincones;
    const puesto = rincones.find(r => r.pescante)!;
    expect(transitable(puesto.x, puesto.z, 'frontera')).toBe(true);
    for (const p of [{ x: 80.82, z: 18.35 }, { x: -80, z: 3 }]) {
      expect(rutaPuerto(p, puesto, 'frontera').length).toBeGreaterThan(0);
      expect(rutaPuerto(puesto, p, 'frontera').length).toBeGreaterThan(0);
    }
  });
});
