import { describe, expect, it } from 'vitest';
import { Group, Vector3, Scene, DirectionalLight, Mesh } from 'three';
import { CHARCOS } from '../src/data/charcos';
import { PISCINAS, Remolque, TOTAL_AMARRES } from '../src/sistemas/Remolque';
import { boyas } from '../src/puerto/brazadas/boyas';
import { camaraCharcos } from '../src/puerto/brazadas/camara';
import { escenaBrazadas } from '../src/puerto/brazadas/escena';
import { nadador } from '../src/puerto/brazadas/nadador';
import { barquito, flotaDeCorcho, nivel } from '../src/puerto/brazadas/flota';
import { desmontarPiezas } from '../src/puerto/piezas';

describe('Brazadas en la maqueta del Golfo', () => {
  it('el centro y las dos alas de la flecha envían al bote o al aro incluso al cabecear', () => {
    const equipo = new Group();
    const { marcar, flecha } = boyas(equipo),
      vista = camaraCharcos(flecha);
    for (const [w, h] of [
      [320, 568],
      [844, 390],
      [1440, 900],
    ]) {
      const ventana = { x: w * 0.5, y: h * 0.46, w: w * 0.95, h: h * 0.67 };
      for (let n = 0; n < TOTAL_AMARRES; n++) {
        const j = new Remolque(n);
        vista.encuadrar(j.tramo, w, h, ventana);
        for (const t of [0, 0.28, 0.81]) {
          marcar(j, nivel(j.tramo), t, t === 0, vista.camara);
          for (const [x, y] of [
            [0, 0.057],
            [0.209, 0.151],
            [-0.209, 0.151],
            [0, -0.116],
            [0, 0.237],
          ]) {
            const q = flecha.localToWorld(new Vector3(x, y, 0.021)).project(vista.camara);
            const d = vista.tocar(((q.x + 1) * w) / 2, ((1 - q.y) * h) / 2, j.objetivo);
            expect(d).toEqual(j.objetivo);
          }
        }
      }
    }
    desmontarPiezas(equipo);
  });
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
  it('tras girar hacia el correíllo, las gafas y la cabeza quedan fuera del casco', () => {
    const j = new Remolque(8, true);
    j.paso(0, 1);
    j.paso(-1, 0);
    const modelo = nadador(), casco = barquito(j.tramo);
    const e = j.piscina.escala, { x, z } = j.barco;
    const quieto = JSON.stringify(j);
    const p = new Vector3();
    const vertices = casco.geometry.attributes.position;
    let radio = 0, margen = Infinity;
    for (let i = 0; i < vertices.count; i++)
      radio = Math.max(radio, p.fromBufferAttribute(vertices, i).length());
    for (const t of [0, 0.63, 1.84]) {
      modelo.colocar(j, 0, t);
      modelo.raiz.updateMatrixWorld(true);
      modelo.cabeza.traverse(o => {
        if (!(o instanceof Mesh)) return;
        const puntos = o.geometry.attributes.position;
        for (let i = 0; i < puntos.count; i++) {
          p.fromBufferAttribute(puntos, i).applyMatrix4(o.matrixWorld);
          margen = Math.min(margen, Math.hypot(p.x - x, p.z - z) / e - radio);
        }
      });
    }
    expect(Number.isFinite(margen)).toBe(true);
    expect(margen).toBeGreaterThan(0.02);
    expect(JSON.stringify(j)).toBe(quieto);
    desmontarPiezas(casco);
    desmontarPiezas(modelo.raiz);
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
