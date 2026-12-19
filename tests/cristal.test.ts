import { expect, it } from 'vitest';
import { Vector3 } from 'three';
import { Linterna, MUESCA } from '../src/sistemas/Linterna';
import { escenaLinterna } from '../src/puerto/linterna/escena';

it('un toque en el cristal elevado elige su panel aunque haya otro justo al lado', () => {
  const modelo = escenaLinterna();
  for (const [w, h, ancho, alto] of [[390, 844, 378, 641], [568, 320, 320, 308]]) {
    const zona = { x: 6 + ancho / 2, y: h / 2, w: ancho, h: alto };
    for (const lentes of [[0, 1, 4, 11], [0, 2, 3, 4], [0, 8, 9, 10]]) {
      const j = new Linterna({ lentes, tramo: -1 });
      modelo.pintar(j, 0, w, h, zona, true);
      for (let i = 1; i < 4; i++) {
        const a = lentes[i] * MUESCA;
        for (const [r, y, d] of [[1.248, 0.78, -0.125], [1.248, 0.88, 0], [1.248, 0.78, 0.125], [2.104, 0.417, 0]]) {
          const p = new Vector3(r * Math.sin(a) + d * Math.cos(a), y, -r * Math.cos(a) + d * Math.sin(a))
            .project(modelo.camara);
          const toque = modelo.muesca((1 + p.x) * w / 2, (1 - p.y) * h / 2, true);
          expect(toque?.placa).toBe(i);
        }
      }
    }
  }
  modelo.destruir();
});
