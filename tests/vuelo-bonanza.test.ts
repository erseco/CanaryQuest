import { describe, it, expect } from 'vitest';
import { Mesh, Raycaster, Vector3 } from 'three';
import { BONANZA } from '../src/data/dialogos';
import { SaveManager } from '../src/sistemas/SaveManager';
import { CAMPANA_BAJON } from '../src/sistemas/Campana';
import { PLUMA_PLATA, leerVuelo } from '../src/sistemas/PlumaDePlata';
import { VueloBonanza, MAR_ABIERTO } from '../src/sistemas/VueloBonanza';
import { paisaje } from '../src/puerto/bonanza/vuelo/escena';
import { maniobrar } from '../src/puerto/bonanza/vuelo/rumbo';
import { timbre } from '../src/puerto/bonanza/vuelo/sonido';

function pasar(j: VueloBonanza, n: number) {
  for (let i = 0; i < n; i++) j.avanzar(0.05);
}

describe('El vuelo de plata', () => {
  it('permite llevar la sombra y cambiar de altura solo con las flechas', () => {
    for (const hz of [20, 30, 60, 144]) {
      const j = new VueloBonanza(),
        pasos = new Set<number>();
      const signo = (d: number) => (Math.abs(d) < 0.406 ? 0 : Math.sign(d));
      for (let i = 0; i < 36 * hz && !j.final; i++) {
        if (!j.ocupado) {
          if (j.centrado) j.accion();
          else j.mover(signo(j.foco.x - j.x), signo(j.foco.y - j.y));
        }
        j.avanzar(1 / hz);
        if (j.registro) pasos.add(j.registro);
      }
      expect(j.final).toBe(true);
      expect([...pasos]).toEqual([1, 2, 3]);
      expect(j.registro).toBeUndefined();
      expect(j.sonidos.filter(x => ['chapuzon', 'arco', 'pluma'].includes(x))).toEqual([
        'chapuzon',
        'arco',
        'chapuzon',
        'arco',
        'pluma',
      ]);
    }
  });
  it('sale del agua con la dirección que se mantiene pulsada, incluso si se pulsó en el picado', () => {
    for (const momento of ['antes', 'durante', 'soltar', 'pausar']) {
      const j = new VueloBonanza();
      j.ir(j.foco);
      pasar(j, 51);
      expect(j.centrado).toBe(true);
      if (momento === 'antes') j.mover(-1, 0);
      j.accion();
      pasar(j, 41);
      expect(j.ocupado).toBe(true);
      if (momento !== 'antes') j.mover(-1, 0);
      if (momento === 'soltar') j.mover(0, 0);
      if (momento === 'pausar') {
        j.pausar();
        j.pausar();
      }
      pasar(j, 24);
      expect(j.registro).toBe(1);
      if (momento === 'antes' || momento === 'durante') expect(j.x).toBeLessThan(0);
      else expect(j.x).toBeGreaterThan(2.6);
    }
  });
  it('el picado en vacío y el golpe de viento permiten volver a intentar cada maniobra', () => {
    for (const n of [undefined, 1, 2, 3] as const) {
      const j = new VueloBonanza(n);
      const { x, y } = j;
      j.accion();
      expect(j.maniobra?.tipo).toBe(j.pesca ? 'agua' : 'viento');
      pasar(j, 3);
      j.pausar();
      const antes = maniobrar(j);
      j.accion();
      j.mover(1, 1);
      j.ir(j.foco);
      j.volver();
      pasar(j, 80);
      expect(maniobrar(j)).toEqual(antes);
      j.pausar();
      pasar(j, 20);
      expect(j.aviso).toBe(true);
      expect(j.registro).toBe(n);
      pasar(j, 58);
      expect(j.aviso).toBe(false);
      j.mover(1, 0);
      pasar(j, 10);
      j.volver();
      expect([j.x, j.y, j.registro]).toEqual([x, y, n]);
    }
  });
  it('congela los peces por pasos y resuelve las cuatro maniobras con movimiento reducido', () => {
    const j = new VueloBonanza(undefined, true);
    const p = j.foco;
    pasar(j, 80);
    expect(j.foco).toEqual(p);
    for (let f = 0; f < 4; f++) {
      j.accion();
      expect(j.centrado).toBe(true);
      j.accion();
      expect(j.fase).toBe(f + 1);
      expect(j.ocupado).toBe(false);
      expect(j.tiempo).toBe(0);
    }
    j.accion();
    j.volver();
    expect(j.final).toBe(true);
  });
  it('cambiar la preferencia durante un picado lo completa una sola vez', () => {
    const j = new VueloBonanza();
    j.alternar();
    j.accion();
    j.accion();
    pasar(j, 5);
    expect(j.ocupado).toBe(true);
    j.reducir(true);
    pasar(j, 100);
    j.reducir(false);
    expect(j.registro).toBe(1);
    expect(j.ocupado).toBe(false);
    expect(j.guia).toBe(true);
  });
  it('mantiene cada punto de guardado y separa el recuerdo de la campana de Rizo', () => {
    for (const mal of [undefined, null, 0, 4, 0.5, '1', true, {}, [], Infinity, NaN])
      expect(leerVuelo(mal)).toBeUndefined();
    const p = SaveManager.nueva();
    try {
      p.inventario.push(CAMPANA_BAJON);
      for (const n of [1, 2, 3] as const) {
        p.vueloBonanza = n;
        SaveManager.guardar(p);
        const j = new VueloBonanza(SaveManager.cargar()?.vueloBonanza);
        expect(j.registro).toBe(n);
        expect(j.ocupado).toBe(false);
      }
      p.inventario.push(PLUMA_PLATA);
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.vueloBonanza).toBeUndefined();
      expect(SaveManager.cargar()?.inventario).toEqual([CAMPANA_BAJON, PLUMA_PLATA]);
    } finally {
      SaveManager.borrar();
    }
  });

  it('toca el objetivo visible desde ambas orillas y al girar el móvil', () => {
    const mundo = paisaje(),
      v = new Vector3();
    try {
      for (const [w, h, x, y, an, al] of [
        [320, 568, 160, 262, 302, 334],
        [480, 300, 149, 154, 274, 177],
        [1280, 720, 640, 316, 1230, 438],
      ]) {
        const j = new VueloBonanza();
        for (let i = 0; i < 4; i++) {
          pasar(j, 17);
          mundo.presentar(j, w, h, { x, y, w: an, h: al });
          const f = j.foco,
            l = j.cara;
          v.set(l * f.x, j.pesca ? 0 : f.y, j.pesca ? l * (MAR_ABIERTO - f.y) : 0).project(mundo.camara);
          const u = (1 + v.x) * w * 0.5,
            b = (1 - v.y) * h * 0.5;
          expect(Math.abs(u - x)).toBeLessThan(an / 2);
          expect(Math.abs(b - y)).toBeLessThan(al / 2);
          const p = mundo.leer(u, b);
          expect(p.x).toBeCloseTo(f.x, 5);
          expect(p.y).toBeCloseTo(f.y, 5);
          j.ir(p);
          pasar(j, 45);
          expect(j.centrado).toBe(true);
          j.accion();
          pasar(j, 71);
        }
        expect(j.final).toBe(true);
      }
    } finally {
      mundo.cerrar();
    }
  });
  it('las alas plegadas, la cola y la presa caben de lado en la rendija', () => {
    const mundo = paisaje(),
      roca = mundo.escena.getObjectByName('Dique de la Bonanza')!,
      ave = mundo.escena.getObjectByName(BONANZA.charran.nombre)!;
    const ray = new Raycaster(),
      p = new Vector3(),
      eje = new Vector3(0, 0, -1);
    try {
      for (const n of [1, 3] as const) {
        const j = new VueloBonanza(n);
        j.alternar();
        j.accion();
        j.accion();
        pasar(j, 33);
        mundo.presentar(j, 720, 420, { x: 360, y: 210, w: 680, h: 359 });
        mundo.escena.updateMatrixWorld(true);
        const { v } = maniobrar(j);
        expect(Math.abs(v.z)).toBeLessThan(0.21);
        if (n === 3) expect(Math.abs(v.alabeo)).toBeGreaterThan(1);
        let muestras = 0;
        ave.traverseVisible(q => {
          if (!(q instanceof Mesh)) return;
          const a = q.geometry.attributes.position;
          for (let i = 0; i < a.count; i += 103) {
            p.fromBufferAttribute(a, i).applyMatrix4(q.matrixWorld);
            p.z = 4;
            ray.set(p, eje);
            if (ray.intersectObject(roca).length) throw Error('Roce con el dique');
            muestras++;
          }
        });
        expect(muestras).toBeGreaterThan(120);
      }
    } finally {
      mundo.cerrar();
    }
  });
  it('mantiene margen en el chapuzón y el repique del mecanismo', () => {
    const c = {
      sampleRate: 24000,
      createBuffer(_: number, n: number) {
        const datos = new Float32Array(n);
        return { getChannelData: () => datos };
      },
    } as unknown as AudioContext;
    for (const voz of ['cernido', 'roce', 'chapuzon', 'presa', 'pliegue', 'arco', 'pluma'] as const) {
      const d = timbre(c, voz).getChannelData(0);
      expect(d.every(a => Number.isFinite(a) && Math.abs(a) < 0.628)).toBe(true);
      expect(d.some(a => Math.abs(a) > 0.041)).toBe(true);
      expect(Math.abs(d[0]) + Math.abs(d.at(-1)!)).toBeLessThan(0.001);
    }
  });
});
