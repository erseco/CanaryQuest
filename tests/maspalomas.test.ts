import { describe, expect, it } from 'vitest';
import * as T from 'three';
import { PUEBLOS } from '../src/data/pueblos';
import { MASPALOMAS } from '../src/data/dialogos';
import { mirarDetalle } from '../src/puerto/encuadre';
import { montarFaro } from '../src/puerto/maspalomas/faro';
import { desmontarPiezas } from '../src/puerto/piezas';
import { destello, FARO, LOSAS } from '../src/puerto/sitios/dunas-plano';

describe('Faro de Maspalomas', () => {
  it('da una luz aislada y otras dos seguidas cada trece segundos, también con pocos fotogramas', () => {
    for (const hz of [15, 30, 60, 144]) {
      const pulsos: number[] = [];
      let previo = 0,
        salto = 0;
      for (let i = 0; i < 39 * hz; i++) {
        const luz = destello(i / hz, false);
        if (luz > 0.5 && previo <= 0.5) pulsos.push(Math.floor(i / hz));
        salto = Math.max(salto, Math.abs(luz - previo));
        previo = luz;
      }
      expect(pulsos).toEqual([0, 5, 8, 13, 18, 21, 26, 31, 34]);
      expect(salto).toBeLessThan(0.59);
    }
    for (const t of [1, 3.8, 4.92, 6, 6.65, 7.99, 9, 10.7, 12.99]) expect(destello(t, false)).toBe(0);
  });
  it('con movimiento reducido la señal se queda fija y sin saltos al repetir el ciclo', () => {
    const valor = destello(0, true);
    expect(valor).toBeGreaterThan(0);
    expect(valor).toBeLessThan(1);
    for (let i = 0; i < 520; i++) expect(destello(i / 20, true)).toBe(valor);
  });
  it('se toca la misma malla en la puerta norte y la torre, con brillo local solo por la noche', () => {
    const escena = new T.Group();
    const { edificio, iluminar } = montarFaro(escena, []);
    const estructura = escena.getObjectByName('faro-de-maspalomas')!;
    escena.updateMatrixWorld(true);
    for (const [x, y, z, dx, dz] of [
      [0, 1.08, -7, 0, 1],
      [4, 9, 0, -1, 0],
    ]) {
      const rayo = new T.Raycaster(new T.Vector3(FARO[0] + x, y + LOSAS, FARO[1] + z), new T.Vector3(dx, 0, dz));
      const d = rayo.intersectObject(edificio)[0].distance;
      expect(d).toBeGreaterThan(1.7);
      expect(d).toBeLessThan(3);
    }
    const lente = estructura.children.find(o => o instanceof T.Mesh && o.geometry instanceof T.LatheGeometry) as T.Mesh<
      T.BufferGeometry,
      T.MeshStandardMaterial
    >;
    const brillo = (t: number, noche: number, reducir = false) => {
      iluminar(t, noche, reducir);
      return lente.material.emissiveIntensity;
    };
    expect(brillo(0.5, 0)).toEqual(brillo(2, 0));
    expect(brillo(0.5, 1)).toBeGreaterThan(brillo(2, 1) + 1);
    expect(brillo(5.5, 1, true)).toEqual(brillo(6.3, 1, true));
    expect(brillo(8.5, 1)).toBeCloseTo(brillo(13.5, 1));
    expect(edificio.geometry.attributes.position.count / 3).toBeLessThan(25000);
    estructura.traverse(o => {
      if (o instanceof T.Mesh && o.material.map) o.material.map.dispose();
    });
    desmontarPiezas(escena);
  });
  it('caben la casa, la veleta y la galería al girar y subir en vertical u horizontal', () => {
    const r = PUEBLOS.dunas.rincones.find(o => o.nombre === MASPALOMAS.faro.nombre)!;
    expect(r.reverso).toBe(MASPALOMAS.faro.reverso);
    const detalle = r.detalle!;
    let borde = 0;
    for (const proporcion of [300 / 753, 390 / 844, 1, 1.8, 2.4]) {
      const c = new T.PerspectiveCamera(37, proporcion, 0.5, 175);
      for (const d of [16, 25.5, 58])
        for (const avance of [0, 0.45, 0.83, 1])
          for (let i = 0; i < 32; i++) {
            mirarDetalle(c, { ...detalle, acercamiento: avance }, (i * Math.PI) / 16, d);
            c.updateMatrixWorld(true);
            const puntos = [
              [0.51, 17.45, 0],
              [-0.51, 17.45, 0],
              [1.68, 13.89, 0],
              [-1.68, 13.89, 0],
              [0, 13.89, 1.68],
              [0, 13.89, -1.68],
            ];
            if (avance === 0) puntos.push([3.56, 0.3, -5.27], [-3.56, 0.3, -5.27], [0, 0.3, 1.67]);
            for (const [x, y, z] of puntos) {
              const q = new T.Vector3(x + FARO[0], y, z + FARO[1]).project(c);
              borde = Math.max(borde, Math.abs(q.x), Math.abs(q.y));
            }
          }
    }
    expect(borde).toBeLessThan(0.944);
    expect(detalle.acercamiento).toBeUndefined();
  });
});
