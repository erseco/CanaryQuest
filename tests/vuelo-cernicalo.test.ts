import { describe, it, expect, vi } from 'vitest';
import * as T from 'three';
import { VueloCernicalo, RUMBOS, margenAire, PROFUNDIDAD } from '../src/sistemas/VueloCernicalo';
import { VELETA, marcaCernicalo, VISTAS_GOLFO } from '../src/sistemas/PlumaDelGolfo';
import { SaveManager } from '../src/sistemas/SaveManager';
import { dirigirAve } from '../src/puerto/pena/vuelo/mandos';
import { bajar } from '../src/puerto/pena/vuelo/escena';
import { ojo, mundo, indicar } from '../src/puerto/pena/vuelo/camara';
import { muestraVuelo } from '../src/puerto/pena/vuelo/sonido';
import { veleta } from '../src/puerto/pena/vuelo/veleta';
import { HOTEL, MACETA } from '../src/puerto/pena/litoral';

function avanzar(j: VueloCernicalo, segundos: number, fps = 60) {
  for (let f = 0; f < Math.round(fps * segundos); f++) j.actualizar(1 / fps);
}

describe('El ojo del cernícalo', () => {
  it('permite frenar a voluntad, no avanza durante la pausa y conserva el último avistamiento', () => {
    const j = new VueloCernicalo(1);
    const a = j.s;
    j.dirigir(1, 1);
    avanzar(j, 1.3);
    expect(j.vs).toBeGreaterThan(2);
    expect(j.x).toBeGreaterThan(RUMBOS[0].x);
    j.accion();
    expect(j.fase).toBe('cernido');
    avanzar(j, 1);
    expect(j.freno).toBeGreaterThan(0.97);
    expect(Math.abs(j.vs)).toBeLessThan(0.36);
    j.pausar();
    const p = [j.s, j.x, j.t, j.fijacion];
    j.repetir();
    j.accion();
    j.dirigir(-1, -1);
    j.tocar(j.meta.x, j.meta.s);
    avanzar(j, 10);
    expect([j.s, j.x, j.t, j.fijacion]).toEqual(p);
    j.pausar();
    j.repetir();
    expect(j.s).toBe(a);
    expect(j.vistos).toBe(1);
    expect(j.fase).toBe('salida');
  });
  it('al abrir y cerrar la cola conserva la flecha pulsada o el arrastre y respeta su cancelación', () => {
    const j = new VueloCernicalo();
    const control = new AbortController();
    const teclado = new EventTarget();
    vi.stubGlobal('window', teclado);
    try {
      let captura: number | undefined;
      const campo = {
        setPointerCapture: (id: number) => {
          captura = id;
        },
        hasPointerCapture: (id: number) => captura === id,
        releasePointerCapture: () => {
          captura = undefined;
        },
      } as unknown as HTMLElement;
      const mandos = dirigirAve({ open: true } as HTMLDialogElement, campo, control.signal, j, {
        accion: () => mandos.maniobrar(),
        salir: vi.fn(),
        ayuda: vi.fn(),
        pausa: vi.fn(),
        repetir: vi.fn(),
        destino: () => j.meta,
      });
      const tecla = (code: string, tipo = 'keydown') =>
        teclado.dispatchEvent(Object.assign(new Event(tipo), { code }));
      tecla('ArrowLeft');
      avanzar(j, 0.1);
      tecla('KeyE');
      avanzar(j, 0.42);
      expect(j.fase).toBe('cernido');
      expect(j.vx).toBeLessThan(-2);
      tecla('KeyE');
      avanzar(j, 0.19);
      expect(j.vx).toBeLessThan(-3);
      tecla('ArrowLeft', 'keyup');
      avanzar(j, 1);
      expect(Math.abs(j.vx)).toBeLessThan(0.34);
      j.repetir();

      const dedo = (clientX: number, clientY: number) =>
        ({ pointerId: 8, button: 0, clientX, clientY, preventDefault: vi.fn() }) as unknown as PointerEvent;
      campo.onpointerdown!(dedo(100, 100));
      campo.onpointermove!(dedo(100, 32));
      avanzar(j, 1);
      mandos.maniobrar();
      expect(captura).toBe(8);
      avanzar(j, 0.36);
      expect(j.vs).toBeGreaterThan(2);
      campo.onpointermove!(dedo(44, 100));
      avanzar(j, 0.45);
      expect(j.vx).toBeLessThan(-2);
      campo.onpointercancel!(dedo(44, 100));
      expect(captura).toBeUndefined();
      avanzar(j, 0.9);
      expect(Math.abs(j.vx)).toBeLessThan(0.45);
    } finally {
      control.abort();
      vi.unstubAllGlobals();
    }
  });
  it('deja completar el descenso con flechas compensando el viento y recuperarse tras rebasar la meta', () => {
    expect(RUMBOS).toHaveLength(VISTAS_GOLFO);
    for (const fps of [10, 30, 60, 144]) {
      const j = new VueloCernicalo();
      for (let i = 0; i < 4; i++) {
        j.accion();
        j.dirigir(0, 1);
        avanzar(j, 5, fps);
        expect(j.s).toBeGreaterThan(j.meta.s);
        expect(j.vista).toBe(false);
        for (let f = 0; f < fps * 18 && !j.vista; f++) {
          if (f % Math.ceil(fps * 0.209) === 0) {
            const x = j.meta.x - j.x,
              s = j.meta.s - j.s;
            j.dirigir(Math.abs(x) > 0.55 ? Math.sign(x) : 0, Math.abs(s) > 0.521 ? Math.sign(s) : 0);
          }
          j.actualizar(1 / fps);
        }
        expect(j.vista).toBe(true);
        expect(j.vistos).toBe(i + 1);
      }
      expect(j.fin).toBe(true);
      j.volarLibre();
      j.dirigir(1, -1);
      avanzar(j, 47, fps);
      expect(j.s).toBeCloseTo(0);
      expect(Math.abs(j.x)).toBeLessThanOrEqual(margenAire(j.s));
      j.accion();
      j.dirigir(0, 1);
      avanzar(j, 21, fps);
      expect(j.s).toBe(PROFUNDIDAD);
      expect(j.sonidos.filter(s => s === 'premio')).toHaveLength(1);
    }
  });
  it('exige cernirse, admite volver al centro y permite observar con un solo pulsador', () => {
    const j = new VueloCernicalo(2);
    j.tocar(j.meta.x, j.meta.s);
    avanzar(j, 5.891);
    expect(j.mirando).toBe(true);
    expect(j.avance).toBeGreaterThan(0);
    j.dirigir(1, 0);
    avanzar(j, 3.8);
    expect(j.vista).toBe(false);
    expect(j.avance).toBe(0);
    j.ayudar();
    j.accion();
    avanzar(j, 10);
    expect(j.mirando).toBe(true);
    expect(j.vistos).toBe(2);
    j.accion();
    expect(j.vistos).toBe(3);
    j.accion();
    j.reducir(true);
    j.accion();
    expect(j.fin).toBe(true);
    for (let n = 0; n < 4; n++) {
      const guiado = new VueloCernicalo(n, true);
      for (let i = n; i < 4; i++) {
        guiado.accion();
        expect(guiado.mirando).toBe(true);
        guiado.accion();
        expect(guiado.vista).toBe(true);
      }
      expect(guiado.fin).toBe(true);
    }
  });
  it('vuelve a las fincas, al mar o al hotel y conserva la veleta al recargar', () => {
    for (const n of [null, undefined, NaN, Infinity, -3, 0, 1.7, 4, '2', {}])
      expect(marcaCernicalo(n)).toBeUndefined();
    const cache = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      setItem: (k: string, v: string) => cache.set(k, v),
      getItem: (k: string) => cache.get(k) ?? null,
      removeItem: (k: string) => cache.delete(k),
    });
    try {
      const p = SaveManager.nueva();
      for (let n = 1; n < 4; n++) {
        p.cernicalo = n;
        SaveManager.guardar(p);
        const j = new VueloCernicalo(SaveManager.cargar()?.cernicalo);
        expect(j.vistos).toBe(n);
        expect(j.s).toBe(RUMBOS[n - 1].s);
      }
      p.cernicalo = 4;
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.cernicalo).toBeUndefined();
      expect(SaveManager.cargar()?.inventario).not.toContain(VELETA);
      p.cernicalo = 1;
      p.inventario.push(VELETA);
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.cernicalo).toBeUndefined();
      expect(SaveManager.cargar()?.inventario).toContain(VELETA);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('toca el objetivo que se dibuja y deja la flecha dentro del marco tras girar el teléfono', () => {
    for (const [w, h, x, y, an, al] of [
      [320, 568, 160, 242, 306, 330],
      [534, 301, 172, 148, 315, 285],
      [1280, 720, 640, 309, 1251, 434],
    ]) {
      const m = { x, y, w: an, h: al };
      const v = ojo(),
        j = new VueloCernicalo();
      while (!j.fin) {
        j.accion();
        avanzar(j, 0.95);
        for (let n = 0; n < 40 && !j.vista; n++) {
          v.colocar(j, w, h, m);
          const p = v.proyectar(j.meta, -0.614),
            q = indicar(p, m);
          expect(Math.abs(q.x - m.x)).toBeLessThan(an * 0.5);
          expect(Math.abs(q.y - m.y)).toBeLessThan(al * 0.5);
          const d = v.tocar(j, q.x, q.y);
          if (!q.mostrar) expect(d).toBe(j.meta);
          j.tocar(d.x, d.s);
          avanzar(j, 0.648, 30);
        }
        expect(j.vista).toBe(true);
      }
    }
  });
  it('sitúa las dos últimas observaciones sobre el hotel y los charcos y devuelve el cielo a su sitio', () => {
    for (const [i, p] of [HOTEL, MACETA].entries()) {
      const q = mundo(RUMBOS[i + 2]);
      expect(Math.hypot(q.x - p.x, q.z - p.z)).toBeLessThan(0.25);
    }
    const escena = new T.Scene(),
      fondo = new T.Group();
    fondo.position.set(1, 2, -3);
    const previo = fondo.position.clone(),
      g = new T.BoxGeometry();
    const casa = new T.Mesh(g, new T.MeshBasicMaterial());
    const liberar = vi.fn();
    g.addEventListener('dispose', liberar);
    escena.add(fondo, casa);
    const v = bajar({ escena, fondo, actualizar: () => {} });
    const j = new VueloCernicalo();
    v.presentar(j, 320, 568, { x: 160, y: 242, w: 304, h: 331 }, 0.01);
    expect(fondo.position.equals(previo)).toBe(false);
    v.cerrar();
    expect(escena.children).toEqual([fondo, casa]);
    expect(fondo.position.equals(previo)).toBe(true);
    expect(liberar).not.toHaveBeenCalled();
    g.dispose();
    casa.material.dispose();
  });
  it('mantiene la veleta y las alas en la zona libre de texto al girar e inclinar el modelo', () => {
    const v = veleta();
    for (const [w, h, x, y, an, al] of [
      [320, 568, 160, 242, 306, 330],
      [534, 301, 172, 148, 315, 285],
    ]) {
      const m = { x, y, w: an, h: al };
      for (const i of [0, 1, 2])
        for (const ang of [-0.59, 0.281, 0.791]) {
          v.centrar();
          v.girar(-1.358, ang);
          v.presentar(0.68, i, true, w, h, m);
          const caja = new T.Box3().setFromObject(v.escena, true);
          for (const extremo of [caja.min, caja.max]) {
            extremo.project(v.camara);
            expect(Math.abs(((extremo.x + 1) * w) / 2 - x)).toBeLessThan(an * 0.493);
            expect(Math.abs(((1 - extremo.y) * h) / 2 - y)).toBeLessThan(al * 0.493);
          }
        }
    }
    v.cerrar();
    expect(v.escena.children).toHaveLength(0);
  });
  it('distingue la frenada y las tres notas sin recortes al reproducirlas', () => {
    const c = {
      sampleRate: 24000,
      createBuffer: (_: number, n: number) => {
        const a = new Float32Array(n);
        return { getChannelData: () => a };
      },
    } as unknown as AudioContext;
    for (const k of ['salto', 'freno', 'centro', 'primera', 'segunda', 'hallazgo', 'premio'] as const) {
      const datos = muestraVuelo(c, k).getChannelData(0);
      const pico = datos.reduce((v, s) => Math.max(v, Math.abs(s)), 0);
      expect(pico).toBeGreaterThan(0.023);
      expect(pico).toBeLessThan(0.33);
      expect(datos[0]).toBeCloseTo(0);
      expect(Math.abs(datos[datos.length - 1])).toBeLessThan(0.001);
    }
  });
});
