import { describe, it, expect, vi } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { SaveManager } from '../src/sistemas/SaveManager';
import { ANDENES, FLORES, MARGEN, PASAJE_TRIANA, Tranvia, leerTalon, sellar } from '../src/sistemas/Tranvia';
import { objetivo } from '../src/puerto/tranvia/escena';

function completar(j: Tranvia, dt: number) {
  const visitadas: string[] = [];
  let ultima = j.fase;
  let minimo = Infinity;
  for (let i = 0; i < 12000 && !j.completado; i++) {
    if (j.marcha) j.mover(j.consejo);
    else if (j.fase !== 'cruce') j.pitar();
    j.actualizar(dt);
    minimo = Math.min(minimo, j.hueco);
    if (ultima !== j.fase) {
      if (j.llegada || j.fase === 'paso') {
        expect(j.velocidad).toBe(0);
        expect(Math.abs(j.distancia)).toBeLessThanOrEqual(MARGEN);
      }
      ultima = j.fase;
      visitadas.push(ultima);
    }
  }
  expect(j.completado).toBe(true);
  expect(minimo).toBeGreaterThan(2);
  return visitadas;
}
describe('Tranvía a vapor de Triana', () => {
  it('rueda al cortar el vapor y predice el punto de parada con el freno', () => {
    const j = new Tranvia();
    j.pitar();
    j.mover(1);
    for (let i = 0; i < 25; i++) j.actualizar(0.068);
    const v = j.velocidad;
    expect(v).toBeGreaterThan(1.37);
    j.mover(0);
    j.actualizar(0.097);
    expect(j.velocidad).toBeLessThan(v);
    expect(j.velocidad).toBeGreaterThan(0.96 * v);
    const x = j.frente + j.frenada;
    j.mover(-1);
    for (let i = 0; i < 64; i++) j.actualizar(0.052);
    expect(j.frente).toBeCloseTo(x, 3);
    expect(j.velocidad).toBe(0);
    expect(j.talon.tramos).toBe(0);
  });
  it('se puede recorrer hasta San Telmo con distintos ritmos de fotograma', () => {
    for (const dt of [1 / 12, 1 / 30, 1 / 60, 1 / 120]) {
      const j = new Tranvia();
      expect(completar(j, dt)).toEqual([
        'marcha',
        'anden',
        'marcha',
        'paso',
        'cruce',
        'marcha',
        'anden',
        'marcha',
        'fin',
      ]);
      expect(j.tiempo).toBeGreaterThan(30);
      expect(j.tiempo).toBeLessThan(90);
      expect(j.frente).toBeCloseTo(ANDENES[2], 0);
    }
  });
  it('avisa sin alcanzar al empleado y deja retomar la marcha desde ahí', () => {
    const j = new Tranvia();
    j.pitar();
    j.mover(1);
    for (let k = 0; k < 200 && j.marcha; k++) j.actualizar(0.06);
    expect(j.fase).toBe('alcance');
    expect(j.hueco).toBeGreaterThan(2);
    expect(j.velocidad).toBe(0);
    const origen = j.frente;
    j.pitar();
    for (let k = 0; k < 20; k++) j.actualizar(0.05);
    expect(j.frente).toBe(origen);
    expect(j.hueco).toBeGreaterThan(2.84);
    completar(j, 0.06);
    expect(j.sellos & 1).toBe(0);
  });
  it('si se pasa de la franja, el reintento parte del último andén', () => {
    const j = new Tranvia({ tramos: 2, sellos: 1 });
    j.pitar();
    for (let i = 0; i < 560 && j.marcha; i++) {
      j.mover(j.distancia < 2.4 ? 1 : j.consejo);
      j.actualizar(0.05);
    }
    expect(j.fase).toBe('pasada');
    j.reintentar();
    expect(j.frente).toBe(ANDENES[1]);
    expect(j.talon).toEqual({ tramos: 2, sellos: 1 });
    completar(j, 0.053);
  });
  it('en el cruce solo avanza el carro y la pausa impide pitar o accionar la máquina', () => {
    const j = new Tranvia({ tramos: 1, sellos: 1 });
    j.pitar();
    for (let k = 0; k < 500 && j.marcha; k++) {
      j.mover(j.consejo);
      j.actualizar(0.05);
    }
    expect(j.fase).toBe('paso');
    expect(j.frente).toBeCloseTo(FLORES, 0);
    const x = j.frente;
    j.pitar();
    for (let k = 0; k < 17; k++) {
      j.mover(1);
      j.actualizar(0.09);
    }
    expect(j.pasoCarro).toBeCloseTo(0.51, 2);
    expect(j.frente).toBe(x);
    j.detener(true);
    const ahora = j.tiempo;
    expect(j.pitar()).toBe(false);
    j.mover(1);
    j.actualizar(30);
    expect(j.tiempo).toBe(ahora);
    j.ayudar(true);
    j.detener(false);
    expect(j.pasoCarro).toBe(1);
    expect(j.frente).toBe(x);
    expect(j.marcha).toBe(true);
  });
  it('por turnos se puede llegar sin reloj y hacer las tres paradas de precisión', () => {
    const j = new Tranvia(undefined, true);
    j.pitar();
    j.mover(1);
    const foto = [j.frente, j.guia, j.tiempo];
    for (let i = 0; i < 210; i++) j.actualizar(0.08);
    expect([j.frente, j.guia, j.tiempo]).toEqual(foto);
    completar(j, 0.057);
    expect(j.talon).toEqual({ tramos: 3, sellos: 7 });
    expect(j.pitar()).toBe(false);
  });
  it('protege el pasaje y sus marcas entre viajes y ante datos dañados', () => {
    expect(leerTalon(null, false)).toBeUndefined();
    expect(leerTalon({ tramos: 3, sellos: 7 }, false)).toBeUndefined();
    expect(leerTalon({ tramos: 1, sellos: 7 }, false)).toEqual({ tramos: 1, sellos: 1 });
    expect(leerTalon({ tramos: 44, sellos: 56 }, true)).toEqual({ tramos: 3, sellos: 0 });
    expect(sellar({ tramos: 3, sellos: 6 }, { tramos: 1, sellos: 1 })).toEqual({ tramos: 3, sellos: 7 });
    const cache = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      setItem: (k: string, v: string) => cache.set(k, v),
      getItem: (k: string) => cache.get(k) ?? null,
      removeItem: (k: string) => cache.delete(k),
    });
    try {
      const p = SaveManager.nueva();
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.tranvia).toBeUndefined();
      p.tranvia = { tramos: 1, sellos: 1 };
      SaveManager.guardar(p);
      const j = new Tranvia(SaveManager.cargar()?.tranvia, true);
      expect(j.frente).toBe(ANDENES[0]);
      completar(j, 0.05);
      p.tranvia = j.talon;
      p.inventario.push(PASAJE_TRIANA);
      SaveManager.guardar(p);
      const fin = SaveManager.cargar()!;
      expect(fin.inventario.filter(o => o === PASAJE_TRIANA)).toHaveLength(1);
      expect(fin.tranvia).toEqual(j.talon);
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it('mantiene el motivo de la señal y las dos puntas de frenado en el área de juego', () => {
    for (const [w, h] of [
      [390, 844],
      [844, 390],
      [320, 568],
      [1280, 720],
      [285, 350],
    ]) {
      const camara = new PerspectiveCamera(38, w / h, 0.063, 153);
      const rect = { x: w * 0.5, y: h * 0.421, w: w - 32, h: h * 0.592 };
      for (const cabina of [false, true]) {
        objetivo(camara, 48, w, h, rect, cabina);
        const ver = (x: number, y: number, z: number) => {
          const p = new Vector3(48 + x, y, z).project(camara);
          expect(Math.abs(((p.x + 1) * w) / 2 - rect.x)).toBeLessThan(rect.w / 2);
          expect(Math.abs(((1 - p.y) * h) / 2 - rect.y)).toBeLessThan(rect.h / 2);
          expect(Math.abs(p.z)).toBeLessThan(1);
        };
        for (const d of [2.05, 4, 6.68]) {
          ver(d, 1.882, 0.069);
          ver(d, 0.06, 0.122);
        }
        for (const d of [0, 1.71, 3.407]) {
          ver(d, 0.19, 1.135);
          if (!cabina) ver(d, 0.19, -1.135);
        }
        if (!cabina) ver(-0.625, 3.125, 0.071);
      }
    }
  });
});
