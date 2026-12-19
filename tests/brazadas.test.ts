import { describe, expect, it } from 'vitest';
import { Group, Vector3, Scene, DirectionalLight } from 'three';
import { CHARCOS } from '../src/data/charcos';
import { PISCINAS, Remolque, TOTAL_AMARRES } from '../src/sistemas/Remolque';
import { camaraCharcos } from '../src/puerto/brazadas/camara';
import { escenaBrazadas } from '../src/puerto/brazadas/escena';
import { flotaDeCorcho, nivel } from '../src/puerto/brazadas/flota';
import { desmontarPiezas } from '../src/puerto/piezas';

describe('Brazadas en la maqueta del Golfo', () => {
  it('incluye los tres bordes y acierta al tocar cada objetivo en los dos sentidos del móvil', () => {
    const vista = camaraCharcos();
    for (const [w, h, an, al] of [
      [320, 568, 304, 298],
      [390, 844, 371, 581],
      [568, 320, 546, 182],
      [844, 390, 808, 262],
      [1440, 900, 1411, 692],
      [710, 717, 663, 540],
    ]) {
      const libre = { x: w * 0.5, y: h * 0.472, w: an, h: al };
      for (const [i, p] of PISCINAS.entries()) {
        vista.encuadrar(i, w, h, libre);
        const proyectar = (x: number, z: number) => {
          const q = new Vector3(x, nivel(i), z).project(vista.camara);
          return [((q.x + 1) * w) / 2, ((1 - q.y) * h) / 2];
        };
        for (const [x, z] of [...CHARCOS[p.vaso], p.salida, p.bote, ...p.aros]) {
          const [u, v] = proyectar(x, z);
          expect(Math.abs(u - libre.x)).toBeLessThan(an / 2);
          expect(Math.abs(v - libre.y)).toBeLessThan(al / 2);
          const tocar = vista.tocar(u, v, [999, 999])!;
          expect(tocar[0]).toBeCloseTo(x, 7);
          expect(tocar[1]).toBeCloseTo(z, 7);
        }
        const [a, b] = vista.direccion(1, 0),
          [x, z] = p.salida;
        expect(proyectar(x + a, z + b)[0]).toBeGreaterThan(proyectar(x, z)[0]);
        const [u, v] = vista.direccion(0, 1);
        expect(proyectar(x + u, z + v)[1]).toBeGreaterThan(proyectar(x, z)[1]);
      }
    }
  });
  it('permite volver desde cada charco y reutiliza los cascos del paseo', () => {
    const exterior = new Group(),
      escena = new Scene(),
      sol = new DirectionalLight(),
      viajero = new Group();
    escena.add(exterior, viajero, sol);
    const corchos = flotaDeCorcho(exterior);
    const inicio = escena.children.slice();
    for (let n = 0; n < TOTAL_AMARRES; n++) {
      const j = new Remolque(n);
      const m = escenaBrazadas({ escena, sol, viajero, corchos, animar: () => {} });
      j.guiar();
      j.avanzar(0.1);
      m.pintar(j, 0.1, 640, 420, { x: 320, y: 214, w: 572, h: 246 });
      expect(viajero.visible).toBe(false);
      expect(corchos.activa).toBe(j.tramo);
      expect(corchos.figuras[j.tramo].position.x).toBe(j.barco.x);
      m.cerrar();
      expect(corchos.activa).toBe(-1);
      expect(corchos.figuras.every(o => o.parent === exterior)).toBe(true);
      expect(viajero.visible).toBe(true);
      expect(escena.children).toEqual(inicio);
    }
    desmontarPiezas(exterior);
  });
});
