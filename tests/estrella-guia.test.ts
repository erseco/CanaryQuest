import { describe, it, expect, vi } from 'vitest';
import * as T from 'three';
import { EstrellaGuia, centroDelAro, salidaDeLuz } from '../src/sistemas/EstrellaGuia';
import { REFLEJOS, VISOR, marcaReflejos } from '../src/sistemas/Reflejos';
import { SaveManager } from '../src/sistemas/SaveManager';
import { pupitre, marcoDetector } from '../src/puerto/gtc/pupitre/maqueta';
import { cristal } from '../src/puerto/gtc/pupitre/sonido';

function pasar(j: EstrellaGuia, t: number, fps = 60) {
  for (let i = 0; i < Math.round(fps * t); i++) j.actualizar(1 / fps);
}

describe('Una sola estrella', () => {
  it('un reflejo suelto no se fija sin tocar la mesa aunque el aro se mueva', () => {
    for (let n = 0; n < REFLEJOS; n++) {
      const j = new EstrellaGuia(n);
      const origen = salidaDeLuz(j.turno, j.pieza);
      j.accion();
      expect(j.pista).toBeGreaterThan(0);
      pasar(j, 14, 24);
      expect(j.hechos).toBe(n);
      expect(j.punto).toEqual(origen);
      expect(j.pista).toBe(0);
      expect(j.sonidos).toEqual(['aviso']);
    }
  });
  it('se puede sujetar el reflejo a mano o fijarlo con E al entrar, una sola vez', () => {
    for (const accion of [true, false]) {
      const j = new EstrellaGuia();
      j.tocar(0, 0);
      pasar(j, 0.77);
      expect(j.cerca).toBe(true);
      expect(j.enfoque).toBeGreaterThan(0);
      expect(j.enfoque).toBeLessThan(1);
      expect(j.marca).toBeUndefined();
      if (accion) j.accion();
      else pasar(j, 0.57);
      expect(j.marca).toBe(1);
      expect(j.fijando).toBeGreaterThan(0);
      j.accion();
      j.cambiarGuia();
      pasar(j, 1);
      expect(j.guia).toBe(false);
      expect(j.pieza).toBe(1);
      expect(j.sonidos).toEqual(['dentro', 'primero']);
      expect(j.punto).toEqual(salidaDeLuz(0, 1));
    }
  });
  it('la pausa congela la posición, el recorrido del aro y el instante de captura', () => {
    const j = new EstrellaGuia(7);
    j.inclinar(1, 1);
    pasar(j, 0.207);
    j.pausar();
    const antes = JSON.stringify(j);
    j.accion();
    j.tocar(0, 0);
    j.inclinar(0, 1);
    j.cambiarGuia();
    pasar(j, 1.63);
    expect(JSON.stringify(j)).toBe(antes);
    j.pausar();
    j.cambiarGuia();
    j.accion();
    pasar(j, 2);
    expect(j.cerca).toBe(true);
    j.accion();
    j.pausar();
    const fin = j.fijando;
    pasar(j, 1.4);
    expect(j.fijando).toBe(fin);
    expect(j.hechos).toBe(8);
    j.pausar();
    pasar(j, 1.2);
    expect(j.pieza).toBe(2);
  });
  it('admite diagonales, arrastres y toques separados incluso en la última trayectoria', () => {
    for (const fps of [15, 30, 60, 120])
      for (const modo of ['teclado', 'tocar', 'arrastrar']) {
        for (let n = 0; n < REFLEJOS; n++) {
          const j = new EstrellaGuia(n);
          pasar(j, 0.727 * n, fps);
          for (let i = 0; i < fps * 11 && j.hechos === n; i++) {
            const { x, y } = j.aro;
            if (modo === 'teclado') {
              const paso = (d: number) => (Math.abs(d) < 0.059 ? 0 : Math.sign(d));
              j.inclinar(paso(x - j.punto.x), paso(y - j.punto.y));
            } else if (modo === 'arrastrar' || i % fps === 0) j.tocar(x + 0.052 * Math.cos(i), y + 0.052 * Math.sin(i));
            j.actualizar(1 / fps);
          }
          expect(j.hechos).toBe(n + 1);
          expect(j.fin).toBe(n === REFLEJOS - 1);
          expect(j.marca).toBe(j.fin ? undefined : n + 1);
        }
      }
  });
  it('la guía deja quieto el aro y espera a que se confirme cada ajuste', () => {
    for (const reducido of [true, false]) {
      const j = new EstrellaGuia(6, reducido, true);
      for (let i = 0; i < 3; i++) {
        j.accion();
        pasar(j, 3);
        expect(j.hechos).toBe(i + 6);
        expect(j.punto).toEqual(centroDelAro(2, 0));
        j.accion();
        expect(j.fijando > 0).toBe(!reducido);
        pasar(j, 1.883);
      }
      expect(j.fin).toBe(true);
      expect(j.revelar).toBe(1);
      expect(j.sonidos.filter(x => x === 'cielo')).toHaveLength(1);
    }
  });
  it('no atraviesa el borde del visor ni propaga entradas no finitas', () => {
    const j = new EstrellaGuia(3);
    j.tocar(Number.NaN, 1);
    j.inclinar(1, Infinity);
    j.actualizar(Infinity);
    expect(j.punto).toEqual(salidaDeLuz(1, 0));
    j.tocar(5, 9);
    pasar(j, 2);
    expect(Math.hypot(j.punto.x, j.punto.y)).toBeCloseTo(0.958, 4);
    j.inclinar(1, 1);
    pasar(j, 2);
    expect(Math.hypot(j.punto.x, j.punto.y)).toBeLessThanOrEqual(0.959);
    j.movimientoReducido(true);
    const q = { ...j.aro };
    pasar(j, 2);
    expect(j.aro).toEqual(q);
  });
  it('guarda el último reflejo antes de mostrar la imagen y lo retira al ganar el visor', () => {
    for (const a of [-1, 0, 9, 10, 5.6, '8', true, Infinity, NaN, null, undefined])
      expect(marcaReflejos(a)).toBeUndefined();
    const cache = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      setItem: (k: string, v: string) => cache.set(k, v),
      getItem: (k: string) => cache.get(k) ?? null,
      removeItem: (k: string) => cache.delete(k),
    });
    try {
      const p = SaveManager.nueva();
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.reflejos).toBeUndefined();
      p.reflejos = 9;
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.reflejos).toBeUndefined();
      expect(SaveManager.cargar()?.inventario).not.toContain(VISOR);
      for (let n = 1; n < 9; n++) {
        p.reflejos = n;
        SaveManager.guardar(p);
        const j = new EstrellaGuia(SaveManager.cargar()?.reflejos);
        expect([j.turno, j.pieza]).toEqual([Math.floor(n / 3), n % 3]);
      }
      p.inventario.push(VISOR);
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.reflejos).toBeUndefined();
      expect(SaveManager.cargar()?.inventario).toContain(VISOR);
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it('mantiene los reflejos en el cristal al cambiar de tamaño y al girar los tres volúmenes', () => {
    for (let n = 0; n < 3; n++) {
      const v = pupitre(n),
        j = new EstrellaGuia(n * 3);
      try {
        for (const [w, h] of [
          [320, 568],
          [568, 320],
          [854, 400],
          [1120, 731],
          [412, 915],
        ]) {
          const m = { x: 0.474 * w, y: h * 0.422, w: 0.91 * w, h: 0.627 * h };
          const { k, x, y, px, py, escala } = marcoDetector(m, 0);
          expect(px + k * (x - escala * 1.08)).toBeGreaterThan(m.x - 0.5 * m.w);
          expect(py - k * (y + escala)).toBeGreaterThan(m.y - 0.5 * m.h);
          expect(px + 1.28 * k).toBeLessThan(m.x + 0.5 * m.w);
          expect(py + 1.28 * k).toBeLessThan(m.y + 0.5 * m.h);
          v.presentar(j, w, h, m);
          const p = new T.Vector3(j.punto.x, j.punto.y, 0.231).project(v.camara);
          const q = v.apuntar((1 + p.x) * w * 0.5, (1 - p.y) * h * 0.5);
          expect(q.x).toBeCloseTo(j.punto.x, 6);
          expect(q.y).toBeCloseTo(j.punto.y, 6);
          const cielo = EstrellaGuia.paraVisor(n, false);
          v.presentar(cielo, w, h, m, 1.16, 0.781);
          v.escena.traverseVisible(o => {
            if (o instanceof T.InstancedMesh) expect(o.count).toBeLessThanOrEqual(o.instanceMatrix.count);
          });
          expect(v.apuntar(m.x, m.y).x).toBeCloseTo(0, 7);
        }
      } finally {
        v.cerrar();
      }
      expect(v.escena.children).toHaveLength(0);
    }
  });
  it('genera avisos y acordes con principio y final suaves', () => {
    const contexto = {
      sampleRate: 24000,
      createBuffer: (_: number, n: number) => {
        const muestras = new Float32Array(n);
        return { getChannelData: () => muestras };
      },
    } as unknown as AudioContext;
    for (const s of ['giro', 'dentro', 'fuera', 'aviso', 'primero', 'segundo', 'tercero', 'cielo'] as const) {
      const samples = cristal(contexto, s).getChannelData(0);
      const pico = samples.reduce((n, x) => Math.max(n, Math.abs(x)), 0);
      expect(pico).toBeGreaterThan(0.01);
      expect(pico).toBeLessThan(0.42);
      expect(samples[0]).toBe(0);
      expect(Math.abs(samples[samples.length - 1])).toBeLessThan(0.002);
    }
  });
});
