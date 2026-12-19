import { describe, expect, it, vi } from 'vitest';
import * as T from 'three';
import { AVES, FOTOS_POR_AVE, TIRA, TIRADA, Rafagas, recuperarRafagas, vueloDeCosta } from '../src/sistemas/Rafagas';
import { SaveManager } from '../src/sistemas/SaveManager';
import { NIVEL_MAR } from '../src/puerto/oleaje';
import { desmontarPiezas } from '../src/puerto/piezas';
import { apuntarTeleobjetivo, camaraDeSalmor, lado } from '../src/puerto/salmor/camara';
import { aveDeSalmor } from '../src/puerto/salmor/plumaje';

function fotografiar(j: Rafagas) {
  const { u, v } = j.blanco;
  j.apuntar(u, v);
  return j.disparar();
}
function completar() {
  const j = new Rafagas([], true);
  for (const a of AVES) {
    expect(j.ave).toBe(a);
    expect(fotografiar(j)).toBe('foto');
    expect(fotografiar(j)).toBe('foto');
    expect(fotografiar(j)).toBe('serie');
    if (!j.lleno) j.continuar();
  }
  return j;
}
describe('Tres vuelos de Salmor', () => {
  it('exige seguir al ave y cambiar de encuadre para sacar otra foto', () => {
    const j = new Rafagas();
    expect(j.disparar()).toBe('fuera');
    expect(fotografiar(j)).toBe('foto');
    expect(j.disparar()).toBe('seguir');
    for (let i = 0; i < 420; i++) {
      j.avanzar(0.087);
      j.disparar();
    }
    expect(j.fotos).toHaveLength(1);
  });
  it('se puede disparar en movimiento, incluso con pocos fotogramas', () => {
    for (const dt of [1 / 60, 1 / 12, 1 / 4]) {
      const j = new Rafagas();
      for (let i = 0; i < 62 / dt && !j.lleno; i++) {
        j.avanzar(dt);
        const { u, v } = j.blanco;
        const mover = (n: number) => (Math.abs(n) < 0.043 ? 0 : Math.sign(n));
        j.mover(mover(u - j.x), mover(v - j.y), Math.min(0.097, dt));
        if (j.disparar() === 'serie' && !j.lleno) j.continuar();
      }
      expect(j.fotos).toHaveLength(TIRADA);
      expect(recuperarRafagas(j.fotos)).toEqual(j.fotos);
    }
  });
  it('la guía inmoviliza el ave y distingue encuadrar de hacer la foto', () => {
    const j = new Rafagas();
    j.guiar();
    for (let k = 0; k < TIRADA; k++) {
      const t = j.t;
      j.avanzar(18);
      expect(j.t).toBe(t);
      expect(j.disparar()).toBe('mover');
      const serie = (k + 1) % FOTOS_POR_AVE === 0;
      expect(j.disparar()).toBe(serie ? 'serie' : 'foto');
      if (serie && !j.lleno) j.continuar();
    }
    j.ver(1);
    expect(j.viendo).toBe(7);
    expect(j.disparar()).toBe('lleno');
    const antes = j.fotos;
    j.continuar();
    expect(antes).toHaveLength(9);
    expect(j.fotos).toEqual([]);
  });
  it('conserva cada exposición y descarta tomas dañadas o repetidas', () => {
    const { fotos } = completar();
    for (let i = 0; i < TIRADA; i++) {
      const copia = fotos.slice(0, i);
      const j = new Rafagas(copia);
      expect(j.ave).toBe(AVES[Math.floor(i / 3)]);
      expect(j.lista).toBe(true);
      fotografiar(j);
      expect(j.fotos).toHaveLength(i + 1);
      expect(copia).toHaveLength(i);
    }
    for (const invalida of [NaN, Infinity, -5, '4', {}, null, 0]) expect(recuperarRafagas([0, invalida, 4])).toEqual([0]);
    expect(recuperarRafagas([...fotos, 9])).toEqual(fotos);
  });
  it('recupera el carrete e impide abrir una tira sin fotos válidas', () => {
    const cache = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      setItem: (k: string, v: string) => cache.set(k, v),
      getItem: (k: string) => cache.get(k) ?? null,
      removeItem: (k: string) => cache.delete(k),
    });
    try {
      const p = SaveManager.nueva();
      const { fotos } = completar();
      p.rafagas = fotos;
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.inventario).toContain(TIRA);
      p.inventario = [TIRA, 'queso'];
      p.rafagas = fotos.slice(0, 5);
      SaveManager.guardar(p);
      const v = SaveManager.cargar()!;
      expect(v.inventario).toEqual(['queso']);
      expect(v.rafagas).toEqual(p.rafagas);
      expect(new Rafagas(v.rafagas).ave).toBe('petrel');
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it('sitúa la mira sobre el cuerpo y mantiene las puntas de las alas por encima del mar', () => {
    const cam = new T.PerspectiveCamera();
    let error = 0,
      y = Infinity,
      margen = 1;
    for (const a of AVES) {
      const pajaro = aveDeSalmor(a);
      const alas = pajaro.g.children.filter(c => c instanceof T.Mesh && c.children.length);
      expect(alas).toHaveLength(2);
      for (const [w, h, libre] of [
        [390, 844, 522],
        [544, 300, 107],
        [1440, 820, 536],
      ]) {
        const m = { x: w * 0.5, y: h * 0.47, w: w - 20, h: libre };
        for (let i = 0; i < 251; i++) {
          const t = i * 0.063;
          const v = apuntarTeleobjetivo(cam, a, t, m, w, h);
          pajaro.posar(v, false);
          pajaro.g.updateMatrixWorld(true);
          const p = pajaro.g.position.clone().project(cam);
          error = Math.max(
            error,
            Math.abs(((p.x + 1) * w) / 2 - m.x - v.u * lado(m)),
            Math.abs(((1 - p.y) * h) / 2 - m.y - v.v * lado(m)),
          );
          for (const ala of alas) {
            const punta = new T.Vector3(0.303, -0.066, -0.104).applyMatrix4(ala.children[0].matrixWorld);
            y = Math.min(y, punta.y);
            punta.project(cam);
            margen = Math.min(margen, m.w / 2 - Math.abs((punta.x * w) / 2), m.h / 2 - Math.abs((1 - punta.y) * h * 0.5 - m.y));
          }
        }
      }
      desmontarPiezas(pajaro.g);
    }
    expect(error).toBeLessThan(0.001);
    expect(y).toBeGreaterThan(NIVEL_MAR);
    expect(margen).toBeGreaterThan(0);
  });
  it('la mochila usa el instante guardado y al cerrar no deja aves en la costa', () => {
    const j = completar();
    const escena = new T.Scene();
    const modelo = camaraDeSalmor({ escena, mar: () => {} });
    const marco = { x: 300, y: 150, w: 580, h: 210 };
    for (let k = 0; k < TIRADA; k++) {
      j.viendo = k;
      modelo.dibujar(j, marco, 600, 320, false);
      const pose = vueloDeCosta(j.ave, j.fotos[k]);
      expect(escena.children[0].children[0].position.toArray()).toEqual([pose.x, pose.y, pose.z]);
      modelo.dibujar(j, marco, 600, 320, true);
      expect(escena.children).toHaveLength(0);
    }
    modelo.dibujar(j, marco, 600, 320, false);
    modelo.cerrar();
    expect(escena.children).toHaveLength(0);
  });
});
