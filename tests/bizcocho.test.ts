import { describe, expect, it } from 'vitest';
import { avanzarGato, caminoGato, CESTA, esperarAlGato, REFUGIOS, ULTIMO } from '../src/sistemas/Bizcocho';
import { inicio, rutaPuerto, transitable } from '../src/puerto/paseo';

const id = 'risco-san-nicolas';

describe('El camino de Bizcocho', () => {
  it('solo se acerca cuando le das tiempo y puedes volver a intentarlo sin reiniciar', () => {
    for (const hz of [20, 60, 120]) {
      let confianza = 0;
      for (let i = 0; i < hz; i++) confianza = esperarAlGato(confianza, 1, 3.8 / hz, 1 / hz);
      expect(confianza).toBe(0);
      for (let i = 0; i < hz / 2; i++) confianza = esperarAlGato(confianza, 1, 0, 1 / hz);
      expect(confianza).toBeCloseTo(0.54);
      expect(esperarAlGato(confianza, 2.5, 0, 1 / hz)).toBe(0);
      for (let i = 0; i < hz; i++) confianza = esperarAlGato(confianza, 1.4, 0, 1 / hz);
      expect(confianza).toBe(1);
    }
  });

  it('pasa por los rellanos sin recortar por fachadas ni perder distancia en las esquinas', () => {
    let n = 0;
    for (let i = 0; i <= ULTIMO; i++) {
      const cola = caminoGato(i);
      if (i === ULTIMO) expect(cola.pop()).toEqual(CESTA); // El salto final entra en la cesta.
      const { x, z } = REFUGIOS[i];
      const pos = { x, z };
      const destino = cola.at(-1)!;
      let desvio = 0;
      while (cola.length && n < 8000) {
        const { recorrido, giro } = avanzarGato(pos, cola, 0.037);
        if (!transitable(pos.x, pos.z, id)) throw Error(JSON.stringify(pos));
        if (!Number.isFinite(giro)) throw Error('Giro sin rumbo');
        if (cola.length) desvio = Math.max(desvio, Math.abs(recorrido - 0.037));
        n++;
      }
      expect(cola).toHaveLength(0);
      expect(desvio).toBeLessThan(1e-8);
      expect(pos).toMatchObject({ x: destino.x, z: destino.z });
    }
    expect(n).toBeGreaterThan(3000);
  });

  it('al retomar una partida se alcanza cada lugar de espera desde la avenida', () => {
    let anterior = inicio(id);
    for (const { espera, x, z } of [...REFUGIOS, CESTA]) {
      expect(Math.hypot(x - espera.x, z - espera.z)).toBeLessThan(1.94);
      expect(rutaPuerto(inicio(id), espera, id).at(-1)).toEqual(espera);
      expect(rutaPuerto(anterior, espera, id).at(-1)).toEqual(espera);
      anterior = espera;
    }
    expect(transitable(CESTA.x, CESTA.z, id)).toBe(false);
  });
});
