import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { Camion, CESTOS } from '../src/sistemas/Camion';
import { escenaCamion } from '../src/puerto/mudada/escena';

describe('Visibilidad al empezar la mudada', () => {
  it('la indicación y la caja quedan en la pista al reanudar con cualquier cesto', () => {
    const m = escenaCamion();
    try {
      const senal = m.escena.getObjectByName('Indicador')!;
      const caja = m.escena.getObjectByName('Camión de lata')!;
      for (const [w, h, x, y, ancho, alto] of [
        [568, 320, 175, 160, 338, 308],
        [390, 844, 195, 386, 366, 636],
        [1440, 900, 720, 425, 1380, 690],
      ]) for (let n = 0; n <= CESTOS.length; n++) {
        const j = new Camion(n, true);
        m.pintar(j, 0, w, h, { x, y, w: ancho, h: alto });
        m.escena.updateMatrixWorld(true);
        for (const p of [
          new Vector3(0, 0.31, 0).applyMatrix4(senal.matrixWorld),
          new Vector3(0, 0.32, 1.29).applyMatrix4(caja.matrixWorld),
        ]) {
          p.project(m.camara);
          expect(Math.abs(w * (1 + p.x) / 2 - x)).toBeLessThan(ancho / 2);
          expect(Math.abs(h * (1 - p.y) / 2 - y)).toBeLessThan(alto / 2);
        }
      }
    } finally {
      m.destruir();
    }
  });
});
