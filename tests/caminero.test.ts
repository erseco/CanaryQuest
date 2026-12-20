import { describe, it, expect, vi } from 'vitest';
import * as T from 'three';
import { CAMINERO, PICOTEOS, marcaPicoteos } from '../src/sistemas/Picoteos';
import { Caminero } from '../src/sistemas/Caminero';
import { SaveManager } from '../src/sistemas/SaveManager';
import { mandos } from '../src/puerto/sabinar/carrera/mandos';
import { paisajeCaminero } from '../src/puerto/sabinar/carrera/maqueta';
import { maquina } from '../src/puerto/sabinar/carrera/reloj';
import { nota } from '../src/puerto/sabinar/carrera/sonido';

function pasar(j: Caminero, t: number, fps = 60) {
  for (let f = 0; f < Math.round(fps * t); f++) j.actualizar(1 / fps);
}

describe('A ras de hierba', () => {
  it('permite correr, detenerse, saltar y picotear una sola vez tras aterrizar', () => {
    const j = new Caminero();
    expect(j.aTiro).toBe(false);
    j.caminar(-1, 0);
    pasar(j, 0.65);
    j.soltar();
    pasar(j, 0.08);
    expect(j.aTiro).toBe(true);
    j.accion();
    j.accion();
    pasar(j, 0.16);
    const ave = { ...j.ave },
      presa = { ...j.presa };
    expect(j.altura).toBeGreaterThan(0.31);
    expect(j.marca).toBeUndefined();
    j.pausar();
    j.tocar(3, 3);
    j.accion();
    pasar(j, 1);
    expect(j.ave).toEqual(ave);
    expect(j.presa).toEqual(presa);
    j.pausar();
    pasar(j, 0.49);
    expect(j.marca).toBe(1);
    expect(j.celebrar).toBeGreaterThan(0);
    expect(j.ave.x + 0.404 * Math.cos(j.rumbo)).toBeCloseTo(presa.x, 5);
    expect(j.ave.z - 0.404 * Math.sin(j.rumbo)).toBeCloseTo(presa.z, 5);
    j.accion();
    pasar(j, 0.89);
    expect(j.sonidos).toEqual(['picoteo']);
    expect(j.escala).toBe(1);
    expect(j.libre).toBe(true);
  });
  it('hace salir al grillo cuando las pisadas cesan y permite acercarse por encima de las piedras', () => {
    const j = new Caminero(3);
    j.tocar(j.presa.x, j.presa.z, true);
    pasar(j, 1.3);
    expect(j.tropiezo).toBeGreaterThan(0.088);
    j.soltar();
    pasar(j, 0.19);
    expect(j.tropiezo).toBeGreaterThan(0.088);
    j.accion();
    pasar(j, 0.22);
    expect(j.altura).toBeGreaterThan(0.76);
    pasar(j, 0.33);
    expect(j.cerca).toBe(true);
    j.caminar(0, -1);
    pasar(j, 0.16);
    expect(j.oculto).toBe(true);
    j.accion();
    expect(j.salto).toBeUndefined();
    expect(j.rapidez).toBe(0);
    pasar(j, 0.73);
    expect(j.aTiro).toBe(true);
    expect(j.sonidos).toEqual(expect.arrayContaining(['huida', 'freno', 'grillo']));
    j.accion();
    pasar(j, 1.5);
    expect(j.marca).toBe(4);
  });
  it('anuncia la caída del saltamontes y respeta el movimiento reducido', () => {
    const j = new Caminero(6);
    pasar(j, 2.4);
    expect(j.aviso).toBeGreaterThan(0.3);
    const meta = { ...j.caida };
    pasar(j, 0.8);
    expect(j.elevacion).toBeGreaterThan(1.17);
    expect(j.asoma).toBe(false);
    pasar(j, 0.42);
    expect(j.elevacion).toBe(0);
    expect(j.presa).toEqual(meta);
    j.movimientoReducido(true);
    const quieta = { ...j.presa };
    pasar(j, 10);
    expect(j.presa).toEqual(quieta);
    expect(j.elevacion + j.aviso).toBe(0);
    j.accion();
    pasar(j, 0.1);
    expect(j.altura).toBeGreaterThan(0.7);
    expect(j.alas).toBe(0);
  });
  it('recorre cada prado con una pulsación por insecto desde cualquier huella', () => {
    for (const fps of [10, 30, 120])
      for (const reducir of [true, false])
        for (let n = 0; n < PICOTEOS; n++) {
          const j = new Caminero(n, reducir);
          j.cambiarGuia();
          const final = (j.prado + 1) * 3;
          for (let i = n; i < final; i++) {
            j.accion();
            pasar(j, 4, fps);
            expect(j.hechos).toBe(i + 1);
            expect(j.marca).toBe(i === 8 ? undefined : i + 1);
            expect(j.asistido).toBe(false);
          }
          expect(j.completo).toBe(true);
          expect(j.fin).toBe(final === PICOTEOS);
          expect(j.sonidos).toContain(j.fin ? 'premio' : 'canto');
        }
  });
  it('carga solo huellas válidas y las retira al ganar el juguete', () => {
    for (const n of [undefined, null, 0, -1, 1.3, 9, '8', Infinity]) expect(marcaPicoteos(n)).toBeUndefined();
    const cache = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      setItem: (k: string, v: string) => cache.set(k, v),
      getItem: (k: string) => cache.get(k) ?? null,
      removeItem: (k: string) => cache.delete(k),
    });
    try {
      const p = SaveManager.nueva();
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.picoteos).toBeUndefined();
      p.picoteos = 9;
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.picoteos).toBeUndefined();
      expect(SaveManager.cargar()?.inventario).not.toContain(CAMINERO);
      p.picoteos = 5;
      SaveManager.guardar(p);
      const j = new Caminero(SaveManager.cargar()?.picoteos);
      expect([j.prado, j.escala]).toEqual([1, 2]);
      p.inventario.push(CAMINERO);
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.picoteos).toBeUndefined();
      expect(SaveManager.cargar()?.inventario).toContain(CAMINERO);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('salta al soltar el arrastre sobre una roca y cancela el gesto si se pierde el dedo', () => {
    let j = new Caminero(3);
    const v = paisajeCaminero(j);
    const control = new AbortController();
    vi.stubGlobal('window', new EventTarget());
    const campo = { setPointerCapture: () => {}, hasPointerCapture: () => false } as unknown as HTMLElement;
    const evento = (x: number, y: number) =>
      ({ button: 0, clientX: x, clientY: y, pointerId: 73, preventDefault: () => {} }) as PointerEvent;
    const limpiar = () => j.soltar();
    try {
      v.presentar(j, 700, 460, { x: 350, y: 230, w: 700, h: 460 });
      const p = new T.Vector3(j.presa.x, 0.13, j.presa.z).project(v.camara);
      const fin = evento(350 * (1 + p.x), 230 * (1 - p.y));
      mandos(
        { open: true } as HTMLDialogElement,
        campo,
        control.signal,
        () => j,
        () => v,
        () => j.accion(),
        limpiar,
        limpiar,
        limpiar,
        limpiar,
      );
      const arrastrar = () => {
        campo.onpointerdown!(evento(311, 370));
        campo.onpointermove!(fin);
        pasar(j, 1.3);
        expect(j.tropiezo).toBeGreaterThan(0.088);
      };
      arrastrar();
      campo.onpointercancel!(fin);
      campo.onpointerup!(fin);
      expect(j.salto).toBeUndefined();
      expect(j.meta).toBeUndefined();
      j = new Caminero(3);
      arrastrar();
      campo.onpointerup!(fin);
      expect(j.salto?.acierto).toBe(false);
      pasar(j, 0.57);
      expect(j.aTiro).toBe(true);
      campo.onpointerdown!(evento(311, 370));
      campo.onpointerup!(fin);
      expect(j.salto?.acierto).toBe(true);
    } finally {
      control.abort();
      v.cerrar();
      vi.unstubAllGlobals();
    }
  });
  it('hace coincidir dedo e insecto en los dos sentidos del móvil incluso en vuelo', () => {
    const j = new Caminero(6),
      v = paisajeCaminero(j);
    pasar(j, 3.184);
    try {
      for (const [w, h] of [
        [320, 645],
        [844, 390],
      ]) {
        const m = { x: w * 0.47, y: h * 0.51, w: w * 0.81, h: h * 0.67 };
        v.presentar(j, w, h, m);
        const p = new T.Vector3(j.presa.x, 0.13 + j.elevacion, j.presa.z).project(v.camara);
        expect(v.apuntar(j, w * (1 + p.x) * 0.5 + 21, h * (1 - p.y) * 0.5).cerca).toBe(true);
        const q = new T.Vector3(j.ave.x, 0, j.ave.z).project(v.camara);
        const r = v.apuntar(j, w * (1 + q.x) * 0.5, h * (1 - q.y) * 0.5);
        expect(r.x).toBeCloseTo(j.ave.x, 5);
        expect(r.z).toBeCloseTo(j.ave.z, 5);
      }
    } finally {
      v.cerrar();
    }
  });
  it('mantiene la llave en cuadro al saltar de espaldas', () => {
    const v = maquina();
    try {
      const ave = v.escena.getObjectByName('El bisbita caminero')!;
      for (let i = 0; i < 24; i++) {
        v.posar(1200, 800, { x: 601, y: 402, w: 1150, h: 650 }, 0.525, (i * Math.PI) / 12, true, false, 2.415);
        v.escena.updateMatrixWorld(true);
        const box = new T.Box3().setFromObject(ave, true);
        const q = new T.Vector3(box.min.x, box.max.y, box.min.z).project(v.camara);
        expect(400 * (1 - q.y)).toBeGreaterThan(77);
      }
    } finally {
      v.cerrar();
    }
  });
  it('genera pasos, brincos y un canto final con muestras finitas y de amplitud moderada', () => {
    const contexto = {
      sampleRate: 24000,
      createBuffer: (_: number, n: number) => {
        const muestras = new Float32Array(n);
        return { getChannelData: () => muestras };
      },
    } as unknown as AudioContext;
    for (const s of ['patas', 'salto', 'grillo', 'canto', 'premio'] as const) {
      const a = nota(contexto, s).getChannelData(0);
      const pico = a.reduce((n, x) => Math.max(n, Math.abs(x)), 0);
      expect(pico).toBeGreaterThan(0.01);
      expect(pico).toBeLessThan(0.45);
    }
  });
});
