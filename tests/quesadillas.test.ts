import { describe, expect, it, vi } from 'vitest';
import * as T from 'three';
import { Quesadillas, VUELTA, SECTOR, calorMolde, diferencia, posicionMolde } from '../src/sistemas/Quesadillas';
import { CAJA_DACIL, marcaHornada } from '../src/sistemas/FloresDeDacil';
import { SaveManager } from '../src/sistemas/SaveManager';
import { cocina } from '../src/puerto/pena/dulces/maqueta';
import { mandos } from '../src/puerto/pena/dulces/mandos';
import { muestraCocina } from '../src/puerto/pena/dulces/sonido';

function pasar(j: Quesadillas, s: number, fps = 60) {
  for (let n = 0; n < Math.round(fps * s); n++) j.actualizar(1 / fps);
}

describe('Las flores de Dácil', () => {
  it('muele en ambos sentidos, sin sumar vueltas por sacudir la manivela', () => {
    for (const signo of [-1, 1]) {
      const j = new Quesadillas();
      for (let k = 0; k < 33; k++) {
        j.girar(signo * 0.871);
        j.girar(-signo * 0.871);
      }
      expect(j.vuelta).toBeCloseTo(0);
      expect(j.hechos).toBe(0);
      for (let k = 0; k < 48; k++) j.girar((signo * VUELTA) / 16);
      expect(j.hechos).toBe(3);
      expect(j.completo).toBe(true);
      j.girar(signo * 1.6);
      j.accion();
      pasar(j, 2);
      expect(j.marca).toBe(3);
    }
    expect(diferencia(-VUELTA + 0.03)).toBeCloseTo(0.03);
  });
  it('guarda al soltar la tecla o el dedo aunque se salga antes del siguiente cuadro', () => {
    const ventana = new EventTarget();
    vi.stubGlobal('window', ventana);
    const tecla = (tipo: string, code: string) => ventana.dispatchEvent(Object.assign(new Event(tipo), { code }));
    const nada = () => {};
    try {
      for (const tactil of [false, true]) {
        const panel = { open: true } as HTMLDialogElement;
        const campo = { setPointerCapture: nada } as unknown as HTMLElement;
        const control = new AbortController();
        const j = new Quesadillas(2);
        const guardadas: number[] = [];
        const cerrar = () => control.abort();
        const mesa = { apuntar: (x: number, y: number) => ({ x, y, a: x / 100, r: 0.7 }) };
        mandos(
          panel,
          campo,
          control.signal,
          () => j,
          () => mesa,
          nada,
          nada,
          nada,
          nada,
          nada,
          cerrar,
          () => guardadas.push(j.hechos),
        );
        for (let n = 0; n < 6; n++) j.girar(1);
        if (tactil) {
          const dedo = (clientX: number) =>
            ({ clientX, clientY: 1, pointerId: 7, button: 0, preventDefault: nada }) as PointerEvent;
          campo.onpointerdown!(dedo(0));
          campo.onpointerup!(dedo(35));
        } else {
          tecla('keydown', 'ArrowRight');
          tecla('keyup', 'ArrowRight');
        }
        tecla('keydown', 'Escape');
        expect(control.signal.aborted).toBe(true);
        expect(guardadas).toEqual([3]);
        expect(new Quesadillas(guardadas[0]).etapa).toBe(1);
      }
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it('acerca tres moldes en cualquier orden y no llena el mismo dos veces', () => {
    const j = new Quesadillas(3);
    for (const n of [2, 0, 1]) {
      const a = j.giro + n * SECTOR;
      if (j.centrada !== n) {
        j.tocar(a, 0.709);
        pasar(j, 0.8);
      }
      expect(j.centrada).toBe(n);
      j.tocar(0, 0.71);
      pasar(j, 0.54);
      const altura = j.progreso;
      j.pausar();
      j.accion();
      j.girar(2);
      pasar(j, 5);
      expect(j.progreso).toBe(altura);
      expect(j.servidas[n]).toBe(false);
      j.pausar();
      pasar(j, 1);
      expect(j.servidas[n]).toBe(true);
      const antes = j.hechos;
      j.tocar(0, 0.71);
      pasar(j, 1);
      expect(j.hechos).toBe(antes);
    }
    expect(j.marca).toBe(6);
  });
  it('el fondo dora antes y la pala retira la flor elegida sin quemar las demás', () => {
    expect(calorMolde(0)).toEqual(1);
    expect(calorMolde(0.816)).toBeGreaterThan(0);
    expect(calorMolde(0.816)).toBeLessThan(1);
    expect(calorMolde(Math.PI)).toEqual(0);
    for (const fps of [10, 30, 60, 144]) {
      const j = new Quesadillas(6);
      pasar(j, 6, fps);
      expect(j.dorada).toBe(-1);
      expect(j.calor).toEqual([0, 0, 0]);
      j.girar(-j.giro);
      pasar(j, 4.7, fps);
      expect(j.dorada).toBe(0);
      j.girar(SECTOR);
      pasar(j, 4.6, fps);
      expect(j.calor[1]).toBeCloseTo(0);
      j.tocar(0, 0.71);
      pasar(j, 0.9, fps);
      expect(j.servidas).toEqual([false, false, true]);
      j.accion();
      pasar(j, 1, fps);
      expect(j.servidas).toEqual([true, false, true]);
      expect(j.marca).toBe(8);
    }
  });
  it('avisa, salva lo que ya está en la caja y permite recuperar la última flor', () => {
    const j = new Quesadillas(8);
    j.girar(-diferencia(j.giro + SECTOR * 2));
    pasar(j, 5.6);
    expect(j.caliente).toBe(2);
    j.pausar();
    pasar(j, 9);
    expect(j.caliente).toBe(2);
    j.pausar();
    pasar(j, 1.71);
    expect(j.rescate).toBe(2);
    expect(j.marca).toBe(8);
    expect(j.servidas).toEqual([true, true, false]);
    pasar(j, 4.4);
    j.accion();
    pasar(j, 0.99);
    expect(j.fin).toBe(true);
    expect(j.marca).toBeUndefined();
    expect(j.sonidos.filter(s => s === 'caja')).toHaveLength(1);
  });
  it('la guía permite completar cada fase con un pulsador y sin límite de tiempo', () => {
    for (const reducido of [false, true])
      for (let n = 0; n < 9; n++) {
        const j = new Quesadillas(n, reducido, true);
        for (let k = 0; k < 12 && !j.completo; k++) {
          j.accion();
          pasar(j, 15, 12);
          expect(j.rescate).toBe(-1);
        }
        expect(j.completo).toBe(true);
        expect(j.hechos).toBe(3 * (1 + Math.floor(n / 3)));
      }
  });
  it('carga solo pasos enteros confirmados y deja el premio en el inventario', () => {
    for (const n of [null, undefined, NaN, Infinity, -3, 0, 5.7, 9, '8', {}]) expect(marcaHornada(n)).toBeUndefined();
    const cache = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      setItem: (k: string, v: string) => cache.set(k, v),
      getItem: (k: string) => cache.get(k) ?? null,
      removeItem: (k: string) => cache.delete(k),
    });
    try {
      const p = SaveManager.nueva();
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.quesadillas).toBeUndefined();
      for (let n = 1; n < 9; n++) {
        p.quesadillas = n;
        SaveManager.guardar(p);
        const j = new Quesadillas(SaveManager.cargar()?.quesadillas);
        expect([j.etapa, j.cuenta]).toEqual([Math.floor(n / 3), n % 3]);
      }
      p.quesadillas = 9;
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.quesadillas).toBeUndefined();
      expect(SaveManager.cargar()?.inventario).not.toContain(CAJA_DACIL);
      p.quesadillas = 7;
      p.inventario.push(CAJA_DACIL);
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.quesadillas).toBeUndefined();
      expect(SaveManager.cargar()?.inventario).toContain(CAJA_DACIL);
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it('mantiene el pomo y las tres flores bajo el dedo al cambiar la orientación', () => {
    for (const etapa of [0, 1, 2, 3]) {
      const v = cocina(etapa),
        j = etapa === 3 ? Quesadillas.paraCaja(false) : new Quesadillas(3 * etapa);
      try {
        for (const [w, h, x, y, an, al] of [
          [320, 568, 160, 262, 292, 339],
          [534, 301, 158, 148, 291, 264],
          [1024, 768, 512, 338, 960, 387],
        ]) {
          const m = { x, y, w: an, h: al };
          for (const ang of [-2.197, 0, 0.957, 2.38]) {
            j.giro = ang;
            v.presentar(j, w, h, m, ang, 0.137);
            const alto = [1.076, 0.398, 0.538, 0.767][etapa],
              r = etapa === 0 ? 0.794 : 0.709;
            for (let i = 0; i < 3; i++) {
              const u = posicionMolde(j.giro, i);
              const p = new T.Vector3(r * u.x, r * u.y, alto)
                .applyAxisAngle(new T.Vector3(1, 0, 0), -0.557)
                .project(v.camara);
              const px = (1 + p.x) * w * 0.5,
                py = (1 - p.y) * h * 0.5;
              expect(Math.abs(px - x)).toBeLessThan(an * 0.49);
              expect(Math.abs(py - y)).toBeLessThan(al * 0.49);
              const dedo = v.apuntar(px, py);
              expect(dedo.r).toBeCloseTo(r, 5);
              expect(diferencia(dedo.a - ang - i * SECTOR)).toBeCloseTo(0, 5);
            }
          }
        }
        v.escena.traverse(o => {
          if (o instanceof T.Mesh) {
            o.geometry.computeBoundingSphere();
            expect(Number.isFinite(o.geometry.boundingSphere?.radius)).toBe(true);
          }
        });
      } finally {
        v.cerrar();
      }
      expect(v.escena.children).toHaveLength(0);
    }
  });
  it('genera el giro, los avisos y la entrega sin recorte ni golpes al terminar', () => {
    const c = {
      sampleRate: 24000,
      createBuffer: (_: number, n: number) => {
        const a = new Float32Array(n);
        return { getChannelData: () => a };
      },
    } as unknown as AudioContext;
    for (const k of [
      'trinquete',
      'queso',
      'centrado',
      'golpe',
      'verter',
      'timbre',
      'prisa',
      'rescatar',
      'caja',
    ] as const) {
      const datos = muestraCocina(c, k).getChannelData(0);
      const pico = datos.reduce((v, s) => Math.max(v, Math.abs(s)), 0);
      expect(pico).toBeGreaterThan(0.013);
      expect(pico).toBeLessThan(0.449);
      expect(datos[0]).toBe(0);
      expect(Math.abs(datos[datos.length - 1])).toBeLessThan(0.002);
    }
  });
});
