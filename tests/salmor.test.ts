import { describe, expect, it } from 'vitest';
import { PerspectiveCamera, Vector3 } from 'three';
import { PUEBLOS } from '../src/data/pueblos';
import { GOLFO } from '../src/data/dialogos';
import { DISTANCIA_INICIAL, mirarDetalle } from '../src/puerto/encuadre';
import { alturaPaseo, inicio, rutaPuerto, transitable } from '../src/puerto/paseo';
import { cotaGolfo } from '../src/puerto/sitios/escarpe';
import { ACCESO_MACETA, escalaDelPaseo } from '../src/puerto/sitios/frontera-plano';
import { CALLE, CANTIL, CHICO, GIRO, GRANDE, MIRA, PARADAS, PUNTA, SALMOR, VALLAS } from '../src/puerto/sitios/salmor-plano';

describe('Las Puntas, desvío de Salmor', () => {
  const pisa = (x: number, z: number) => transitable(x, z, 'frontera');
  const alto = (x: number, z: number) => alturaPaseo(x, z, 'frontera');
  it('enlaza el hotel y los charcos con la guagua, los roques y la curva del Cantadal', () => {
    const franja = PUEBLOS.frontera.rincones;
    const charcos = franja.find(r => r.nombre === GOLFO.maceta)!;
    for (const parada of PARADAS) {
      expect(franja).toContainEqual(parada);
      expect(pisa(parada.x, parada.z)).toBe(true);
      for (const punto of [inicio('frontera'), charcos, CANTIL]) {
        if (punto.x === parada.x) continue;
        expect(rutaPuerto(punto, parada, 'frontera').at(-1)).toEqual(parada);
        expect(rutaPuerto(parada, punto, 'frontera').at(-1)).toEqual(punto);
      }
      expect(escalaDelPaseo(parada.x, ACCESO_MACETA)).toBeUndefined();
    }
  });
  it('sube de manera continua por los dos tramos de losas', () => {
    expect(alto(SALMOR.x, SALMOR.z)).toBe(MIRA);
    expect(alto(CANTIL.x, CANTIL.z)).toBe(PUNTA);
    for (const {
      r: [a, b, c, d],
      y,
      y2,
    } of [CALLE[1], GIRO[0]]) {
      for (let i = 0; i <= 24; i++) {
        const x = a + ((c - a) * i) / 24,
          z = (b + d) / 2;
        expect(pisa(x, z)).toBe(true);
        expect(alto(x, z)).toBeCloseTo(y! + ((y2! - y!) * i) / 24, 4);
      }
    }
  });
  it('respeta la maroma, los dos bancos y los límites de la reserva', () => {
    for (const [a, b, c, d] of VALLAS) expect(pisa((a + c) / 2, (b + d) / 2)).toBe(false);
    expect(cotaGolfo(89, 6)).toBeLessThan(-1);
    expect(cotaGolfo(97, 6)).toBeGreaterThan(-0.84);
    expect(cotaGolfo(105, 2)).toBeLessThan(-1);
    expect(cotaGolfo(111, 4)).toBeGreaterThan(-0.84);
    for (const { x, z } of [CHICO, GRANDE, { x: 89, z: 6 }, { x: 112, z: 5 }]) expect(pisa(x, z)).toBe(false);
  });
  it('desde el mirador y el cantil se ven las dos cimas en móvil y escritorio', () => {
    for (const aspect of [390 / 844, 320 / 568, 1, 16 / 9, 844 / 390]) {
      const cam = new PerspectiveCamera(37, aspect, 0.5, 175);
      for (const [i, angulo] of [
        [1, 0],
        [2, PARADAS[2].detalle!.segunda],
      ]) {
        for (const d of [16, DISTANCIA_INICIAL, 41]) {
          mirarDetalle(cam, PARADAS[i].detalle!, angulo, d);
          cam.updateMatrixWorld(true);
          const a = new Vector3(CHICO.x, 3.8, CHICO.z).project(cam);
          const b = new Vector3(GRANDE.x, 9.12, GRANDE.z).project(cam);
          expect(a.x).toBeLessThan(b.x);
          for (const p of [a, b]) {
            expect(Math.abs(p.x)).toBeLessThan(0.87);
            expect(Math.abs(p.y)).toBeLessThan(0.89);
            expect(p.z).toBeLessThan(1);
            expect(p.z).toBeGreaterThan(-1);
          }
        }
      }
    }
  });
});
