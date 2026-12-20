import { describe, it, expect, vi } from 'vitest';
import * as T from 'three';
import { AGUADAS, JARRILLO, aCubierto, recuperarSurco } from '../src/sistemas/Surcos';
import { Aguadas } from '../src/sistemas/Aguadas';
import { SaveManager } from '../src/sistemas/SaveManager';
import { atuendo } from '../src/sistemas/Viajero';
import { montarAguada } from '../src/puerto/barba/aguada/maqueta';
import { eje } from '../src/puerto/barba/aguada/tablado';
import { mandosAguada } from '../src/puerto/barba/aguada/mandos';

function pasar(j: Aguadas, t: number, fps = 60) {
  for (let f = 0; f < Math.round(t * fps); f++) j.actualizar(1 / fps);
}

describe('El agua y el jable', () => {
  it('muestra la primera barrera del viento con independencia del orden de plantación', () => {
    const j = new Aguadas({ ronda: 2, matos: [15, 13, 9], celda: 4 });
    expect(j.cortes).toEqual([4, 4, 1, 1, 4, 2, 4, 3]);
    expect(j.limpios).toBe(4);
    j.ir(13);
    pasar(j, 2);
    expect(j.cortes[3]).toBe(3);
    expect(j.cortes[5]).toBe(2);
    expect(j.limpios).toBe(4);
    j.ir(9);
    pasar(j, 2);
    expect(j.agua[5]).toBe(0);
    expect(j.agua[3]).toBe(1);
  });
  it('espera al viajero, mantiene la pausa y permite corregir un mato fuera del cruce', () => {
    const j = new Aguadas();
    j.accion();
    expect(j.matos).toEqual([4]);
    j.ir(6);
    j.actualizar(0.06);
    j.pausar();
    const sitio = j.x;
    pasar(j, 1);
    j.accion();
    expect(j.x).toBe(sitio);
    j.pausar();
    pasar(j, 1);
    expect(j.aviso).toBe('lleno');
    j.ir(4);
    pasar(j, 0.61);
    expect(j.matos).toEqual([]);
    j.ir(3);
    pasar(j, 1);
    expect(j.aviso).toBe('piedra');
    j.ir(6);
    pasar(j, 2);
    expect(j.completa).toBe(true);
    expect(j.marca).toEqual({ ronda: 1, matos: [], celda: 13 });
    expect(j.sonidos).toContain('lluvia');
    j.ir(4);
    expect(j.matos).toEqual([6]);
  });
  it('cambia de rumbo a mitad de camino sin cortar por una maceta ni plantar dos veces', () => {
    for (const fps of [10, 23, 60, 120]) {
      const j = new Aguadas({ ronda: 2, matos: [], celda: 0 });
      j.ir(15);
      pasar(j, 0.691, fps);
      j.ir(2);
      j.accion();
      for (let i = 0; i < 2 * fps; i++) {
        j.actualizar(1 / fps);
        if (!Number.isInteger(j.x) && !Number.isInteger(j.z)) throw Error('Atajo diagonal');
      }
      expect(j.matos).toEqual([2]);
      expect(j.cambios).toBe(1);
      j.ir(16);
      j.ir(-1);
      j.ir(NaN);
      j.ir(3.14);
      j.actualizar(Infinity);
      expect(j.celda).toBe(2);
    }
  });
  it('la pista encuentra el mínimo de cambios desde todas las plantaciones incompletas', () => {
    let intentos = 0;
    for (const [ronda, a] of AGUADAS.entries()) {
      const estados = Array.from({ length: 2 ** a.macetas.length }, (_, n) =>
        a.macetas.filter((_, k) => (n >> k) & 1),
      ).filter(m => m.length <= a.plantas);
      const soluciones = estados.filter(m => aCubierto(a.vientos, m));
      expect(soluciones.length).toBe([1, 6, 3][ronda]);
      for (const matos of estados) {
        if (aCubierto(a.vientos, matos)) continue;
        const minimo = Math.min(
          ...soluciones.map(s => s.filter(i => !matos.includes(i)).length + matos.filter(i => !s.includes(i)).length),
        );
        const j = new Aguadas({ ronda, celda: 0, matos }, true, true);
        for (let i = 0; i < minimo; i++) j.accion();
        expect(j.cambios).toBe(minimo);
        expect(j.completa).toBe(true);
        expect(j.fin).toBe(ronda === 2);
        expect(j.lluvia).toBe(2.45);
        if (j.fin) expect(j.marca).toBeUndefined();
        intentos++;
      }
    }
    expect(intentos).toBe(690);
  });
  it('restaura macetas y posición sin dar el premio por datos inválidos', () => {
    for (const dato of [
      null,
      { ronda: 3, matos: [] },
      { ronda: 1, matos: [1, 1] },
      { ronda: 0.1, matos: [0] },
      { ronda: 0, matos: [2, 4] },
      { ronda: 0, matos: [11] },
      { ronda: 0, matos: [6] },
      { ronda: 2, matos: [2, 5, 8, 15] },
    ])
      expect(recuperarSurco(dato)).toBeUndefined();
    const cache = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      setItem: (k: string, v: string) => cache.set(k, v),
      getItem: (k: string) => cache.get(k) ?? null,
      removeItem: (k: string) => cache.delete(k),
    });
    try {
      const p = SaveManager.nueva();
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.aguada).toBeUndefined();
      p.aguada = { ronda: 2, matos: [2, 5, 8], celda: 9 };
      SaveManager.guardar(p);
      const j = new Aguadas(SaveManager.cargar()?.aguada);
      expect(j.marca).toEqual(p.aguada);
      j.ir(15);
      pasar(j, 1);
      expect(j.fin).toBe(true);
      expect(SaveManager.cargar()?.inventario).not.toContain(JARRILLO);
      p.inventario.push(JARRILLO);
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.aguada).toBeUndefined();
      expect(SaveManager.cargar()?.inventario).toEqual([JARRILLO]);
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it('descarta el segundo dedo y un toque interrumpido al girar la pantalla', () => {
    const juego = new Aguadas(undefined, false, true),
      control = new AbortController();
    const campo = { setPointerCapture: vi.fn() } as unknown as HTMLElement;
    const dedo = (id: number, celda: number) =>
      ({ pointerId: id, button: 0, clientX: celda, clientY: 9, preventDefault: vi.fn() }) as unknown as PointerEvent;
    const otra = vi.fn();
    vi.stubGlobal('window', new EventTarget());
    try {
      const mandos = mandosAguada(
        { open: true } as HTMLDialogElement,
        campo,
        control.signal,
        { tocar: x => x },
        () => juego,
        otra,
        otra,
        otra,
        otra,
        otra,
        otra,
      );
      campo.onpointerdown!.call(campo, dedo(7, 6));
      campo.onpointerdown!.call(campo, dedo(8, 4));
      campo.onpointerup!.call(campo, dedo(8, 4));
      mandos.soltar();
      campo.onpointerup!.call(campo, dedo(7, 6));
      expect(juego.cambios).toBe(0);
      campo.onpointerdown!.call(campo, dedo(12, 6));
      campo.onpointerup!.call(campo, dedo(12, 6));
      expect(juego.completa).toBe(true);
    } finally {
      control.abort();
      vi.unstubAllGlobals();
    }
  });
  it('reproyecta cada maceta, incluido el rombo sobre un mato, con mandos abajo y al lado', () => {
    const m = montarAguada(atuendo(SaveManager.nueva()));
    for (const [w, h, ancho, alto] of [
      [320, 568, 294, 310],
      [844, 390, 578, 366],
      [1000, 700, 932, 470],
    ]) {
      const j = new Aguadas({ ronda: 0, matos: [14], celda: 14 }, true);
      const marco = { x: ancho / 2 + 12, y: alto / 2 + 10, w: ancho, h: alto };
      m.presentar(j, w, h, marco);
      function toque(p: T.Vector3) {
        p.project(m.camara);
        return m.tocar(Math.round((1 + p.x) * w * 0.5), Math.round((1 - p.y) * h * 0.5));
      }
      for (let i = 0; i < 16; i++) expect(toque(new T.Vector3(eje(i % 4), 0.226, eje(Math.floor(i / 4))))).toBe(i);
      const rombo = m.escena.getObjectByName('Pista')!;
      expect(toque(rombo.getWorldPosition(new T.Vector3()))).toBe(j.pista);
    }
    m.cerrar();
    expect(m.escena.children).toHaveLength(0);
  });
});
