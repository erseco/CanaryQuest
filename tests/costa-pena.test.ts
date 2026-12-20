import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import * as T from 'three';
import { CHARCOS } from '../src/data/charcos';
import { EJE_SENDERO, MIRADORES } from '../src/puerto/sitios/sendero-plano';
import { paisaje } from '../src/puerto/pena/golfo';
import { HOTEL, MAR, ORILLA, enMaceta, enCamino, paseo } from '../src/puerto/pena/litoral';
import { desmontarPiezas } from '../src/puerto/piezas';

describe('El litoral desde La Peña', () => {
  let valle: ReturnType<typeof paisaje>;
  const rayo = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0));
  const capas = (x: number, z: number) => {
    rayo.ray.origin.set(x, 18, z);
    return rayo
      .intersectObjects(valle.escena.children)
      .filter(r => !!r.face)
      .map(r => r.point.y);
  };
  beforeAll(() => {
    const formas = {
      esfera: new T.IcosahedronGeometry(1, 0),
      caja: new T.BoxGeometry(),
      poste: new T.CylinderGeometry(0.48, 0.55, 1, 9),
    };
    let n = 684;
    const azar = () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
    valle = paisaje({ formas, azar });
    Object.values(formas).forEach(f => f.dispose());
    valle.actualizar(1, false);
    valle.escena.updateMatrixWorld(true);
  });
  afterAll(() => {
    valle.escena.traverse(o => {
      if (o instanceof T.Points) {
        o.geometry.dispose();
        o.material.dispose();
      }
    });
    desmontarPiezas(valle.escena);
  });
  it('conserva el agua de los tres vasos a la vista por encima de la roca y del paseo', () => {
    expect(CHARCOS).toHaveLength(3);
    for (const vaso of CHARCOS) {
      const centro = vaso.reduce<[number, number]>(
        ([x, z], [a, b]) => [x + a / vaso.length, z + b / vaso.length],
        [0, 0],
      );
      const [x, , z] = enMaceta(centro);
      const [agua, fondo] = capas(x, z);
      expect(agua).toBeCloseTo(ORILLA + 0.028, 4);
      expect(fondo).toBeCloseTo(ORILLA, 4);
    }
  });
  it('sigue las curvas y los ocho miradores con dos pérgolas sobre la pasarela', () => {
    for (const [u] of EJE_SENDERO) {
      const [x, y, z] = paseo(u);
      expect(Math.abs(capas(x, z)[0] - y)).toBeLessThan(0.035);
    }
    expect(MIRADORES).toHaveLength(8);
    let cubiertos = 0;
    for (const m of MIRADORES) {
      const [x, y, z] = enCamino(m.x, m.parada.z, m.y);
      const niveles = capas(x, z);
      expect(
        niveles.some(h => Math.abs(h - y) < 0.018),
        m.id,
      ).toBe(true);
      const techo = niveles[0] > y + 0.6;
      expect(techo, m.id).toBe(m.sombra);
      if (techo) cubiertos++;
    }
    expect(cubiertos).toBe(2);
  });
  it('encadena los ocho peldaños del muelle sin enterrarlos en la cimentación', () => {
    const alturas = Array.from({ length: 8 }, (_, i) => capas(HOTEL.x, HOTEL.z + 1.616 + i * 0.131)[0]);
    expect(alturas[0]).toBeGreaterThan(MAR + 1.48);
    for (let i = 1; i < alturas.length; i++) expect(alturas[i - 1] - alturas[i]).toBeCloseTo(0.058, 4);
    expect(alturas[7]).toBeGreaterThan(capas(HOTEL.x, HOTEL.z + 2.724)[0]);
  });
  it('detiene las rompientes sin apagar las ventanas al reducir el movimiento', () => {
    const espuma = valle.escena.getObjectByName('Rompientes de El Golfo')!;
    const vidrios = valle.escena.getObjectByName('Ventanas de Puntagrande') as T.Mesh<
      T.BufferGeometry,
      T.MeshStandardMaterial
    >;
    valle.actualizar(1, false, 0);
    const p = espuma.position.clone();
    expect(vidrios.material.emissiveIntensity).toBe(0);
    valle.actualizar(1, false, 1);
    expect(espuma.position.distanceTo(p)).toBeGreaterThan(0.03);
    valle.actualizar(1, true, 1);
    p.copy(espuma.position);
    valle.actualizar(2, true, 1);
    expect(espuma.position.equals(p)).toBe(true);
    expect(vidrios.material.emissiveIntensity).toBeGreaterThan(1);
  });
});
