import { describe, it, expect } from 'vitest';
import {
  RayoDeLaCaleta,
  CHARCOS,
  RUMBOS,
  paso,
  trazar,
  pasos,
  roca,
  distancia,
  type Celda,
} from '../src/sistemas/RayoDeLaCaleta';
import { leerRelieve, VENTANA_DE_LAVA } from '../src/sistemas/VentanaDeLava';
import { SaveManager } from '../src/sistemas/SaveManager';
const avanzar = (j: RayoDeLaCaleta, t = 3, fps = 60) => {
  for (let i = 0; i < Math.ceil(fps * t); i++) j.actualizar(1 / fps);
};
describe('Luz entre los charcos de La Caleta', () => {
  it('exige uno, tres y cinco rebotes, todos reversibles y con una solución por poza', () => {
    for (const [k, c] of CHARCOS.entries()) {
      const soluciones = [];
      for (let s = 0; s < 1 << c.espejos.length; s++) {
        const r = trazar(c, s);
        if (!r.llega) continue;
        soluciones.push(s);
        expect(new Set(r.espejos).size).toBe(1 + 2 * k);
        for (const n of r.rebotes) {
          const a = r.puntos[n - 1],
            b = r.puntos[n],
            d = r.puntos[n + 1];
          expect(Math.abs((b.x - a.x) * (d.x - b.x) + (b.z - a.z) * (d.z - b.z))).toBe(0);
        }
      }
      expect(soluciones).toHaveLength(1);
      expect(soluciones[0] ^ c.inicial).toBe((1 << c.espejos.length) - 1);
    }
  });
  it('llega a cada isla de piedra y vuelve desde cualquier borde sin saltar espejos', () => {
    for (const c of CHARCOS) {
      const accesibles: Celda[] = [];
      for (let z = 0; z < 5; z++)
        for (let x = 0; x < 7; x++) {
          const a = { x, z };
          if (!roca(c, a)) continue;
          accesibles.push(a);
          expect(pasos(c, c.inicio, p => !distancia(p, a))).toBeDefined();
          for (const d of RUMBOS) {
            const b = paso(c, a, d);
            if (!b) continue;
            expect(paso(c, b, { x: -d.x, z: -d.z })).toEqual(a);
            if (distancia(a, b) === 2) expect(c.suelo[z + d.z][x + d.x]).toBe('~');
          }
        }
      for (const e of c.espejos) expect(accesibles.some(a => distancia(a, e) === 1)).toBe(true);
    }
  });
  it('deja la lapa a oscuras mientras el viajero tapa el haz', () => {
    const j = new RayoDeLaCaleta();
    j.tocar({ x: 3, z: 2 });
    avanzar(j);
    expect(j.cercano).toBe(0);
    j.accion();
    avanzar(j);
    expect(j.apartado).toBe(true);
    expect(j.pulso).toBeLessThan(j.luz.puntos.length - 1);
    expect(j.etapa).toBe('jugar');
    j.andar(RUMBOS[3]);
    j.andar();
    avanzar(j);
    expect(j.etapa).toBe('relieve');
    expect(j.notas.filter(n => n === 'concha')).toHaveLength(1);
  });
  it('se resuelve desde los mandos y tocando cada espejo en otro orden', () => {
    for (const fps of [15, 30, 60, 144]) {
      for (const guia of [false, true]) {
        const j = new RayoDeLaCaleta(undefined, guia);
        if (guia) j.ayudar();
        for (const [k, orden] of [[0], [1, 0, 2], [4, 2, 1, 3, 0]].entries()) {
          if (!guia)
            for (const i of orden) {
              j.tocar(j.charco.espejos[i]);
              avanzar(j, 4, fps);
            }
          for (let i = 0; i < 8 && j.jugando; i++) {
            if (!guia) expect(j.apartado).toBe(true);
            j.accion();
            avanzar(j, 4, fps);
          }
          expect(j.etapa).toBe('relieve');
          expect(j.nivel).toBe(k);
          expect(j.notas.includes('salto')).toBe(k > 0);
          j.accion();
        }
        expect(j.etapa).toBe('ventana');
      }
    }
  });
  it('congela la trayectoria en el salto y repite solo el charco actual', () => {
    const j = new RayoDeLaCaleta(1);
    j.tocar({ x: 2, z: 4 });
    avanzar(j);
    j.andar(RUMBOS[0]);
    avanzar(j, 0.15);
    j.pausar();
    expect(j.salto).toBeGreaterThan(0);
    const p = j.viajero;
    j.tocarEspejo(0);
    j.accion();
    avanzar(j);
    expect(j.viajero).toEqual(p);
    j.pausar();
    avanzar(j);
    expect(j.pos).toEqual({ x: 4, z: 4 });
    j.repetir();
    expect(j.nivel).toBe(1);
    expect(j.pos).toEqual(CHARCOS[1].inicio);
  });
  it('reanuda cada relieve y descarta datos inválidos y marcas posteriores al premio', () => {
    const p = SaveManager.nueva();
    try {
      for (const n of [undefined, 0, -1, 0.7, 1, 2, 3, 19]) {
        p.relieves = n;
        SaveManager.guardar(p);
        expect(SaveManager.cargar()?.relieves).toBe(n === 1 || n === 2 ? n : undefined);
      }
      expect(leerRelieve('1')).toBeUndefined();
      p.inventario.push(VENTANA_DE_LAVA);
      p.relieves = 1;
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.relieves).toBeUndefined();
      expect(SaveManager.cargar()?.inventario).toEqual([VENTANA_DE_LAVA]);
    } finally {
      SaveManager.borrar();
    }
  });
});
