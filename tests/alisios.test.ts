import { afterEach, describe, expect, it } from 'vitest';
import { Alisios } from '../src/sistemas/Alisios';
import { CAUCES, BILLETE, TOTAL, validarPasaje, X, Y, CENTRO } from '../src/sistemas/RutaVolcanes';
import { SaveManager } from '../src/sistemas/SaveManager';

describe('El cuervo de la guagua', () => {
  afterEach(() => SaveManager.borrar());
  it('cruza todas las corrientes de un toque sin depender de los fotogramas', () => {
    for (const frecuencia of [4, 15, 30, 60, 144]) {
      let j = new Alisios();
      let tiempo = 0;
      for (const [i, t] of CAUCES.entries()) {
        j.accion();
        for (const [n, p] of t.entries()) {
          j.tocar(p.x, p.y);
          for (let k = 0; k < 6 * frecuencia && j.cruces === n && !j.fallo; k++) j.actualizar(1 / frecuencia);
          expect(j.cruces).toBe(n + 1);
          expect(j.centro).toBe(true);
        }
        expect(j.llegada).toBe(true);
        tiempo += j.t;
        if (i < CAUCES.length - 1) j = new Alisios(j.guardado);
      }
      expect(j.fin).toBe(true);
      expect(j.plumas).toBe(TOTAL);
      expect(tiempo).toBeGreaterThan(45);
      expect(tiempo).toBeLessThan(90);
    }
  });
  it('se puede pilotar a mano con giros, ascensos y descensos sin tocar la pantalla', () => {
    for (const [tramo] of CAUCES.entries()) {
      const j = new Alisios({ tramo, cruces: 0, plumas: 0 });
      j.accion();
      for (let i = 0; i < 420 && !j.llegada && !j.fallo; i++) {
        const eje = (x: number) => (Math.abs(x) < 0.41 ? 0 : Math.sign(x));
        j.andar(eje(j.meta.x - j.pos.x), eje(j.meta.y - j.pos.y));
        j.actualizar(0.125);
      }
      expect(j.llegada).toBe(true);
    }
  });
  it('en pasos se orienta y atraviesa el aro sin reloj, incluso al cambiar en pleno vuelo', () => {
    for (const [tramo, c] of CAUCES.entries()) {
      const j = new Alisios({ tramo, cruces: 0, plumas: 0 });
      j.accion();
      j.actualizar(0.34);
      j.ayudar();
      expect(j.s).toBe(0);
      for (const p of c) {
        const antes = j.s;
        j.accion();
        expect(j.preciso).toBe(true);
        for (let i = 0; i < 100; i++) j.actualizar(1);
        expect(j.s).toBe(antes);
        j.accion();
        expect(j.s).toBe(p.s);
      }
      expect(j.llegada).toBe(true);
      expect(j.fin).toBe(tramo === CAUCES.length - 1);
    }
  });
  it('si te desvías, retomas la corriente anterior sin perder plumas', () => {
    const j = new Alisios({ tramo: 1, cruces: 2, plumas: 2 });
    const p = j.guardado;
    j.andar(-1, -1);
    j.accion();
    for (let i = 0; i < 32; i++) j.actualizar(0.183);
    expect(j.pos).toEqual({ x: -X, y: CENTRO - Y });
    expect(j.fallo).toBe(true);
    expect(j.guardado).toEqual(p);
    j.accion();
    expect(j.s).toBe(j.anterior.s);
    expect(j.pos.x).toBe(j.anterior.x);
    expect(j.pos.y).toBe(j.anterior.y);
    expect(j.plumas).toBe(2);
  });
  it('acepta los bordes sin pluma y bloquea los mandos durante la pausa', () => {
    const j = new Alisios();
    j.accion();
    const rapido = j.ritmo;
    j.accion();
    expect(j.ritmo).toBeLessThan(rapido);
    j.tocar(j.meta.x + j.meta.radio * 0.91, j.meta.y);
    j.actualizar(0.25);
    j.detener();
    const antes = { ...j.pos };
    for (let i = 0; i < 30; i++) {
      j.accion();
      j.andar(1, 1);
      j.tocar(0, 0);
      j.ayudar();
      j.repetir();
      j.actualizar(0.25);
    }
    expect(j.t).toBeCloseTo(0.25);
    expect(j.pos).toEqual(antes);
    expect(j.pasos).toBe(false);
    j.detener();
    j.tocar(j.meta.x + j.meta.radio * 0.91, j.meta.y);
    for (let i = 0; i < 40; i++) j.actualizar(0.25);
    expect(j.cruces).toBe(1);
    expect(j.plumas).toBe(0);
  });
  it('carga solo avances alcanzables sin duplicar la recompensa', () => {
    for (const a of [
      null,
      undefined,
      [],
      { tramo: -1, cruces: 1, plumas: 0 },
      { tramo: 0, cruces: 1, plumas: 2 },
      { tramo: 1, cruces: 1.415, plumas: 0 },
      { tramo: 3, cruces: 5, plumas: 1 },
      { tramo: 4, cruces: 0, plumas: 0 },
    ]) {
      expect(validarPasaje(a)).toBeUndefined();
    }
    const p = SaveManager.nueva();
    p.alisios = { tramo: 3, cruces: 4, plumas: 12 };
    SaveManager.guardar(p);
    const j = new Alisios(SaveManager.cargar()?.alisios, true);
    expect(j.guardado).toEqual(p.alisios);
    expect(j.s).toBe(CAUCES[3][3].s);
    j.accion();
    j.accion();
    expect(j.fin).toBe(true);
    p.inventario.push(BILLETE);
    SaveManager.guardar(p);
    expect(SaveManager.cargar()?.alisios).toBeUndefined();
  });
});
