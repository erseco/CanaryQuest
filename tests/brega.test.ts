import { describe, it, expect, vi } from 'vitest';
import * as T from 'three';
import { BANDERIN, TOTAL, marcaDeBrega } from '../src/sistemas/Apoyos';
import { Brega, SALUDO } from '../src/sistemas/Brega';
import { SaveManager } from '../src/sistemas/SaveManager';
import { mandosBrega } from '../src/puerto/joapira/brega/mandos';
import { montarBrega } from '../src/puerto/joapira/brega/maqueta';
import { pareja } from '../src/puerto/joapira/brega/pareja';
import { desmontarPiezas } from '../src/puerto/piezas';

function pasar(j: Brega, t: number, fps = 60) {
  for (let f = 0; f < Math.round(t * fps); f++) j.actualizar(1 / fps);
}

describe('Dos en la arena', () => {
  it('saluda antes del silbato, desplaza la pareja y planta los pies al soltar', () => {
    const j = new Brega();
    pasar(j, SALUDO + 0.1);
    expect(j.sonidos).toEqual(['manos', 'silbato']);
    j.caminar(1, 0);
    pasar(j, 0.804);
    expect(j.pareja.x).toBeGreaterThan(1.34);
    expect(j.angulo).toBeGreaterThan(0.61);
    expect(j.marca).toBeUndefined();
    j.caminar(0, 0);
    pasar(j, 0.2);
    expect(j.firme).toBeGreaterThan(0);
    j.pausar();
    const t = j.t;
    pasar(j, 2);
    expect(j.t).toBe(t);
    j.pausar();
    pasar(j, 1);
    expect(j.marca).toBe(1);
    expect(j.sonidos).toEqual(['apoyo']);
  });
  it('frenar corta la inercia antes de la raya, sin puntuar por cruzar la huella', () => {
    const j = new Brega();
    j.accion();
    j.caminar(1, 0);
    pasar(j, 1.1);
    expect(j.paso).toBe(0);
    j.accion();
    pasar(j, 0.655);
    expect(j.fuerza).toBeLessThan(0.001);
    expect(j.ayuda).toBe(0);
    expect(j.paso).toBe(0);
  });
  it('frena al soltar el arrastre en el aro e ignora el dedo secundario', () => {
    const j = new Brega(),
      control = new AbortController();
    const campo = { setPointerCapture: vi.fn() } as unknown as HTMLElement;
    const libre = vi.fn();
    const dedo = (x: number, id = 1) =>
      ({ pointerId: id, button: 0, clientX: x, clientY: 11, preventDefault: libre }) as unknown as PointerEvent;
    vi.stubGlobal('window', new EventTarget());
    try {
      mandosBrega(
        { open: true } as HTMLDialogElement,
        campo,
        control.signal,
        { tocar: (p, x, z) => p.tocar(x / 100, z / 100) },
        () => j,
        () => j.accion(),
        libre,
        libre,
        libre,
        libre,
      );
      j.accion();
      campo.onpointerdown!.call(campo, dedo(0));
      campo.onpointermove!.call(campo, dedo(319));
      pasar(j, 0.88);
      expect(j.cerca).toBe(true);
      campo.onpointerup!.call(campo, dedo(319, 2));
      expect(j.fuerza).toBeGreaterThan(2);
      campo.onpointerup!.call(campo, dedo(319));
      expect(j.fuerza).toBe(0);
      pasar(j, 2.4);
      expect(j.paso).toBe(1);
      expect(j.sonidos).not.toContain('caida');
      // Al tocar sin arrastrar, se conserva el destino aunque el dedo tiemble.
      campo.onpointerdown!.call(campo, dedo(190));
      campo.onpointermove!.call(campo, dedo(188));
      campo.onpointerup!.call(campo, dedo(188));
      expect(j.objetivo?.x).toBeCloseTo(1.9);
    } finally {
      control.abort();
      vi.unstubAllGlobals();
    }
  });
  it('acepta la nueva huella durante el recobro en guía, toque o teclado', () => {
    for (const modo of ['guía', 'toque', 'teclado']) {
      const j = new Brega(0, modo === 'guía');
      j.accion();
      if (!j.guiada) j.tocar(j.huella.x, j.huella.z);
      for (let f = 0; f < 180 && !j.hechos; f++) j.actualizar(1 / 60);
      expect(j.recobro).toBeGreaterThan(0);
      if (j.guiada) j.accion();
      else if (modo === 'toque') j.tocar(j.huella.x, j.huella.z);
      else j.caminar(-1, -1);
      expect(j.recobro).toBe(0);
      pasar(j, 0.08);
      expect(j.fuerza).toBeGreaterThan(0.1);
    }
  });
  it('recuerda la elección manual al reiniciar una serie con movimiento reducido', () => {
    const j = new Brega(0, undefined, true);
    expect(j.guiada).toBe(true);
    j.cambiarGuia();
    for (const n of [0, 4, 9]) {
      const otra = new Brega(n, j.guiada, true);
      expect(otra.guiada).toBe(false);
      expect(otra.juega).toBe(true);
      otra.accion();
      expect(otra.hechos).toBe(n);
    }
  });
  it('recupera todos los apoyos tras un tropiezo, incluido el último en el centro', () => {
    for (let n = 0; n < TOTAL; n++) {
      const j = new Brega(n);
      j.accion();
      j.caminar(1, 0);
      for (let i = 0; i < 200 && !j.ayuda; i++) j.actualizar(1 / 60);
      expect(j.ayuda).toBeGreaterThan(0);
      expect(j.sonidos).toContain('caida');
      j.cambiarGuia();
      pasar(j, 10);
      expect(j.pareja).toEqual({ x: 0, z: 0 });
      expect(j.hechos).toBe(n);
      j.accion();
      pasar(j, 3);
      expect(j.hechos).toBe(n + 1);
    }
  });
  it('puede completar las tres series a pulso a distintas velocidades de pantalla', () => {
    for (const fps of [10, 23, 60, 144]) {
      for (const n of [0, 4, 9]) {
        const j = new Brega(n);
        j.accion();
        for (let f = 0; f < fps * 26 && !j.completa; f++) {
          if (j.libre) j.tocar(j.huella.x, j.huella.z);
          j.actualizar(1 / fps);
        }
        expect(j.completa).toBe(true);
        expect(j.sonidos).not.toContain('caida');
        expect(j.sonidos.filter(s => s === 'apoyo')).toHaveLength(j.pasos.length);
        expect(j.fin).toBe(n === 9);
      }
    }
  });
  it('al reducir el movimiento cada pulsación es un solo apoyo, sin deriva ni reloj', () => {
    for (let n = 0; n < TOTAL; n++) {
      const j = new Brega(n, true, true);
      const inicial = { ...j.huella };
      pasar(j, 2);
      expect(j.huella).toEqual(inicial);
      expect(j.hechos).toBe(n);
      j.accion();
      expect(j.hechos).toBe(n + 1);
      expect(j.marca).toBe(n === TOTAL - 1 ? undefined : n + 1);
      pasar(j, 6);
      expect(j.hechos).toBe(n + 1);
    }
  });
  it('conserva el número de apoyos al cargar y nunca concede un banderín por un dato roto', () => {
    for (const n of [null, NaN, Infinity, -1, 1.4, 0, TOTAL, TOTAL + 1, {}, '8'])
      expect(marcaDeBrega(n)).toBeUndefined();
    const cache = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      setItem: (k: string, v: string) => cache.set(k, v),
      getItem: (k: string) => cache.get(k) ?? null,
      removeItem: (k: string) => cache.delete(k),
    });
    try {
      const p = SaveManager.nueva();
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.brega).toBeUndefined();
      p.brega = 15;
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.brega).toBeUndefined();
      expect(SaveManager.cargar()?.inventario).not.toContain(BANDERIN);
      p.brega = 7;
      SaveManager.guardar(p);
      const j = new Brega(SaveManager.cargar()?.brega);
      expect(j.serie).toBe(1);
      expect(j.paso).toBe(3);
      p.inventario.push(BANDERIN);
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.brega).toBeUndefined();
      expect(SaveManager.cargar()?.inventario).toContain(BANDERIN);
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it('las manos se encuentran al saludar y al levantarse, con un pie de apoyo en la arena', () => {
    const j = new Brega(),
      modelo = pareja();
    const [a, b] = modelo.personas;
    const medir = () => {
      modelo.posar(j);
      modelo.grupo.updateMatrixWorld(true);
      const dist = (q: T.Group, w: T.Group) =>
        q.getWorldPosition(new T.Vector3()).distanceTo(w.getWorldPosition(new T.Vector3()));
      expect(dist(a.cabeza, b.cabeza)).toBeGreaterThan(0.539);
      expect(dist(a.lados[0].mano, b.lados[0].mano)).toBeLessThan(0.106);
      for (const p of modelo.personas) expect(Math.min(...p.lados.map(l => l.pie.position.y))).toBeCloseTo(0.076);
    };
    pasar(j, 1.34);
    medir();
    pasar(j, 1);
    j.caminar(0, 1);
    pasar(j, 1.94);
    medir();
    expect(a.lados[0].rodilla.y).toBeCloseTo(0.106);
    desmontarPiezas(modelo.grupo);
  });
  it('reproyecta la pisada con el panel a un lado o debajo y devuelve la plaza al paseo', () => {
    const mundo = {
      escena: new T.Scene(),
      sol: new T.DirectionalLight(),
      viajero: new T.Group(),
      perro: new T.Group(),
      gato: new T.Group(),
      noche: 0,
    };
    mundo.viajero.visible = false;
    const m = montarBrega(mundo);
    const huella = mundo.escena.getObjectByName('huella')!;
    expect(mundo.perro.visible).toBe(false);
    expect(mundo.gato.visible).toBe(false);
    for (const [w, h, ancho, alto] of [
      [320, 568, 294, 310],
      [844, 390, 578, 366],
      [1000, 700, 932, 470],
    ]) {
      const j = new Brega();
      j.accion();
      m.reiniciar(j);
      const marco = { x: ancho / 2 + 12, y: alto / 2 + 10, w: ancho, h: alto };
      m.presentar(j, w, h, marco);
      const p = huella.getWorldPosition(new T.Vector3()).project(m.camara);
      m.tocar(j, Math.round((1 + p.x) * w * 0.5), Math.round((1 - p.y) * h * 0.5));
      pasar(j, 2.4);
      expect(j.paso).toBe(1);
    }
    m.cerrar();
    expect(mundo.escena.children).toHaveLength(0);
    expect(mundo.viajero.visible).toBe(false);
    expect(mundo.perro.visible).toBe(true);
    expect(mundo.gato.visible).toBe(true);
  });
});
