import { describe, it, expect, vi } from 'vitest';
import { Vector3 } from 'three';
import { RondaCanes } from '../src/sistemas/RondaCanes';
import {
  CHAPA,
  ANCHO,
  FILAS,
  PASOS,
  PLAZAS,
  col,
  fila,
  caminoCan,
  distanciasCanes,
  avanzarCan,
  inicioCanes,
  recuperarCanes,
  otro,
  type Pareja,
} from '../src/sistemas/ParejasSantaAna';
import { SaveManager } from '../src/sistemas/SaveManager';
import { maquetaDeRonda } from '../src/puerto/vegueta/ronda/maqueta';

describe('El sueño de los perros de Santa Ana', () => {
  it('exige mantener la luna para que Lumbre pueda cruzar la reja', () => {
    const j = new RondaCanes(),
      [sol, luna] = j.datos.meta;
    j.cambiar();
    j.ir(sol);
    expect(j.paso).toBeUndefined();
    expect(j.aviso).toBe('reja');
    j.cambiar();
    j.ir(luna);
    j.actualizar(0.485);
    expect(j.paso?.bruma).toBe(true);
    j.actualizar(2);
    expect(j.activa(1)).toBe(true);
    j.cambiar();
    j.ir(sol);
    j.actualizar(2);
    expect(j.salida).toBe(true);
    expect(j.guardado).toEqual(inicioCanes(1));
  });
  it('no cambia de perro en el aire ni guarda dentro de la acequia', () => {
    const j = new RondaCanes(inicioCanes(1));
    j.ir(j.datos.meta[0]);
    j.actualizar(0.54);
    expect(j.paso?.salto).toBe(true);
    const origen = j.guardado;
    j.detener();
    j.actualizar(25);
    j.cambiar();
    expect(j.turno).toBe(0);
    expect(j.guardado).toEqual(origen);
    expect(new RondaCanes(origen).patas).toEqual([42, 46]);
    j.detener();
    j.accion();
    expect(j.turno).toBe(0);
    j.actualizar(0.39);
    expect(j.turno).toBe(1);
    expect(j.patas).toEqual([24, 46]);
    j.ir(j.datos.meta[1]);
    expect(j.aviso).toBe('agua');
  });
  it('conserva los dos relevos intermedios en el último patio y no exige caminar por el agua', () => {
    const j = new RondaCanes(inicioCanes(3));
    const { meta, losa } = j.datos;
    const s = losa.indexOf('s'),
      m = losa.indexOf('m');
    j.ir(meta[0]);
    expect(j.aviso).toBe('reja');
    j.ir(s);
    j.actualizar(5);
    j.cambiar();
    j.ir(meta[1]);
    expect(j.paso).toBeUndefined();
    j.ir(m);
    j.actualizar(5);
    expect(j.activa(1)).toBe(true);
    j.cambiar();
    j.ir(meta[0]);
    j.actualizar(5);
    expect(j.llego(0)).toBe(true);
    j.cambiar();
    j.ir(meta[1]);
    j.actualizar(5);
    expect(j.fin).toBe(true);
    expect(j.sonidos.filter(s => s === 'fin')).toHaveLength(1);
  });
  it('impide solaparse, salir por un lateral y aterrizar en una jardinera', () => {
    const p = PLAZAS[0];
    expect(avanzarCan(p, 0, 9, 25, -1)).toBe(-1);
    expect(avanzarCan(p, 1, 17, 37, 1)).toBe(-1);
    expect(avanzarCan(p, 1, 21, 23, 1)).toBe(-1);
    expect(avanzarCan(PLAZAS[1], 0, 43, 46, -ANCHO)).toBe(-1);
    expect(caminoCan(p, 1, 19, 37, 22)).toEqual([20, 21, 23]);
  });
  it('siempre se puede desandar y encontrar una salida tras cualquier paso legal', () => {
    const n = ANCHO * FILAS;
    for (const [plaza, p] of PLAZAS.entries()) {
      expect(p.losa).toHaveLength(n);
      expect(recuperarCanes(inicioCanes(plaza))).toBeDefined();
      const d = distanciasCanes(p);
      let problemas = 0;
      for (let id = 0; id < d.length; id++) {
        if (d[id] < 0) continue;
        const par: Pareja = [Math.floor(id / n), id % n];
        let salida = d[id] === 0;
        for (const a of [0, 1] as const)
          for (const dir of PASOS) {
            const otroPerro = par[otro(a)],
              b = avanzarCan(p, a, par[a], otroPerro, dir);
            if (b < 0) continue;
            const dif = d[a === 0 ? b * n + otroPerro : otroPerro * n + b];
            if (dif < 0 || avanzarCan(p, a, b, otroPerro, -dir) !== par[a]) problemas++;
            if (dif === d[id] - 1) salida = true;
          }
        if (!salida) problemas++;
      }
      expect(problemas).toBe(0);
    }
  });
  it.each([0.011, 0.033, 0.146])('la guía admite pasos de %s segundos y una pausa entre relevos', dt => {
    for (let i = 0; i < PLAZAS.length; i++) {
      const j = new RondaCanes(inicioCanes(i), true);
      for (let k = 0; k < 8 && !j.salida; k++) {
        expect(j.pista?.pasos.length).toBeGreaterThan(0);
        j.accion();
        for (let n = 0; n < 550 && !j.quieto; n++) j.actualizar(dt);
        if (!j.salida) {
          j.detener();
          j.detener();
        }
      }
      expect(j.salida).toBe(true);
      expect(j.fin).toBe(i === PLAZAS.length - 1);
    }
  });
  it('reconstruye la pareja de la partida sin tocar guardados antiguos ni otorgar premios por datos inválidos', () => {
    const cache = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      setItem: (k: string, v: string) => cache.set(k, v),
      getItem: (k: string) => cache.get(k) ?? null,
      removeItem: (k: string) => cache.delete(k),
    });
    try {
      const p = SaveManager.nueva();
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.canes).toBeUndefined();
      p.canes = inicioCanes(3);
      p.canes.patas = [5, 25];
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.canes).toEqual(p.canes);
      for (const patas of [
        [5, 5],
        [5, 4],
        [-1, 1],
        [9, 9.5],
        [28, 1],
      ] as Pareja[]) {
        p.canes.patas = patas;
        SaveManager.guardar(p);
        const q = SaveManager.cargar()!;
        expect(q.canes).toBeUndefined();
        expect(q.inventario).not.toContain(CHAPA);
      }
      p.canes = inicioCanes(2);
      p.inventario.push(CHAPA);
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.canes).toBeUndefined();
      expect(SaveManager.cargar()?.inventario).toContain(CHAPA);
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it('convierte toques en la luna y el sol usando el espacio libre real del diálogo', () => {
    for (const [w, h, ancho] of [
      [320, 568, 304],
      [844, 390, 589],
      [1024, 728, 944],
    ]) {
      const j = new RondaCanes(),
        m = maquetaDeRonda(j);
      const marco = { x: ancho / 2 + 6, y: h * 0.468, w: ancho, h: h * 0.703 };
      const tocar = (celda: number, y: number) => {
        m.presentar(0.1, w, h, marco, true);
        const u = new Vector3(col(celda), y, fila(celda)).project(m.camara);
        const x = ((u.x + 1) * w) / 2,
          z = ((1 - u.y) * h) / 2;
        expect(Math.abs(x - marco.x)).toBeLessThan(ancho / 2);
        expect(Math.abs(z - marco.y)).toBeLessThan(marco.h / 2);
        m.tocar(x, z);
        j.actualizar(2);
      };
      // El toque detrás de un perro sobre el pedestal no da el relevo.
      tocar(j.datos.meta[1], 0.18);
      tocar(j.patas[0], 0.57);
      tocar(j.datos.meta[1] - ANCHO, 0);
      expect(j.turno).toBe(0);
      tocar(j.datos.meta[0], 0.18);
      expect(j.salida).toBe(true);
      m.destruir();
      expect(m.escena.children).toHaveLength(0);
    }
  });
});
