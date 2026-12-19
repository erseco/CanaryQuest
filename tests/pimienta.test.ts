import { describe, expect, it } from 'vitest';
import { Box3, Group, Vector3 } from 'three';
import { PUEBLOS } from '../src/data/pueblos';
import { pimienta } from '../src/puerto/sitios/pimienta';

const plaza = new Vector3(5.816, 0, 5.316);
const visita = () => ({ ...PUEBLOS.betancuria.rincones.find(r => r.detalle?.tema === 'pimienta')!.detalle! });

describe('Pimienta en la plaza', () => {
  it('flexiona las patas, salva el borde y apoya las cuatro pezuñas en el fardo', () => {
    for (const fps of [20, 30, 60, 120]) {
      const { raiz, patas, actualizar } = pimienta({ escena: new Group() });
      const p = visita();
      const previo = raiz.position.clone();
      let salto = 0,
        altura = 0,
        minimo = 0;
      const caja = new Box3();
      for (let i = 0; i < fps * 1.6; i++) {
        actualizar(1 / fps, plaza, false, p, true);
        raiz.updateMatrixWorld(true);
        const { x, y, z } = raiz.position;
        salto = Math.max(salto, previo.distanceTo(raiz.position));
        altura = Math.max(altura, y);
        previo.copy(raiz.position);
        for (const pata of patas) {
          caja.setFromObject(pata.cana, true);
          minimo = Math.min(minimo, caja.min.y - (caja.max.x > 5.5525 ? 0.417 : 0));
        }
        expect([p.x, p.z]).toEqual([x, z]);
      }
      expect(altura).toBeGreaterThan(0.65);
      expect(minimo).toBeGreaterThan(-0.002);
      expect(salto * fps).toBeLessThan(3.91);
      for (const pata of patas) expect(caja.setFromObject(pata.cana, true).min.y).toBeCloseTo(0.417, 3);
    }
  });

  it('conserva la posición al abrir el diálogo durante un salto y puede cambiar a movimiento reducido', () => {
    const { raiz, actualizar } = pimienta({ escena: new Group() });
    const p = visita();
    const origen = raiz.position.clone();
    for (let i = 0; i < 161; i++) actualizar(0.05, plaza, false);
    const aire = raiz.position.clone();
    expect(aire.y).toBeGreaterThan(0.46);
    actualizar(0.05, plaza, false, p);
    expect(raiz.position.distanceTo(aire)).toBeLessThan(0.18);
    actualizar(0.05, plaza, true, p);
    expect(raiz.position).toEqual(origen);
    actualizar(0.05, plaza, true, p, true);
    const fardo = raiz.position.clone();
    expect(fardo.y).toBeCloseTo(0.417);
    for (let i = 0; i < 128; i++) actualizar(0.05, plaza, true, p, true);
    expect(raiz.position).toEqual(fardo);
    actualizar(0.05, plaza, true);
    expect(raiz.position).toEqual(origen);
  });
});
