import { describe, expect, it } from 'vitest';
import * as T from 'three';
import { escenaFotosub } from '../src/puerto/fondoFotosub';
import {
  ALTO_FOTO, ESPECIES, LENTE, LENTES, TOLERANCIA_FOTO, proyectarAgua, silueta,
} from '../src/sistemas/Fotosub';

describe('Visor del centro de buceo', () => {
  it('admite los giros sin cortar aletas, incluso en el límite del enfoque', () => {
    const fondo = escenaFotosub();
    const p = new T.Vector3();
    try {
      for (const especie of ESPECIES) {
        const lente = LENTE[especie], ancho = LENTES[lente];
        const pez = fondo.escena.getObjectByName(especie)!;
        let horizontal = 0, vertical = 0;
        for (let i = 0; i < 76; i++) {
          const t = i * 0.157;
          const { x, v } = silueta(especie, t);
          fondo.pintar({ x, v, t, lente }, 390, 844, 363, 280);
          pez.updateMatrixWorld();
          pez.traverse(o => {
            if (!(o instanceof T.Mesh)) return;
            const puntos = o.geometry.attributes.position;
            for (let j = 0; j < puntos.count; j++) {
              p.fromBufferAttribute(puntos, j).applyMatrix4(o.matrixWorld);
              horizontal = Math.max(horizontal, Math.abs(p.x - x));
              vertical = Math.max(vertical, Math.abs(proyectarAgua(p.y, p.z) - v));
            }
          });
        }
        expect(horizontal / ancho + TOLERANCIA_FOTO).toBeLessThan(0.5);
        expect(vertical / ancho + TOLERANCIA_FOTO).toBeLessThan(ALTO_FOTO / 2);
      }
    } finally { fondo.destruir(); }
    expect(fondo.escena.children).toHaveLength(0);
  });

  it('reproduce el mismo centro y la misma escala de una foto al cambiar de formato', () => {
    const fondo = escenaFotosub();
    const { camara } = fondo;
    const toma = { x: 2.718, v: 1.49, t: 0.243, lente: LENTE.pejeverde };
    try {
      for (const [w, h, cy, libre] of [[320, 568, 244, 372], [844, 390, 164, 220], [1440, 900, 391, 633]]) {
        const marco = fondo.marco(w, libre);
        fondo.pintar(toma, w, h, cy, marco);
        const px = w / (camara.right - camara.left);
        expect((toma.x - camara.left) * px).toBeCloseTo(w / 2);
        expect((camara.top - toma.v) * px).toBeCloseTo(cy);
        expect(px * LENTES[toma.lente]).toBeCloseTo(marco);
        expect(marco * ALTO_FOTO).toBeLessThan(libre);
        expect(marco).toBeLessThan(w);
      }
    } finally { fondo.destruir(); }
  });
});
