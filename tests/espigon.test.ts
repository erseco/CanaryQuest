import { describe, it, expect } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { PUEBLOS } from '../src/data/pueblos';
import { ESPIGON } from '../src/data/dialogos';
import { VISTAS, MIRADORES, ESPOLON } from '../src/puerto/sitios/espigon-plano';
import { alturaPaseo, rutaPuerto, tocarPaseo, transitable } from '../src/puerto/paseo';
import { mirarDetalle, seguirPaseo } from '../src/puerto/encuadre';
const id = 'roque-de-los-muchachos';
const { rincones, plano } = PUEBLOS[id];
const cumbre = rincones.find(r => r.nombre === ESPIGON.cumbre)!;
const alto = (x: number, z: number) => alturaPaseo(x, z, id);
describe('Del Roque al Espigón', () => {
  it('permite continuar a pie por los cuatro descansos y regresar desde cualquiera de ellos', () => {
    const paradas = [cumbre, ...MIRADORES];
    expect(MIRADORES).toHaveLength(4);
    for (const a of paradas) {
      expect(rincones).toContain(a);
      for (const b of paradas) {
        if (a === b) continue;
        const ruta = rutaPuerto(a, b, id);
        expect(ruta.at(-1)).toEqual(b);
        let { x, z } = a;
        for (const paso of ruta) {
          const dx = paso.x - x,
            dz = paso.z - z;
          const n = Math.ceil(Math.hypot(dx, dz) * 12);
          let y = alto(x, z);
          for (let k = 1; k <= n; k++) {
            const u = x + (dx * k) / n,
              v = z + (dz * k) / n;
            expect(transitable(u, v, id)).toBe(true);
            const h = alto(u, v);
            expect(Math.abs(h - y)).toBeLessThan(0.047);
            y = h;
          }
          x = paso.x;
          z = paso.z;
        }
      }
    }
    expect(alto(-15, 13)).toBeLessThan(alto(-16, 17));
    // La recta hacia el Espigón cruza el vacío.
    expect(transitable(-8, 9, id)).toBe(false);
    expect(rutaPuerto(cumbre, MIRADORES[3], id).length).toBeGreaterThan(2);
  });
  it('deja libre el camino ante cada atril y el toque llega a la pendiente correcta', () => {
    for (const [x, z, y, a, b] of VISTAS) {
      expect(transitable(a, b, id)).toBe(false);
      expect(alto(x, z)).toBeCloseTo(y);
    }
    for (const {
      r: [a, b, c, k],
      y = 0,
      y2 = y,
    } of ESPOLON) {
      const x = (a + c) * 0.5,
        z = (b + k) * 0.5;
      const r = tocarPaseo({ x, y: 11, z }, { x: 0, y: -1, z: 0 }, id, 30);
      expect(r?.distancia).toBeCloseTo(11 - (y + y2) * 0.5);
    }
  });
  it('mantiene los ojos por encima del pretil al girar y permite mirar otra vez hacia el Roque', () => {
    for (const r of MIRADORES) {
      const c = new PerspectiveCamera(38, 320 / 568, 0.1, 220);
      for (const a of [r.vista!, r.detalle!.segunda]) {
        mirarDetalle(c, r.detalle!, a, 25.5);
        const d = c.getWorldDirection(new Vector3()).normalize();
        expect(c.position.y).toBeGreaterThan(alto(r.x, r.z) + 2.4);
        expect(d.x * Math.sin(a) + d.z * Math.cos(a)).toBeLessThan(-0.93);
        expect(c.zoom).toBeLessThan(0.84);
      }
    }
  });
  it('salva las dos cúpulas al girar con el máximo acercamiento', () => {
    const c = new PerspectiveCamera(38, 844 / 390, 0.1, 220);
    for (const [x, z, a, b, h] of [
      [5.71, -42.35, 19.5, -38, 9.3],
      [20.53, -2.12, 34, 11, 8.35],
    ]) {
      const v = new Vector3(x, alto(x, z), z);
      seguirPaseo(c, v.clone(), v, plano, Math.atan2(a - x, b - z), 16, 390, 0.05);
      expect(c.position.y).toBeGreaterThan(h);
    }
  });
});
