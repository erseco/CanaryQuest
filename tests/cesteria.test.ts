import { describe, it, expect, vi } from 'vitest';
import * as T from 'three';
import { ALZAR, PARED, BORDE, ASA, CESTO, ACABADO, Cesteria, cruce, recuperarTejido, rumbo } from '../src/sistemas/Cesteria';
import { SaveManager } from '../src/sistemas/SaveManager';
import { taller } from '../src/puerto/azul/cesto/taller';
import { manos } from '../src/puerto/azul/cesto/manos';
import { cestoDeMano } from '../src/puerto/azul/recuerdo';
import { persona } from '../src/puerto/persona';
import { desmontarPiezas } from '../src/puerto/piezas';

function esperar(j: Cesteria, vueltas = 90) {
  for (let i = 0; i < vueltas; i++) j.actualizar(1 / 60);
}

describe('El cesto de Nisa en Los Mimbres', () => {
  it('el fondo traba cada vara en los dos sentidos', () => {
    for (let i = 0; i < 4; i++)
      for (let k = 0; k < 4; k++) {
        expect(cruce(i, k)).toBe(-cruce(i + 1, k));
        expect(cruce(i, k)).toBe(-cruce(i, k + 1));
        expect(rumbo(4 * i + k)).toBe(cruce(i, k) > 0 ? 0 : 2);
      }
    for (let i = PARED; i < BORDE; i += 4) expect([0, 1, 2, 3].map(d => rumbo(i + d))).toEqual([0, 1, 2, 3]);
    expect([0, 1, 2, 3].map(d => rumbo(BORDE + d))).toEqual([0, 1, 2, 3]);
    expect([0, 1, 2, 3, 4, 5].map(d => rumbo(ASA + d))).toEqual([0, 0, 1, 1, 2, 2]);
  });
  it('solo guarda un cruce si el extremo ha pasado por el lado correcto', () => {
    const j = new Cesteria(11);
    j.tensar(0.81);
    esperar(j);
    expect(j.forma).toBeCloseTo(11.81);
    expect(j.paso).toBe(11);
    j.soltar();
    esperar(j);
    expect(j.forma).toBe(11);
    expect(j.pasar(0)).toBe(false);
    expect(j.paso).toBe(11);
    j.reiniciar();
    expect(j.paso).toBe(8);
    j.pausar();
    j.tensar(0.5);
    expect(j.pasar(0)).toBe(false);
    const tiempo = j.tiempo;
    esperar(j);
    expect(j.tiempo).toBe(tiempo);
    j.pausar();
    expect(j.pasar(0)).toBe(true);
    expect(j.sonidos).toEqual(['alto']);
  });
  it('no atraviesa dos fases al mantener el gesto mientras se alzan las puntas', () => {
    const j = new Cesteria(ALZAR);
    expect(j.pasar(0)).toBe(true);
    expect(j.pasar(0)).toBe(false);
    esperar(j, 12);
    expect(j.forma).toBeGreaterThan(ALZAR);
    expect(j.forma).toBeLessThan(PARED);
    esperar(j);
    expect(j.forma).toBe(PARED);
    expect(j.pasar(0)).toBe(true);
    j.reiniciar();
    expect(j.paso).toBe(PARED);
  });
  it('permite continuar desde cada cruce con y sin movimiento, y el premio solo se entrega una vez', () => {
    for (const reducida of [false, true])
      for (let n = 0; n < ACABADO; n++) {
        const j = new Cesteria(n, reducida);
        while (!j.fin) {
          const i = j.paso;
          expect(j.pasar(j.guia)).toBe(true);
          if (!reducida) esperar(j);
          expect(j.forma).toBe(i + 1);
        }
        j.girar(1);
        esperar(j);
        expect(j.giro).toBeCloseTo(1);
        expect(j.pasar(1)).toBe(false);
        j.reiniciar();
        expect(j.sonidos.filter(v => v === 'fin')).toHaveLength(1);
        expect(j.paso).toBe(ACABADO);
      }
  });
  it('descarta pasos corruptos y exige el premio para llevar el cesto', () => {
    for (const a of [-2, 1.2, '12', true, null, NaN, Infinity, ACABADO, ACABADO + 1, { paso: 3 }])
      expect(recuperarTejido(a)).toBe(0);
    const datos = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      setItem: (k: string, v: string) => datos.set(k, v),
      getItem: (k: string) => datos.get(k) ?? null,
      removeItem: (k: string) => datos.delete(k),
    });
    try {
      const p = SaveManager.nueva();
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.cesteria).toBeUndefined();
      p.cesteria = ASA + 1;
      p.cestoEnMano = true;
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.cesteria).toBe(ASA + 1);
      expect(SaveManager.cargar()?.cestoEnMano).toBeUndefined();
      p.inventario.push(CESTO);
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.cesteria).toBeUndefined();
      expect(SaveManager.cargar()?.cestoEnMano).toBe(true);
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it('recoge los cuatro cruces de una fila con un solo arrastre y suelta el dedo al cancelar', () => {
    vi.stubGlobal('window', new EventTarget());
    const control = new AbortController();
    try {
      const j = new Cesteria(0, true);
      const campo = { setPointerCapture: () => undefined } as unknown as HTMLElement;
      const no = () => undefined;
      const tiro = (i: number) => ({ a: { x: 50 * i, y: 60 }, b: { x: 50 * i + 25, y: i % 2 ? 95 : 25 }, radio: 22 });
      manos({ open: true } as HTMLDialogElement, campo, control.signal, tiro, () => j, no, no, no, no, no, no);
      const dedo = (i: number, id = 7) =>
        ({
          button: 0,
          pointerId: id,
          clientX: tiro(i).b.x,
          clientY: tiro(i).b.y,
          preventDefault: no,
        }) as unknown as PointerEvent;
      campo.onpointerdown!.call(campo, dedo(0));
      campo.onpointercancel!.call(campo, dedo(0));
      campo.onpointerup!.call(campo, dedo(0));
      expect(j.paso).toBe(0);
      campo.onpointerdown!.call(campo, dedo(0));
      campo.onpointerdown!.call(campo, dedo(2, 8));
      campo.onpointerup!.call(campo, dedo(2, 8));
      expect(j.paso).toBe(0);
      for (let i = 1; i < 4; i++) {
        campo.onpointermove!.call(campo, dedo(i));
      }
      campo.onpointerup!.call(campo, dedo(3));
      expect(j.paso).toBe(4);
    } finally {
      control.abort();
      vi.unstubAllGlobals();
    }
  });
  it('en una ventana baja distingue el sentido del arrastre aun cuando la punta pisa un botón', () => {
    vi.stubGlobal('window', new EventTarget());
    const control = new AbortController();
    const v = taller();
    try {
      const campo = { setPointerCapture: () => undefined } as unknown as HTMLElement;
      const no = () => undefined;
      let j = new Cesteria();
      manos({ open: true } as HTMLDialogElement, campo, control.signal, v.tiro, () => j, no, no, no, no, no, no);
      const dedo = ({ x, y }: { x: number; y: number }) =>
        ({ button: 0, pointerId: 5, clientX: x, clientY: y, preventDefault: no }) as unknown as PointerEvent;
      v.presentar(j, 300, 353, { x: 146.5, y: 69, w: 277, h: 124 });
      for (const paso of [0, 2, 12, 14]) {
        const { a, b, otra, radio } = v.tiro(paso);
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThan(radio);
        for (const n of [0, 12]) {
          j = new Cesteria(paso);
          for (const fin of [otra!, b]) {
            campo.onpointerdown!.call(campo, dedo(a));
            for (let k = 1; k <= n; k++) {
              const p = { x: a.x + ((fin.x - a.x) * k) / n, y: a.y + ((fin.y - a.y) * k) / n };
              campo.onpointermove!.call(campo, dedo(p));
            }
            campo.onpointerup!.call(campo, dedo(fin));
            expect(j.paso).toBe(paso + Number(fin === b));
            expect(j.desliz > 0).toBe(fin === otra);
          }
        }
      }
    } finally {
      control.abort();
      v.cerrar();
      vi.unstubAllGlobals();
    }
  });
  it('mantiene las dos opciones dentro del área libre y cada pasada usa una sola malla', () => {
    const v = taller();
    for (const [w, h, a, b] of [
      [320, 568, 296, 319],
      [568, 320, 359, 280],
      [300, 353, 277, 124],
      [1440, 900, 1417, 602],
    ]) {
      const j = new Cesteria(0, true);
      const m = { x: a / 2 + 8, y: b / 2 + 7, w: a, h: b };
      for (let i = 0; i < ACABADO; i++) {
        v.presentar(j, w, h, m);
        const t = v.tiro(i);
        if (t.otra) expect(Math.abs(t.otra.y - t.b.y)).toBeGreaterThanOrEqual(2 * t.radio);
        for (const p of [t.b, t.otra])
          if (p) {
            expect(Math.abs(p.x - m.x) + t.radio).toBeLessThan(a / 2);
            expect(Math.abs(p.y - m.y) + t.radio).toBeLessThan(b / 2);
          }
        j.pasar(j.guia);
        j.actualizar(1 / 60);
      }
      v.presentar(j, w, h, m);
      const g = v.escena.getObjectByName('Tejido')!;
      expect(g.children).toHaveLength(1);
      const geo = (g.children[0] as T.Mesh).geometry;
      expect(geo.drawRange.count).toBeGreaterThan(0);
      expect(geo.drawRange.count).toBeLessThanOrEqual(geo.index!.count);
    }
    v.cerrar();
    expect(v.escena.children).toHaveLength(0);
  });
  it('el cesto queda suspendido de la mano al correr, incluso al inclinarse', () => {
    const j = persona(0, 0, false),
      g = cestoDeMano();
    j.add(g);
    g.scale.setScalar(0.842);
    const caja = new T.Box3();
    for (const p of [0, 1, 1.42])
      for (const giro of [-1, 0, 1])
        for (let i = 0; i < 15; i++) {
          const f = i * 0.42;
          j.caminar(f, p * 0.48, giro);
          j.llevar(g, f, p, giro, false);
          j.updateMatrixWorld(true);
          caja.setFromObject(g, true);
          expect(caja.min.x).toBeGreaterThan(0.23);
          expect(caja.min.y).toBeGreaterThan(0.283);
        }
    desmontarPiezas(j);
  });
});
