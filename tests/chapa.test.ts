import { Group, Mesh } from 'three';
import { describe, it, expect, vi } from 'vitest';
import { SaveManager } from '../src/sistemas/SaveManager';
import { ASPECTOS, aspectoCan, poseCan } from '../src/sistemas/Chispa';
import { CHAPA } from '../src/sistemas/ParejasSantaAna';
import { recuperarViajero } from '../src/sistemas/Viajero';
import { probarChapa, crearChispa } from '../src/puerto/chispa';
import { desmontarPiezas } from '../src/puerto/piezas';
import { inicio, transitable } from '../src/puerto/paseo';

describe('Las dos caras de la chapa de Santa Ana', () => {
  it('exige haber encontrado a Chispa y haber ganado la chapa', () => {
    const p = SaveManager.nueva();
    p.chapa = 'luna';
    recuperarViajero(p);
    expect(p.chapa).toBeUndefined();
    p.chapa = 'sol';
    p.visitas = ['mogan'];
    p.chispa = true;
    recuperarViajero(p);
    expect(p.chapa).toBeUndefined();
    p.inventario.push(CHAPA);
    for (const cara of [null, 'otro', 'toString', 1, {}, true]) {
      Object.assign(p, { chapa: cara });
      recuperarViajero(p);
      expect(p.chapa).toBeUndefined();
      expect(aspectoCan(p)).toBe('playa');
    }
    p.chapa = 'luna';
    delete p.chispa;
    recuperarViajero(p);
    expect(p.chapa).toBeUndefined();
    expect(p.inventario).toContain(CHAPA);
  });
  it('se puede dejar a Chispa descansar sin perder la elección', () => {
    const cache = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      setItem: (k: string, v: string) => cache.set(k, v),
      getItem: (k: string) => cache.get(k) ?? null,
      removeItem: (k: string) => cache.delete(k),
    });
    try {
      const p = SaveManager.nueva();
      p.chispa = false;
      p.visitas = ['mogan', 'las-palmas'];
      p.inventario.push(CHAPA);
      for (const lado of ['sol', 'luna'] as const) {
        p.chapa = lado;
        SaveManager.guardar(p);
        const q = SaveManager.cargar()!;
        expect(q.chispa).toBe(false);
        expect(aspectoCan(q)).toBe(lado);
      }
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it('mantiene una única figura y suelta la geometría y los materiales del aspecto anterior', () => {
    const c = probarChapa(),
      liberados = new Set(),
      usados = new Set();
    for (const a of ASPECTOS) {
      c.poner(a);
      const hijo = c.grupo.children[0];
      c.poner(a);
      expect(c.grupo.children).toEqual([hijo]);
      expect(hijo.name).toBe(a);
      c.grupo.traverse(o => {
        if (!(o instanceof Mesh)) return;
        for (const r of [o.geometry, ...[o.material].flat()]) {
          usados.add(r);
          r.addEventListener('dispose', () => liberados.add(r));
        }
      });
      c.animar(1, 0.887, 1);
    }
    desmontarPiezas(c.grupo);
    expect(liberados.size).toBe(usados.size);
    expect(liberados.size).toBeGreaterThan(30);
  });
  it('cambia de aspecto en el mismo sitio sin mover al viajero', () => {
    const p = SaveManager.nueva();
    p.chispa = true;
    p.visitas = ['mogan', 'las-palmas'];
    p.inventario.push(CHAPA);
    const c = crearChispa('frontera', p),
      viajero = new Group(),
      o = inicio('frontera');
    viajero.position.set(o.x, 0, o.z);
    c.actualizar(viajero, undefined, 0, 0.03, false);
    const cerca = c.grupo.position.clone();
    expect(transitable(cerca.x, cerca.z, 'frontera')).toBe(true);
    for (const lado of ['sol', 'luna', undefined] as const) {
      p.chapa = lado;
      c.actualizar(viajero, undefined, 2.1, 0.03, false);
      expect(c.grupo.position).toEqual(cerca);
      expect(c.grupo.children[0].name).toBe(aspectoCan(p));
    }
    p.chispa = false;
    c.actualizar(viajero, undefined, 3, 0.03, false);
    expect(c.grupo.visible).toBe(false);
    desmontarPiezas(c.grupo);
  });
  it('recorre los ocho apoyos de cada zancada y vuelve al fotograma quieto al parar', () => {
    for (const n of [0, 1, 7, 92]) {
      const poses = Array.from({ length: 8 }, (_, i) => poseCan(36 * n + 4.5 * i, true));
      expect(poses).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
      expect(poseCan(36 * n + 7, false)).toBe(0);
    }
  });
});
