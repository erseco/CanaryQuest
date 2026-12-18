import { describe, expect, it } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { PUEBLOS } from '../src/data/pueblos';
import { mirarDetalle } from '../src/puerto/encuadre';
import { vencejo, vueloDeLaVilla } from '../src/puerto/vencejo';

describe('Vencejos en la villa', () => {
  it('el ocho se cierra sin saltos y las tres aves pasan separadas sobre el tejado', () => {
    const vuelo = vueloDeLaVilla(), aves = [vencejo(), vencejo(), vencejo()];
    const anterior = new Vector3();
    let salto = 0, distancia = Infinity, torre = Infinity, baja = Infinity;
    for (let k = 0; k < 970; k++) {
      const t = k / 30;
      for (const [i, a] of aves.entries()) {
        vuelo.colocar(a, t, i);
        const { x, y, z } = a.cuerpo.position;
        baja = Math.min(baja, y);
        if (y < 11.6) torre = Math.min(torre, Math.hypot(x - 2.95, z + 3));
        for (let j = 0; j < i; j++)
          distancia = Math.min(distancia, aves[j].cuerpo.position.distanceTo(a.cuerpo.position));
      }
      if (k) salto = Math.max(salto, anterior.distanceTo(aves[0].cuerpo.position));
      anterior.copy(aves[0].cuerpo.position);
    }
    expect(salto).toBeLessThan(0.31);
    expect(distancia).toBeGreaterThan(1.5);
    expect(torre).toBeGreaterThan(3);
    expect(baja).toBeLessThan(7.5);
  });

  it('las puntas de las alas caben en el primer plano incluso al acercar el zoom', () => {
    const v = vueloDeLaVilla(), ave = vencejo();
    const r = PUEBLOS.valverde.rincones.find(p => p.detalle?.tema === 'vencejo')!;
    const detalle = { ...r.detalle! };
    let borde = 0;
    for (const aspecto of [390 / 844, 1, 844 / 390]) {
      const camara = new PerspectiveCamera(37, aspecto, 0.5, 175);
      const punto = new Vector3();
      for (let k = 0; k < 140; k++) {
        v.colocar(ave, k / 9, 0);
        ave.cuerpo.updateMatrixWorld(true);
        Object.assign(detalle, ave.cuerpo.position);
        for (const angulo of [r.vista!, detalle.segunda]) {
          mirarDetalle(camara, detalle, angulo, 16);
          camara.updateMatrixWorld(true);
          for (const m of ave.superficies) {
            const p = m.geometry.getAttribute('position');
            for (let i = 0; i < p.count; i += 3) {
              punto.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).project(camara);
              borde = Math.max(borde, Math.abs(punto.x), Math.abs(punto.y));
            }
          }
        }
      }
    }
    expect(borde).toBeLessThan(0.96);
  });
});
