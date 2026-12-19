import { describe, expect, it } from 'vitest';
import { alAire, ANCHO, EJE, RADIO, TABLAS, tablilla } from '../src/puerto/hilera/cinta';
import { cinta, pisada, ZANCADA } from '../src/puerto/hilera/paso';

describe('el camello de la mochila', () => {
  it('cierra la cinta en cuatro zancadas y permite girar la rueda hacia atrás', () => {
    expect(ANCHO * TABLAS).toBeCloseTo(4 * ZANCADA);
    let error = 0;
    for (let k = -400; k < 400; k++) {
      const d = 0.018 * k;
      const a = tablilla(d, 3), b = tablilla(d + 4 * ZANCADA, 3);
      const eje = Math.max(-EJE, Math.min(EJE, a.x));
      error = Math.max(error, Math.abs(Math.hypot(a.x - eje, a.y + RADIO) - RADIO),
        Math.hypot(a.x - b.x, a.y - b.y));
    }
    expect(error).toBeLessThan(1e-10);
  });

  it('el listón y la almohadilla se mueven juntos durante el apoyo', () => {
    let apoyos = 0, error = 0;
    for (let i = 0; i < 2048; i++) {
      const d = ZANCADA * i / 1024, dt = 0.002;
      const a = pisada(d, 0.197, 1, true, cinta);
      const b = pisada(d + dt, 0.197, 1, true, cinta);
      if (!a.enSuelo || !b.enSuelo) continue;
      const n = Math.round((EJE - a.x) / ANCHO);
      const inicio = a.x - d - tablilla(d, n).x;
      const fin = b.x - d - dt - tablilla(d + dt, n).x;
      error = Math.max(error, Math.abs(inicio - fin));
      apoyos++;
    }
    expect(apoyos).toBeGreaterThan(1150);
    expect(error).toBeLessThan(1e-10);
  });

  it('describe el apoyo de las cuatro extremidades sin depender del lado de la cámara', () => {
    const poses = new Set<string>();
    for (let i = 0; i < 1000; i++) {
      const p = alAire(i / 1000 * ZANCADA, 0.197);
      poses.add(p ? String(p.derecha) + (p.ambas ? 'ambas' : p.delantera ? 'mano' : 'pie') : 'suelo');
    }
    expect(poses.size).toBe(7);
  });
});
