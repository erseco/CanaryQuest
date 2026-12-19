import { Group, Mesh } from 'three';
import { describe, it, expect, vi } from 'vitest';
import { SaveManager } from '../src/sistemas/SaveManager';
import { ASPECTOS, aspectoCan, poseCan, paseoConChispa } from '../src/sistemas/Chispa';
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

describe('Chispa se aparta en el paseo', () => {
  for (const fps of [20, 30, 60, 120])
    it('da media vuelta junto al muro a ' + fps + ' imágenes por segundo', () => {
      for (const signo of [-1, 1]) {
        const cabe = (_x: number, z: number) => z * signo >= -0.01 && z * signo <= 0.91;
        const c = paseoConChispa(),
          dt = 1 / fps;
        const n = Math.ceil(4 / (dt * 6.1));
        let anterior = { ...c.seguir({ x: 0, z: 0 }, dt, cabe) },
          ancho = 0,
          dMin = Infinity,
          vMax = 0;
        for (let i = 1; i <= n * 2; i++) {
          const x = -4 * (1 - Math.abs(1 - i / n));
          const b = c.seguir({ x, z: 0 }, dt, cabe);
          expect(cabe(b.x, b.z)).toBe(true);
          vMax = Math.max(vMax, Math.hypot(b.x - anterior.x, b.z - anterior.z) / dt);
          dMin = Math.min(dMin, Math.hypot(x - b.x, b.z));
          if (i > n) ancho = Math.max(ancho, signo * b.z);
          anterior = { ...b };
        }
        expect(dMin).toBeGreaterThan(0.46);
        expect(vMax).toBeLessThan(11.001);
        expect(ancho).toBeGreaterThan(0.5);
        expect(anterior.x).toBeCloseTo(-1.02);
        expect(anterior.z).toBeCloseTo(0);
        for (let i = 0; i < 20; i++) expect(c.seguir({ x: 0, z: 0 }, dt, cabe)).toEqual(anterior);
      }
    });
  it('descarta el rastro al cambiar de habitación o al saltar a otra escala', () => {
    const c = paseoConChispa(),
      todo = () => true;
    c.empezar({ x: 20, z: 0 }, todo);
    c.seguir({ x: 20.3, z: 0 }, 0.05, todo);
    const puerta = (_x: number, z: number) => z < 0.1;
    c.empezar({ x: 20.3, z: 0 }, puerta);
    expect(c.seguir({ x: 20.3, z: 0 }, 0.05, puerta)).toEqual({ x: 20.3, z: -0.91 });
    const b = c.seguir({ x: -84, z: 9 }, 0.03, todo);
    const d = Math.hypot(b.x + 84, b.z - 9);
    expect(d).toBeGreaterThan(0.7);
    expect(d).toBeLessThan(1.03);
  });
  it('repite el giro real entre el hotel y la Maceta con la chapa y sin ella', () => {
    const p = SaveManager.nueva(),
      viajero = new Group();
    p.chispa = true;
    p.inventario.push(CHAPA);
    for (const chapa of [undefined, 'luna', 'sol'] as const) {
      p.chapa = chapa;
      const c = crearChispa('frontera', p);
      for (let i = 0; i <= 28; i++) {
        const t = Math.min(i, 28 - i) / 14;
        viajero.position.set(7.25 - 2.44 * t, 0, 0.64 + 0.52 * t);
        c.actualizar(viajero, undefined, i * 0.05, 0.05, chapa === 'luna');
        const { x, z } = c.grupo.position;
        expect(transitable(x, z, 'frontera')).toBe(true);
        expect(Math.hypot(x - viajero.position.x, z - viajero.position.z)).toBeGreaterThan(0.46);
      }
      desmontarPiezas(c.grupo);
    }
  });
});
