import { describe, it, expect } from 'vitest';
import {
  Mamposteria,
  ayudaCasa,
  caraPiedra,
  encaje,
  finCasa,
  huecos,
  libres,
  recuperarCasa,
  CORNISA,
  VERTICE,
  BASE,
  DINTEL,
  type PasoCasa,
} from '../src/sistemas/Mamposteria';

describe('La casa de dos piedras', () => {
  it('rellena exactamente el alzado salvo el hueco de la ventana', () => {
    let area = 0;
    for (const { contorno: p } of caraPiedra) {
      for (let i = 0; i < p.length; i++) {
        const [x, y] = p[i],
          [a, b] = p[(i + 1) % p.length];
        area += (x * b - a * y) * 0.5;
      }
    }
    expect(area).toBeCloseTo(6 * CORNISA + 3 * (VERTICE - CORNISA) - 1.642 * (DINTEL - BASE), 8);
  });
  it('acepta las dos esquinas y distingue un cuarto de vuelta de media vuelta', () => {
    for (const piedra of [0, 3])
      for (const hueco of [0, 3])
        for (let giro = 0; giro < 4; giro++) expect(encaje([], { piedra, hueco, giro })).toBe(giro % 2 ? 'giro' : undefined);
    expect(encaje([], { piedra: 1, hueco: 2, giro: 0 })).toBe('perfil');
    expect(encaje([], { piedra: 1, hueco: 7, giro: 0 })).toBe('material');
  });
  it('necesita las dos jambas y los dos lados de la cubierta', () => {
    const p: PasoCasa[] = [];
    for (let i = 0; i < 10; i++) {
      if ([4, 5, 7, 8].includes(i)) {
        const j = i < 7 ? 6 : 9;
        expect(encaje(p, { piedra: j, hueco: j, giro: 0 })).toBe('apoyo');
      }
      const turno = { piedra: i, hueco: i, giro: 0 };
      expect(encaje(p, turno)).toBeUndefined();
      p.push(turno);
    }
    expect(finCasa(p)).toBe(true);
    expect(recuperarCasa(p)).toEqual(p.slice(0, -1));
  });
  it('cada montaje parcial admite terminar y deshacer, incluidos los cambios de esquina', () => {
    const cache = new Map<string, number>();
    function visitar(pasos: PasoCasa[]): number {
      if (finCasa(pasos)) return 1;
      const clave = pasos
        .map(p => p.piedra * 10 + p.hueco)
        .sort()
        .join(',');
      const otro = cache.get(clave);
      if (otro !== undefined) return otro;
      expect(recuperarCasa(pasos)).toEqual(pasos);
      let n = 0;
      for (const piedra of libres(pasos)) {
        const ayuda = ayudaCasa(pasos, piedra, 3)!;
        expect(encaje(pasos, ayuda)).toBeUndefined();
        for (const hueco of huecos(pasos))
          for (let giro = 0; giro < 4; giro++) {
            const p = { piedra, hueco, giro };
            if (encaje(pasos, p)) continue;
            const juego = new Mamposteria(pasos);
            juego.elegirPiedra(piedra);
            juego.elegirHueco(hueco);
            while (juego.giro(piedra) !== giro) juego.girar();
            expect(juego.colocar()).toBeUndefined();
            n += visitar(juego.pasos);
            if (!juego.lista) {
              juego.deshacer();
              expect(juego.pasos).toEqual(pasos);
              expect(juego.actual).toEqual(p);
            }
          }
      }
      expect(n).toBeGreaterThan(0);
      cache.set(clave, n);
      return n;
    }
    expect(visitar([])).toBe(1536);
  });
  it('conserva solo la parte válida y rechaza piezas imposibles, truncadas o repetidas', () => {
    const p = { piedra: 3, hueco: 0, giro: 2 };
    for (const mal of [
      p,
      4,
      null,
      {},
      'roca',
      { piedra: 9, hueco: 9, giro: 0 },
      { ...p, piedra: 1 },
      { ...p, hueco: 3 },
      { piedra: 0, hueco: 3, giro: 42 },
    ]) {
      expect(recuperarCasa([p, mal, { piedra: 2, hueco: 2, giro: 0 }])).toEqual([p]);
    }
    expect(recuperarCasa('')).toEqual([]);
  });
  it('la ayuda ofrece un solo encaje y espera a que se confirme', () => {
    const juego = new Mamposteria();
    for (let i = 0; i < 10; i++) {
      juego.avanzarPiedra(-1);
      juego.avanzarHueco(1);
      juego.girar();
      juego.ayudar();
      expect(juego.pasos).toHaveLength(i);
      expect(juego.colocar()).toBeUndefined();
    }
    expect(juego.lista).toBe(true);
    expect(juego.colocar()).toBe('ocupada');
  });
});
