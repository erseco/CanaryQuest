import { describe, expect, it } from 'vitest';
import { BufferGeometry, DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { barrancoMogan } from '../src/puerto/sitios/mogan';

function relieve() {
  const caja = new BufferGeometry(), esfera = new BufferGeometry();
  const matas: Vector3[] = [];
  const geo = barrancoMogan({
    formas: { caja, esfera, poste: caja, piramide: caja },
    ventanas: [],
    pieza(forma, _, x, y, z) {
      if (forma === esfera && z < -24) matas.push(new Vector3(x, y, z));
    },
  });
  const terreno = new Mesh(geo, new MeshBasicMaterial({ side: DoubleSide }));
  const rayo = new Raycaster(new Vector3(), new Vector3(0, -1, 0));
  const altura = (x: number, z: number) => {
    rayo.ray.origin.set(x, 32, z);
    return rayo.intersectObject(terreno)[0]?.point.y;
  };
  return { altura, matas };
}

describe('Desembocadura de Mogán', () => {
  it('no se ve océano entre las crestas y queda abierto hacia el espigón', () => {
    const { altura } = relieve();
    for (let x = -44; x <= 44; x += 2) {
      for (let z = -13; z >= -72; z -= 4) expect(altura(x, z)).toBeGreaterThan(-0.84);
      expect(altura(x, 4)).toBeUndefined();
    }
    expect(altura(4, -26)).toBeLessThan(Math.min(altura(-26, -26), altura(26, -26)));
  });

  it('apoya el matorral en las caras inclinadas', () => {
    const { altura, matas } = relieve();
    expect(matas.length).toBeGreaterThan(30);
    for (const p of matas) expect(altura(p.x, p.z)).toBeCloseTo(p.y, 3);
  });
});
