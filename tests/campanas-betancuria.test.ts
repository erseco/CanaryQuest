import { Group, type MeshStandardMaterial } from 'three';
import { describe, expect, it } from 'vitest';
import { BETANCURIA } from '../src/data/dialogos';
import { santaMaria } from '../src/puerto/sitios/santa-maria';

function campanario() {
  let sonidos = 0;
  const templo = santaMaria({
    escena: new Group(),
    ventanas: [],
    audio: () => {
      sonidos++;
      return undefined;
    },
  });
  const mallas = templo.hitos.find(h => h.nombre === BETANCURIA.torre.nombre)!.superficies;
  const campanas = ([0, 1] as const).map(i => {
    const [yugo, badajo] = mallas.filter(m => m.userData.campana === i);
    return { yugo: yugo.parent!, badajo: badajo.parent!, material: yugo.material as MeshStandardMaterial };
  });
  return { ...templo, campanas, sonidos: () => sonidos };
}

describe('El repique de Santa María', () => {
  it('responde una sola vez por toque y solo se mueve la campana elegida', () => {
    const {
      repicar,
      actualizar,
      campanas: [grave, aguda],
      sonidos,
    } = campanario();
    repicar(0);
    repicar(0);
    actualizar(0.05, true, false);
    expect(sonidos()).toBe(1);
    expect(grave.yugo.rotation.x).toBeGreaterThan(0.1);
    expect(grave.badajo.rotation.x).toBeLessThan(0);
    expect(aguda.yugo.rotation.x).toBe(0);
    repicar(1);
    actualizar(0.05, true, false);
    expect(sonidos()).toBe(2);
    expect(aguda.material.emissiveIntensity).toBeGreaterThan(0);
    actualizar(0.05, false, false);
    expect(aguda.yugo.rotation.x).toBe(0);
    expect(grave.badajo.rotation.x).toBe(0);
    expect(aguda.material.emissiveIntensity).toBe(0);
  });

  it('un mismo repique dura lo mismo a distintas frecuencias y no atraviesa el arco', () => {
    const { repicar, actualizar, campanas, callar } = campanario();
    const posiciones: number[][] = [];
    let giro = 0;
    for (const fps of [20, 30, 60, 120]) {
      for (let n = 0; n < 3 * fps; n++) {
        if (n % (fps / 5) === 0) repicar(0);
        if (n % (fps / 2) === 0) repicar(1);
        actualizar(1 / fps, true, false);
        for (const c of campanas) giro = Math.max(giro, Math.abs(c.yugo.rotation.x));
      }
      posiciones.push(campanas.map(c => c.yugo.rotation.x));
      for (let n = 0; n < 4 * fps; n++) actualizar(1 / fps, true, false);
      for (const c of campanas) expect(c.yugo.rotation.x).toBe(0);
      callar();
    }
    for (const [x, y] of posiciones) {
      expect(x).toBeCloseTo(posiciones[0][0], 5);
      expect(y).toBeCloseTo(posiciones[0][1], 5);
    }
    expect(giro).toBeLessThan(0.73);
  });

  it('responde también sin altavoces y con el balanceo desactivado', () => {
    const {
      repicar,
      actualizar,
      campanas: [, aguda],
    } = campanario();
    repicar(1);
    actualizar(0.05, true, true);
    expect(aguda.material.emissiveIntensity).toBeGreaterThan(0);
    expect(aguda.badajo.rotation.x).toBeCloseTo(0);
    expect(aguda.yugo.rotation.x).toBe(0);
    for (let i = 0; i < 8; i++) actualizar(0.05, true, true);
    expect(aguda.material.emissiveIntensity).toBe(0);
  });
});
