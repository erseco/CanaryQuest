import { describe, expect, it, vi } from 'vitest';
import * as T from 'three';
import { GuiaDePapel, proximoGiro } from '../src/sistemas/GuiaDePapel';
import { PARDELA_PAPEL } from '../src/sistemas/PapelDeRegalo';
import { SaveManager } from '../src/sistemas/SaveManager';
import { orientarPardela } from '../src/puerto/merienda/guia';
import { persona } from '../src/puerto/persona';

const inicio = { x: 0, z: 0 };

describe('El broche de Yaiza', () => {
  it('adelanta el pico al recodo sin consumir la ruta ni rebasar su destino', () => {
    const r = Object.freeze([inicio, { x: 0, z: 1 }, { x: 0, z: 1 }, { x: 2, z: 1 }]);
    expect(proximoGiro(inicio, r, 0, 1.5)).toEqual({ x: 0.5, z: 1, rumbo: Math.PI / 2 });
    expect(proximoGiro(inicio, r, 0, 4)).toEqual({ x: 2, z: 1, rumbo: Math.PI / 2 });
    expect(proximoGiro(inicio, [], 0, 1.3)).toEqual({ x: 0, z: 1.3, rumbo: 0 });
  });
  it('respeta el primer muro al ir a mano, aunque haya otra acera al otro lado', () => {
    const ave = new GuiaDePapel((_x, z) => z < 0.87 || z > 1.15);
    for (let i = 0; i < 64; i++) {
      ave.actualizar(1 / 30, inicio, 0, 0.2, []);
      expect(ave.z).toBeLessThan(0.87);
    }
    expect(ave.z).toBeGreaterThan(0.6);
    for (let i = 0; i < 48; i++) ave.actualizar(1 / 30, inicio, 0, 0, []);
    expect([ave.salida, ave.avance, ave.x, ave.z]).toEqual([0, 0, 0, 0]);
  });
  it('gira por el arco corto y guarda espacio para las alas al correr en vertical', () => {
    for (const hz of [18, 30, 60, 144]) {
      const ave = new GuiaDePapel(() => true);
      for (let i = 0; i < hz; i++) ave.actualizar(1 / hz, inicio, Math.PI - 0.014, 6.1 / hz, []);
      expect(ave.z).toBeLessThan(-2.51);
      const previo = ave.rumbo;
      for (let i = 0; i < hz; i++) ave.actualizar(1 / hz, inicio, -Math.PI + 0.014, 6.1 / hz, [], 2.95);
      expect(ave.rumbo - previo).toBeCloseTo(0.028, 4);
      expect(ave.z).toBeGreaterThan(-1.1);
      expect(ave.z).toBeLessThan(-0.81);
    }
  });
  it('vuelve al mismo broche al dejar de andar, entrar en un interior o reducir el movimiento', () => {
    const v = persona(80.82, 18.35, false),
      camara = new T.PerspectiveCamera(37, 1.73, 0.5, 175);
    v.position.y = 0.4;
    v.rotation.y = -Math.PI / 2;
    camara.position.set(81, 8, 36);
    const { raiz, actualizar } = orientarPardela(v, 'frontera', camara);
    const broche = raiz.position.clone(),
      talla = raiz.scale.x;
    expect(raiz.parent).toBe(v.mochila);
    expect(raiz.visible).toBe(false);
    for (const motivo of ['parar', 'entrar', 'reducir']) {
      for (let i = 0; i < 26; i++) {
        v.caminar(0.5 * i, 1, 0.27);
        actualizar(0.05, 0.19, [{ x: 75, z: 18.35 }], true, false);
      }
      expect(raiz.scale.x).toBeGreaterThan(talla * 2);
      const punta = raiz.getWorldPosition(new T.Vector3());
      expect(punta.x).toBeLessThan(v.position.x - 2.2);
      expect(punta.y).toBeGreaterThan(v.position.y + 1.25);
      for (let i = 0; i < (motivo === 'parar' ? 22 : 1); i++)
        actualizar(0.05, 0, [], motivo !== 'entrar', motivo === 'reducir');
      expect(raiz.visible).toBe(motivo !== 'entrar');
      expect(raiz.position).toEqual(broche);
      expect(raiz.scale.x).toBe(talla);
    }
  });
  it('solo guarda la elección si se conserva el recuerdo y no equipa el de una partida anterior', () => {
    const cache = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      setItem: (k: string, v: string) => cache.set(k, v),
      getItem: (k: string) => cache.get(k) ?? null,
      removeItem: (k: string) => cache.delete(k),
    });
    try {
      const p = SaveManager.nueva();
      p.pardelaFuera = true;
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.pardelaFuera).toBeUndefined();
      p.inventario.push(PARDELA_PAPEL);
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.pardelaFuera).toBe(true);
      delete p.pardelaFuera;
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.pardelaFuera).toBeUndefined();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
