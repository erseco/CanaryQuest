import { describe, it, expect, vi } from 'vitest';
import * as T from 'three';
import { Merienda, CALLES } from '../src/sistemas/Merienda';
import { marcaMerienda, PARDELA_PAPEL } from '../src/sistemas/PapelDeRegalo';
import { CAJA_DACIL } from '../src/sistemas/FloresDeDacil';
import { SaveManager } from '../src/sistemas/SaveManager';
import { equilibrar } from '../src/puerto/merienda/mandos';
import { posicionReparto } from '../src/puerto/merienda/camino';
import { escenaMerienda } from '../src/puerto/merienda/escena';
import { muestraMerienda } from '../src/puerto/merienda/sonido';
import { transitable, alturaPaseo } from '../src/puerto/paseo';

function avanzar(j: Merienda, t: number, fps = 60) {
  for (let f = 0; f < Math.round(fps * t); f++) j.actualizar(1 / fps);
}

describe('La merienda del muelle de Las Puntas', () => {
  it('detiene el paso al tocar un tope y da tiempo a recoger la caja sin perder el tramo', () => {
    const j = new Merienda();
    j.accion();
    avanzar(j, 6);
    expect(j.parada).toBe(true);
    const p = j.distancia;
    expect(j.corregir).toBe(-1);
    avanzar(j, 20);
    expect(j.distancia).toBeCloseTo(p, 4);
    expect(j.hechos).toBe(0);
    j.apoyar(-1);
    avanzar(j, 0.36);
    j.apoyar(0);
    avanzar(j, 0.41);
    expect(j.distancia).toBeGreaterThan(p);
    expect(j.sonidos).toContain('borde');
    expect(j.sonidos).toContain('centro');
    j.pausar();
    const parada = [j.distancia, j.caja, j.inclinacion, j.reloj];
    j.accion();
    j.apoyar(-1);
    j.repetir();
    j.alternar();
    avanzar(j, 41);
    expect([j.distancia, j.caja, j.inclinacion, j.reloj]).toEqual(parada);
    j.pausar();
    j.repetir();
    expect(j.fase).toBe('listo');
    expect(j.distancia).toBe(0);
  });
  it('permite tres tramos seguidos con toques breves y cambios de viento a distintas frecuencias', () => {
    for (const fps of [10, 20, 60, 144]) {
      const j = new Merienda();
      for (let n = 0; n < 3; n++) {
        j.accion();
        expect(j.tramo).toBe(n);
        for (let f = 0; f < fps * 26 && !j.enMeta; f++) {
          if (j.corregir && f % Math.ceil(fps * 0.24) === 0) {
            j.apoyar(j.corregir);
            j.apoyar(0);
          }
          j.actualizar(1 / fps);
        }
        expect(j.enMeta).toBe(true);
        expect(j.hechos).toBe(n + 1);
        expect(j.avance).toBeCloseTo(1);
      }
      expect(j.fin).toBe(true);
      j.apoyar(1);
      j.accion();
      avanzar(j, 2);
      expect(j.sonidos.filter(s => s === 'regalo')).toHaveLength(1);
      j.repetir();
      expect(j.hechos).toBe(0);
      expect(j.fin).toBe(false);
    }
  });
  it('aplica la preferencia de movimiento en los descansos, incluso durante la pausa', () => {
    for (const pausa of [false, true]) {
      const j = new Merienda();
      j.accion();
      for (let i = 0; i < 80 && !j.enMeta; i++) {
        j.apoyar(j.corregir);
        avanzar(j, 0.18);
      }
      expect(j.hechos).toBe(1);
      if (pausa) j.pausar();
      j.reducir(true);
      expect(j.pausa).toBe(pausa);
      expect(j.enMeta).toBe(true);
      if (pausa) j.pausar();
      j.accion();
      avanzar(j, 20);
      expect(j.guia).toBe(true);
      expect(j.tramo).toBe(1);
      expect(j.avance).toBe(0);
      j.apoyar(j.corregir);
      expect(j.turno).toBe(2);
    }
  });
  it('entrega el mando al segundo pulgar y permite levantar cualquiera de los dos primero', () => {
    const j = new Merienda();
    const captura = new Set<number>();
    const campo = {
      append: vi.fn(),
      hasPointerCapture: (id: number) => captura.has(id),
      setPointerCapture: (id: number) => captura.add(id),
      releasePointerCapture: (id: number) => captura.delete(id),
      getBoundingClientRect: () => ({ left: 0, width: 400 }),
    } as unknown as HTMLElement;
    vi.stubGlobal('window', { addEventListener: vi.fn() });
    vi.stubGlobal('document', { createElement: () => ({ setAttribute: vi.fn() }) });
    try {
      const nada = vi.fn();
      const { soltar } = equilibrar({ open: true } as HTMLDialogElement, campo, new AbortController().signal, j, {
        accion: nada,
        guia: nada,
        repetir: nada,
        salir: nada,
        pausa: nada,
        actualizar: nada,
      });
      const dedo = (pointerId: number, clientX: number) =>
        ({ pointerId, clientX, button: 0, preventDefault: nada }) as unknown as PointerEvent;
      const izq = dedo(1, 40),
        der = dedo(2, 360);
      campo.onpointerdown!(izq);
      avanzar(j, 1.25);
      expect(j.parada).toBe(true);
      const desde = j.distancia;
      campo.onpointerdown!(der);
      avanzar(j, 2 / 60);
      campo.onpointerup!(izq);
      campo.onlostpointercapture!(izq);
      expect(j.ladoActivo).toBe(1);
      avanzar(j, 0.52);
      expect(j.distancia).toBeGreaterThan(desde);
      expect(j.parada).toBe(false);
      campo.onpointerdown!(izq);
      expect(j.ladoActivo).toBe(-1);
      campo.onpointercancel!(izq);
      expect(j.ladoActivo).toBe(1);
      soltar();
      expect(captura.size).toBe(0);
      expect(j.ladoActivo).toBe(0);
      j.repetir();
      j.alternar();
      campo.onpointerdown!(izq);
      const antes = j.avance;
      campo.onpointerdown!(der);
      campo.onpointermove!(der);
      campo.onpointerup!(izq);
      expect(j.avance).toBe(antes);
      expect(antes).toBeGreaterThan(0);
      expect(captura.size).toBe(0);
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it('ofrece una sujeción por tramo y respeta el lado que se sigue manteniendo al soltar la caja', () => {
    const j = new Merienda(1);
    j.apoyar(1);
    avanzar(j, 0.26);
    j.accion();
    avanzar(j, 1.48);
    expect(Math.abs(j.caja)).toBeLessThan(0.038);
    expect(j.parada).toBe(false);
    expect(j.ladoActivo).toBe(1);
    j.accion();
    avanzar(j, 0.92);
    expect(j.resguardo).toBe(0);
    expect(j.caja).toBeGreaterThan(0.27);
    expect(j.sonidos.filter(s => s === 'sostener')).toHaveLength(1);
    j.soltar();
    expect(j.ladoActivo).toBe(0);
  });
  it('permite cambiar a pasos con el tramo empezado y completarlo con una sola tecla', () => {
    const j = new Merienda();
    j.accion();
    avanzar(j, 0.81);
    const antes = j.avance;
    j.reducir(true);
    expect(j.guia).toBe(true);
    j.apoyar(-j.corregir);
    avanzar(j, 3);
    expect(j.avance).toBe(antes);
    j.apoyar(j.corregir);
    expect(j.avance).toBeGreaterThan(antes);
    for (let i = 0; i < 19 && !j.fin; i++) j.accion();
    expect(j.fin).toBe(true);
    const r = new Merienda(0, true);
    const n = CALLES.reduce((s, c) => s + c.cambios, 0);
    for (let k = 0; k < n; k++) {
      if (!r.andando) r.accion();
      r.apoyar(r.corregir);
      r.actualizar(0.05);
    }
    expect(r.fin).toBe(true);
    expect(r.reloj).toBe(0);
  });
  it('conserva ambos descansos con las quesadillas y elimina las marcas inválidas o ya cobradas', () => {
    for (const v of ['1', NaN, 0, 3, -1, 1.6, null, true]) expect(marcaMerienda(v)).toBeUndefined();
    const cache = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      setItem: (k: string, v: string) => cache.set(k, v),
      getItem: (k: string) => cache.get(k) ?? null,
      removeItem: (k: string) => cache.delete(k),
    });
    try {
      const p = SaveManager.nueva();
      p.merienda = 1;
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.merienda).toBeUndefined();
      p.inventario.push(CAJA_DACIL);
      for (const n of [1, 2]) {
        p.merienda = n;
        SaveManager.guardar(p);
        const j = new Merienda(SaveManager.cargar()?.merienda);
        expect(j.tramo).toBe(n);
        expect(j.distancia).toBe(0);
        expect(j.caja).toBe(0);
        expect(j.fase).toBe('listo');
      }
      p.inventario.push(PARDELA_PAPEL);
      SaveManager.guardar(p);
      const cargada = SaveManager.cargar();
      expect(cargada?.merienda).toBeUndefined();
      expect(cargada?.inventario).toEqual(expect.arrayContaining([CAJA_DACIL, PARDELA_PAPEL]));
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it('enlaza las curvas hasta los peldaños por los suelos del paseo, con sitio para Chispa y la bandeja', () => {
    let previo: { x: number; z: number } | undefined;
    for (const [tramo, { largo }] of CALLES.entries())
      for (let i = 0; i <= 200; i++) {
        const { x, z, rumbo: a } = posicionReparto({ tramo, distancia: (largo * i) / 200 });
        if (previo && i === 0) expect(Math.hypot(x - previo.x, z - previo.z)).toBeLessThan(0.0001);
        for (const [u, v] of [
          [0, 0],
          [-0.799, -0.328],
          [0.7, -0.328],
          [-0.664, 0.494],
          [0.664, 0.494],
          [-0.687, 0.743],
          [0.687, 0.743],
          [-0.687, 0.27],
          [0.687, 0.27],
        ]) {
          const px = x + u * Math.cos(a) + v * Math.sin(a),
            pz = z - u * Math.sin(a) + v * Math.cos(a);
          expect(transitable(px, pz, 'frontera')).toBe(true);
          expect(alturaPaseo(px, pz, 'frontera')).toBeCloseTo(0.4, 4);
        }
        previo = { x, z };
      }
    expect(Math.hypot(previo!.x - 80.4, previo!.z - 12.65)).toBeLessThan(0.31);
  });
  it('mantiene la derecha en el sentido de la pantalla en cada curva y devuelve el escenario al cerrar', () => {
    const escena = new T.Scene(),
      via = new T.Group(),
      perro = new T.Group();
    const gato = new T.Group();
    escena.add(via, perro, gato);
    perro.visible = false;
    const volver = vi.fn();
    const d = escenaMerienda({
      escena,
      viajero: via,
      perro,
      gato,
      can: 'sol',
      ropa: { camisa: 'mar', sombrero: true, gafas: true },
      animar: vi.fn(),
      volver,
    });
    expect(via.visible).toBe(false);
    expect(gato.visible).toBe(false);
    const liberar = vi.fn();
    const m = d.mesa.caja.children[0] as T.Mesh;
    m.geometry.addEventListener('dispose', liberar);
    for (let i = 0; i < 3; i++) {
      const j = new Merienda(i);
      j.accion();
      avanzar(j, 0.23);
      let antes = -1;
      for (const x of [-1, 0, 1]) {
        j.caja = x;
        d.presentar(j, 320, 568, { x: 160, y: 242, w: 306, h: 330 }, 1 / 60);
        expect(d.gato!.position.distanceTo(d.perro!.position)).toBeGreaterThan(1.4);
        const p = d.mesa.caja.getWorldPosition(new T.Vector3()).project(d.camara);
        expect(p.x).toBeGreaterThan(antes);
        expect(p.x).toBeLessThan(0.86);
        antes = p.x;
      }
    }
    d.cerrar();
    expect(escena.children).toEqual([via, perro, gato]);
    expect(gato.visible).toBe(true);
    expect(via.visible).toBe(true);
    expect(perro.visible).toBe(false);
    expect(liberar).toHaveBeenCalledTimes(1);
    expect(volver).toHaveBeenCalledTimes(1);
  });
  it('suaviza los extremos del sonido de los topes, el papel y la llegada', () => {
    const c = {
      sampleRate: 24000,
      createBuffer: (_: number, n: number) => {
        const a = new Float32Array(n);
        return { getChannelData: () => a };
      },
    } as unknown as AudioContext;
    for (const evento of ['empezar', 'cambio', 'borde', 'centro', 'sostener', 'llegar', 'regalo'] as const) {
      const muestra = muestraMerienda(c, evento).getChannelData(0);
      const pico = muestra.reduce((a, b) => Math.max(a, Math.abs(b)), 0);
      expect(pico).toBeGreaterThan(0.006);
      expect(pico).toBeLessThan(0.38);
      expect(Math.abs(muestra[0])).toBe(0);
      expect(Math.abs(muestra[muestra.length - 1])).toBeLessThan(0.0001);
    }
  });
});
