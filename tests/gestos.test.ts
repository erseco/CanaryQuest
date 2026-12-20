import { describe, expect, it } from 'vitest';
import { GestosPaseo } from '../src/puerto/gestos';

const dedo = (pointerId: number, x: number) => ({ pointerId, clientX: x, clientY: 72, isPrimary: pointerId === 1 });

describe('toques en las visitas', () => {
  for (const primerDedo of [1, 2]) {
    it('mantiene el zoom al levantar primero el dedo ' + primerDedo, () => {
      const g = new GestosPaseo();
      const a = dedo(1, 100), b = dedo(2, 200), c = dedo(2, 250);
      expect(g.tocar(a, 25.5)).toBe(true);
      expect(g.tocar(b, 25.5)).toBe(false);
      expect(g.mover(c)).toEqual({ distancia: 17 });
      const [primero, ultimo] = primerDedo === 1 ? [a, c] : [c, a];
      expect(g.soltar(primero, 17)).toBe(false);
      expect(g.soltar(primero, 17)).toBe(false); // lostpointercapture
      expect(g.mover(dedo(ultimo.pointerId, 175))).toBeUndefined();
      expect(g.soltar(ultimo, 17)).toBe(false);
      expect(g.tocar(a, 17)).toBe(true);
      expect(g.soltar(a, 17)).toBe(true);
    });
  }

  it('cambia la referencia al levantar uno de tres dedos sin dar un salto', () => {
    const g = new GestosPaseo();
    g.tocar(dedo(1, 20), 30);
    g.tocar(dedo(2, 120), 30);
    g.tocar(dedo(3, 295), 30);
    expect(g.mover(dedo(2, 170))).toEqual({ distancia: 20 });
    expect(g.soltar(dedo(1, 20), 20)).toBe(false);
    expect(g.mover(dedo(3, 295))).toEqual({ distancia: 20 });
    expect(g.mover(dedo(3, 270))).toEqual({ distancia: 25 });
  });

  it('espera al siguiente toque al entrar en una sala o abrir una página durante el gesto', () => {
    const g = new GestosPaseo(), a = dedo(1, 91);
    const espera: string[] = [], sala = {}, maletas = ['la cinta', 'la etiqueta'];
    g.tocar(a, 21, espera);
    expect(g.soltar(a, 21, espera, sala)).toBe(false);
    g.tocar(a, 21, espera, sala);
    expect(g.soltar(a, 21, maletas, sala)).toBe(false);
    g.tocar(a, 21, maletas, sala);
    maletas.shift();
    expect(g.soltar(a, 21, maletas, sala)).toBe(false);
    g.tocar(a, 21, maletas, sala);
    expect(g.soltar(a, 21, maletas, sala)).toBe(true);
  });

  it('distingue el giro de un toque y descarta contactos antiguos al perder el foco', () => {
    const g = new GestosPaseo(), a = dedo(1, 72);
    g.tocar(a, 20);
    expect(g.mover(dedo(1, 80))).toEqual({ giro: 8 });
    expect(g.mover(a)).toEqual({ giro: -8 });
    expect(g.soltar(a, 20)).toBe(false);
    g.tocar(a, 20);
    expect(g.soltar(dedo(1, 81), 20)).toBe(false);
    g.tocar(a, 20);
    g.cancelar();
    expect(g.soltar(a, 20)).toBe(false);
    expect(g.tocar(dedo(3, 6), 20)).toBe(false);
    expect(g.soltar(dedo(3, 6), 20)).toBe(false);
  });
});
